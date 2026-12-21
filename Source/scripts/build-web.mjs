// Builds web/ -> build/www (the folder that is packed into the APK as assets/www)
import { build } from 'esbuild';
import { rmSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'build', 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'js'), { recursive: true });
mkdirSync(join(out, 'css'), { recursive: true });

// JS: IIFE, ES2018-compatible output for old Android System WebView (Chrome 61+)
await build({ entryPoints: [join(root, 'web/src/app.js')], outfile: join(out, 'js/app.js'), bundle: true, minify: true, format: 'iife', target: 'chrome61', legalComments: 'none' });
// CSS: minified, vendor-prefixed for the same target
await build({ entryPoints: [join(root, 'web/css/app.css')], outfile: join(out, 'css/app.css'), bundle: false, minify: true, target: 'chrome61', loader: { '.css': 'css' } });
// boot.js is hand-written ES5 and must load before app.js
cpSync(join(root, 'web/js/boot.js'), join(out, 'js/boot.js'));
cpSync(join(root, 'web/index.html'), join(out, 'index.html'));
cpSync(join(root, 'web/fonts'), join(out, 'fonts'), { recursive: true });
// font URLs are relative to css/, nothing to rewrite
const v = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
writeFileSync(join(out, 'version.txt'), v + '\n');
console.log('web built ->', out, '(v' + v + ')');
