# English guide — Life Organizer

## Install
1. Copy `APK/lifeorganizer-1.0.0-release.apk` to an Android 7.0+ phone and open it (allow "install unknown apps" for your file manager/browser). No permissions are requested.
2. To explore: More → Settings → Load sample data.
3. If the app stays on the loading screen, a diagnostics page (WebView version, error text, screen size) appears after ~12 s. Send a screenshot of it.

## Upload to Cafe Bazaar / Myket
Create a new app, upload the signed APK, copy the names and descriptions from `Market/Bazaar_Myket_Texts.txt`, use `Market/icon-512.png` and the images in `Screenshots/`. Publishing takes up to 3 working days (Thu/Fri are not working days); messages go to your registered developer e-mail. Choose the age rating yourself.

## Rebuild
Install Node 18+ and JDK 11+, then in `Source`: `npm ci && npm run build:apk` (the key is read from `../Keystore`). Bump `version` in `Source/package.json` for each release; `versionCode = major*10000 + minor*100 + patch`. See `Source/docs/BUILD.md`.

## Signing key
Back up `Keystore/` in several places and never publish it: updates must be signed with this key. It was generated in a cloud sandbox; to use a key that only ever existed on your machine, run `node scripts/make-keystore.mjs --force` before the first store release and rebuild.

## Limitations (honest)
- Not run on a physical phone or an Android emulator. The web app was tested in Chromium with phone emulation (57 checks: both languages, RTL/LTR layout, old-WebView simulation, error screen, no external requests); the APK structure and signatures were checked with `apksigner`, `aapt` and `zipalign`.
- No notifications and no cloud sync.
- Backup is copy/paste text; uninstalling the app deletes its data.
- Store images are renderings of the real UI in a browser, not photos of a phone.
- The Gradle project and GitHub Actions workflow are written but were not executed; only the offline apktool build was actually run.
