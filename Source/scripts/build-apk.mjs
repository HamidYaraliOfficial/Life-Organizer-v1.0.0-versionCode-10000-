// Offline APK builder (no Android SDK / Gradle needed).
//   web build -> apktool resource/manifest packaging -> classes.dex -> sign (v1+v2+v3, zipalign) -> verify
// Needs: Node 18+, JDK 11+ (java, keytool). Optional for recompiling the Java shell: android.jar + dx/d8.
// Usage: node scripts/build-apk.mjs   (keystore from ../Keystore/keystore.properties or ANDROID_KEYSTORE_* env)
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, renameSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchTools } from './fetch-tools.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => join(root, ...a);
const pkg = JSON.parse(readFileSync(P('package.json'), 'utf8'));
const [maj, min, pat] = pkg.version.split('.').map(Number);
const versionCode = maj * 10000 + min * 100 + pat;
const PACKAGE = 'com.hamidyarali.lifeorganizer';
const work = P('.work');
const dist = P('dist');
const fail = (m) => { console.error('\nBUILD FAILED: ' + m); process.exit(1); };
const run = (cmd, args, opt = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', ...opt }); if (r.error) fail(cmd + ': ' + r.error.message); return r; };
const must = (cmd, args, opt) => { const r = run(cmd, args, opt); if (r.status !== 0) fail(cmd + ' ' + args.slice(0, 3).join(' ') + '\n' + (r.stdout || '') + (r.stderr || '')); return r; };

// 0. tools + web
await fetchTools();
must('node', [P('scripts/build-web.mjs')], { stdio: 'inherit' });

// 1. keystore (never the debug key)
let ks = {};
const propsFile = process.env.KEYSTORE_PROPERTIES || P('..', 'Keystore', 'keystore.properties');
if (existsSync(propsFile)) for (const l of readFileSync(propsFile, 'utf8').split(/\r?\n/)) { const m = /^([^#=\s]+)=(.*)$/.exec(l); if (m) ks[m[1]] = m[2]; }
const store = process.env.ANDROID_KEYSTORE_PATH || ks.storeFile, sp = process.env.ANDROID_KEYSTORE_PASSWORD || ks.storePassword, alias = process.env.ANDROID_KEY_ALIAS || ks.keyAlias, kp = process.env.ANDROID_KEY_PASSWORD || ks.keyPassword;
if (!store || !existsSync(store) || !sp || !alias || !kp) fail('No release keystore. Run: node scripts/make-keystore.mjs');
const info = must('keytool', ['-list', '-v', '-keystore', store, '-storepass', sp, '-alias', alias]).stdout;
if (/Android Debug/i.test(info)) fail('Keystore owner is "Android Debug" — refusing to sign with a debug key.');
const fp = /SHA256:\s*([0-9A-F:]+)/i.exec(info)[1];

// 2. classes.dex (recompile the Java shell if tools exist, else use the committed prebuilt dex)
rmSync(work, { recursive: true, force: true }); mkdirSync(work, { recursive: true });
const src = P('android/app/src/main/java/com/hamidyarali/lifeorganizer/MainActivity.java');
const srcHash = createHash('sha256').update(readFileSync(src)).digest('hex');
const prebuilt = P('android/prebuilt/classes.dex'), prebuiltHash = P('android/prebuilt/MainActivity.java.sha256');
let dex = null;
const androidJar = process.env.ANDROID_JAR || ['/usr/lib/android-sdk/platforms/android-23/android.jar', ...(process.env.ANDROID_HOME ? readdirSafe(join(process.env.ANDROID_HOME, 'platforms')).map(d => join(process.env.ANDROID_HOME, 'platforms', d, 'android.jar')) : [])].find(existsSync);
function readdirSafe(d) { try { return readdirSync(d); } catch { return []; } }
const dexTool = (() => { for (const t of ['d8', 'dalvik-exchange', 'dx']) { const r = spawnSync(t, ['--version'], { encoding: 'utf8' }); if (!r.error) return t; } return null; })();
const hasJavac = !spawnSync('javac', ['-version'], { encoding: 'utf8' }).error;
if (androidJar && dexTool && hasJavac) {
  mkdirSync(join(work, 'classes'), { recursive: true });
  must('javac', ['--release', '8', '-Xlint:-options', '-cp', androidJar, '-d', join(work, 'classes'), src]);
  const classes = [];
  (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.class') && classes.push(p); } })(join(work, 'classes'));
  dex = join(work, 'dexout'); mkdirSync(dex);
  if (dexTool === 'd8') must('d8', ['--min-api', '24', '--lib', androidJar, '--output', dex, ...classes]);
  else must(dexTool, ['--dex', '--min-sdk-version=24', '--output=' + join(dex, 'classes.dex'), join(work, 'classes')]);
  dex = join(dex, 'classes.dex');
  console.log('compiled MainActivity.java ->', dex);
} else {
  if (!existsSync(prebuilt)) fail('No android.jar/dx available and no prebuilt classes.dex.');
  if (existsSync(prebuiltHash) && readFileSync(prebuiltHash, 'utf8').trim() !== srcHash) console.warn('WARNING: MainActivity.java changed since prebuilt/classes.dex was made; install android.jar + dx/d8 to recompile.');
  dex = prebuilt; console.log('using prebuilt classes.dex');
}

// 3. apktool project: manifest (+package), res, assets/www, unknown/classes.dex
const proj = join(work, 'proj'); mkdirSync(proj, { recursive: true });
cpSync(P('android/app/src/main/res'), join(proj, 'res'), { recursive: true });
cpSync(P('build/www'), join(proj, 'assets', 'www'), { recursive: true });
mkdirSync(join(proj, 'unknown')); cpSync(dex, join(proj, 'unknown', 'classes.dex'));
let mf = readFileSync(P('android/app/src/main/AndroidManifest.xml'), 'utf8').replace('<manifest ', `<manifest package="${PACKAGE}" `);
writeFileSync(join(proj, 'AndroidManifest.xml'), mf);
writeFileSync(join(proj, 'apktool.yml'), `version: 2.11.1
apkFileName: app.apk
isFrameworkApk: false
usesFramework:
  ids:
  - 1
sdkInfo:
  minSdkVersion: '24'
  targetSdkVersion: '34'
packageInfo:
  forcedPackageId: '127'
versionInfo:
  versionCode: '${versionCode}'
  versionName: ${pkg.version}
unknownFiles:
  classes.dex: '8'
doNotCompress:
- resources.arsc
- ttf
`);
const unsigned = join(work, 'unsigned.apk');
must('java', ['-jar', P('tools/apktool.jar'), 'b', proj, '-o', unsigned]);

// 4. sign: v1+v2+v3 with zipalign.
//    Preferred: Android's own apksigner + zipalign (PATH or $ANDROID_HOME/build-tools) with all three schemes forced on.
//    Fallback: uber-apk-signer (v2+v3 only — it leaves v1 off for minSdk>=24). Either way the cert fingerprint is verified.
const win = process.platform === 'win32';
function findTool(name) {
  if (!spawnSync(name, name === 'zipalign' ? [] : ['--version'], { shell: win }).error) return name;
  if (process.env.ANDROID_HOME) {
    const bt = join(process.env.ANDROID_HOME, 'build-tools');
    for (const v of readdirSafe(bt).sort().reverse()) { const f = join(bt, v, name + (win ? (name === 'apksigner' ? '.bat' : '.exe') : '')); if (existsSync(f)) return f; }
  }
  return null;
}
rmSync(dist, { recursive: true, force: true }); mkdirSync(dist, { recursive: true });
const outName = `lifeorganizer-${pkg.version}-release.apk`;
const apk = join(dist, outName);
const apksigner = findTool('apksigner'), zipalign = findTool('zipalign');
let signedWith;
if (apksigner && zipalign) {
  const aligned = join(work, 'aligned.apk');
  must(zipalign, ['-f', '4', unsigned, aligned], { shell: win });
  must(apksigner, ['sign', '--ks', store, '--ks-key-alias', alias, '--ks-pass', 'pass:' + sp, '--key-pass', 'pass:' + kp, '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'true', '--min-sdk-version', '24', '--out', apk, aligned], { shell: win });
  rmSync(apk + '.idsig', { force: true });
  signedWith = 'apksigner (v1+v2+v3)';
  const v = must(apksigner, ['verify', '-v', '--min-sdk-version', '23', '--print-certs', apk], { shell: win }).stdout;
  for (const k of ['v1 scheme (JAR signing)', 'v2 scheme (APK Signature Scheme v2)', 'v3 scheme (APK Signature Scheme v3)'])
    if (!new RegExp('Verified using ' + k.replace(/[()]/g, '\\$&') + ': true').test(v)) fail('signature check failed: ' + k + '\n' + v);
  if (!v.toLowerCase().includes(fp.replace(/:/g, '').toLowerCase())) fail('certificate SHA-256 does not match the keystore');
  must(zipalign, ['-c', '4', apk], { shell: win });
} else {
  console.warn('WARNING: apksigner/zipalign not found; using uber-apk-signer (v2+v3 only, no v1).');
  must('java', ['-jar', P('tools/uber-apk-signer.jar'), '-a', unsigned, '--ks', store, '--ksAlias', alias, '--ksPass', sp, '--ksKeyPass', kp, '--out', dist, '--allowResign']);
  const produced = readdirSync(dist).find(f => f.endsWith('.apk'));
  if (!produced) fail('signer produced no APK');
  renameSync(join(dist, produced), apk);
  for (const f of readdirSync(dist)) if (f.endsWith('.idsig')) rmSync(join(dist, f));
  must('java', ['-jar', P('tools/uber-apk-signer.jar'), '-a', apk, '--onlyVerify', '--verifySha256', fp.replace(/:/g, '').toLowerCase()]);
  signedWith = 'uber-apk-signer (v2+v3)';
}
const cert = run('keytool', ['-printcert', '-jarfile', apk]).stdout;
if (/Android Debug/i.test(cert) || !/CN=Hamid Yarali/.test(cert)) fail('APK certificate is not the release certificate:\n' + cert);
console.log('signed with', signedWith);
writeFileSync(join(dist, outName + '.sha256'), createHash('sha256').update(readFileSync(apk)).digest('hex') + '  ' + outName + '\n');
writeFileSync(join(dist, 'CERTIFICATE.txt'), cert);
console.log('\nOK ->', apk, '(versionCode ' + versionCode + ')');
