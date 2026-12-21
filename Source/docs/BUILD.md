# Build guide / راهنمای ساخت

## 1. Offline build (no Android SDK, no Gradle) — `npm run build:apk`
Requirements: Node 18+, JDK 11+ (`java`, `keytool`; `javac` optional).
1. `npm ci`
2. `node scripts/make-keystore.mjs` — creates `../Keystore/lifeorganizer-release.jks` (RSA 4096, ~30 years, random password) and `keystore.properties`. **Do this once; keep the key forever.** Or set `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
3. `npm run build:apk`
   - downloads **apktool 2.11.1** and **uber-apk-signer 1.3.0** from GitHub Releases and verifies pinned SHA-256 (see `scripts/fetch-tools.mjs`);
   - builds the web bundle (esbuild, target chrome61) and checks it;
   - compiles `MainActivity.java` if `javac` + `android.jar` (+ `d8`/`dx`) exist, otherwise uses the committed `android/prebuilt/classes.dex` (a warning is printed if the Java source has changed since);
   - packages resources/manifest/assets with apktool, then signs and zip-aligns. If Android's `apksigner` + `zipalign` are on PATH (or in `$ANDROID_HOME/build-tools`) it signs **v1+v2+v3**; otherwise it falls back to uber-apk-signer (**v2+v3 only**) and prints a warning;
   - refuses to continue if the keystore owner is "Android Debug", and verifies the final certificate.
4. Output: `dist/lifeorganizer-<version>-release.apk` (+ `.sha256`, `CERTIFICATE.txt`).

To recompile the Java shell on Debian/Ubuntu: `apt install openjdk-21-jdk-headless android-sdk-platform-23 dalvik-exchange apksigner zipalign`.

## 2. GitHub Actions
`.github/workflows/build-apk.yml` (manual run or tag `v*`): Java 17, setup-android, Gradle 8.9, AGP 8.7.3. Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Base64 of the key — Linux/macOS: `base64 -w0 lifeorganizer-release.jks`; PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("lifeorganizer-release.jks"))`.
The job fails if a secret is missing or the APK carries the debug certificate. Outputs APK and AAB. *Not executed by the author.*

## 3. Android Studio / Gradle
Run `npm ci && npm run build:web`, copy `android/keystore.properties.example` to `android/keystore.properties` (git-ignored) and open `android/`. `./gradlew` is not included (it could not be generated offline): use Android Studio, or run `gradle wrapper` once with a local Gradle 8.9. Release builds fail without a keystore. *Not executed by the author.*

## Versioning
`package.json` → `version`. `versionCode = major*10000 + minor*100 + patch` (1.2.3 → 10203). Increase it for every release.

## Tests
`npm run build:web && python3 tests/e2e_test.py` (Python 3 + `pip install playwright` + `playwright install chromium`).
Images: `python3 tools/make_icons.py` and `python3 tools/make_shots.py`.
