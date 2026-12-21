// Creates a NEW release keystore (JKS, RSA 4096, ~30 years) for Life Organizer.
// Usage: node scripts/make-keystore.mjs [--force]
// The key and its random password go to Keystore/ (git-ignored). NEVER lose or publish it:
// every future update must be signed with this same key.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.env.KEYSTORE_DIR || join(root, '..', 'Keystore');
const jks = join(dir, 'lifeorganizer-release.jks');
const alias = 'lifeorganizer';
if (existsSync(jks) && !process.argv.includes('--force')) { console.error('Keystore already exists:', jks, '\nRefusing to overwrite (use --force only if you really want a NEW key).'); process.exit(1); }
mkdirSync(dir, { recursive: true });
const pw = randomBytes(18).toString('base64').replace(/[^A-Za-z0-9]/g, 'x').slice(0, 24);
const dname = 'CN=Hamid Yarali, OU=Life Organizer, O=Hamid Yarali';
if (existsSync(jks)) spawnSync('rm', ['-f', jks]);
const r = spawnSync('keytool', ['-genkeypair', '-v', '-storetype', 'JKS', '-keystore', jks, '-alias', alias, '-keyalg', 'RSA', '-keysize', '4096', '-validity', '11000', '-storepass', pw, '-keypass', pw, '-dname', dname], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);
writeFileSync(join(dir, 'keystore.properties'), `storeFile=${jks}\nstorePassword=${pw}\nkeyAlias=${alias}\nkeyPassword=${pw}\n`);
console.log('\nKeystore created:', jks, '\nPassword saved in keystore.properties next to it. Back both up safely.');
