<div align="center">

<img src="store/icon-512.png" width="120" alt="Life Organizer logo">

# Life Organizer · سازمان‌دهنده زندگی

**Plan • Organize • Achieve** — an offline, private life-planning app for Android.
**برنامه‌ریزی • سازمان‌دهی • موفقیت** — برنامهٔ کاربردی آفلاین و خصوصی برای اندروید.

Developers / سازندگان: **Hamid Yarali (حمید یارعلی)** & **Hamed Yarali (حامد یارعلی)**

[English](#english) · [فارسی](#فارسی)

<img src="store/screenshots/en/00-overview.png" alt="Life Organizer overview">

</div>

---

## English

Life Organizer keeps everyday life in one place: calendar, habits, shopping list, home tasks, goals, diary and family planning. It is a **utility app (not a game)**. It works fully **offline**, requests **no permissions**, has **no ads and no accounts**, and stores everything on your phone only.

### Features

| Area | What it does |
|---|---|
| Home | Today's overview with a progress ring, quick access tiles and today's list |
| Calendar | Events with time, note and family member. **Jalali** calendar in Persian, **Gregorian** in English |
| Habits | Daily check-in, weekly progress, day streaks |
| Shopping List | Groceries / Household / Other, tick off, clear purchased |
| Home Manager | Quick-add chores (clean, laundry, bills, maintenance) – once, daily, weekly, monthly |
| Goal Tracker | Goals with progress % and optional deadline |
| Digital Diary | Daily notes with mood and search |
| Family Organizer | Members and shared family events |
| Settings | Persian / English, light / dark / auto theme, copy-paste backup & restore, sample data |

Not included in v1.0.0 (to be honest): notifications and cloud sync.

### Screenshots

| | | |
|---|---|---|
| <img src="store/screenshots/en/01-home.png"> | <img src="store/screenshots/en/02-calendar.png"> | <img src="store/screenshots/en/03-habits.png"> |
| <img src="store/screenshots/en/04-shop.png"> | <img src="store/screenshots/en/05-homem.png"> | <img src="store/screenshots/en/06-goals.png"> |
| <img src="store/screenshots/en/07-diary.png"> | <img src="store/screenshots/en/08-family.png"> | <img src="store/screenshots/en/09-dark.png"> |

*The screenshots are renderings of the real app UI in a phone-sized browser viewport, not photos of a physical phone.*

### Install

Download `release/lifeorganizer-1.0.0-release.apk`, allow "install unknown apps" for your file manager/browser, and open it. Requires **Android 7.0+**. Package: `com.hamidyarali.lifeorganizer`.

### Tech

A single-Activity Android **WebView shell** (Java, no native libraries) serving the web app from `assets/www` at the virtual origin `https://appassets.androidplatform.net/` (no network). The web app is plain HTML/CSS/JS bundled with esbuild to **ES2018 / Chrome 61** and works on Android System WebView 64+; `web/js/boot.js` (ES5) adds polyfills and an on-screen diagnostics page if startup fails.

minSdk 24 · targetSdk 34 · no permissions · `versionCode = major*10000 + minor*100 + patch`.

### Build

Needs Node 18+ and JDK 11+. Three ways (details in `docs/BUILD.md`):

1. **Offline, no Android SDK/Gradle** – `npm ci && node scripts/make-keystore.mjs && npm run build:apk` → `dist/*.apk`. (Tools are downloaded from GitHub Releases with pinned SHA-256.)
2. **GitHub Actions** – `.github/workflows/build-apk.yml` (set the four `ANDROID_*` secrets). *Written but not executed by the author.*
3. **Android Studio / Gradle** – open `android/` after `npm run build:web`. Release builds are refused without a real keystore; there is no fallback to the debug key. *Not executed by the author; no Gradle wrapper is included.*

Tests: `npm run build:web && npm test` (Playwright/Chromium, 57+ checks: both languages, RTL/LTR layout, old-WebView simulation, error screen, no external requests).

### License

MIT for the code (see `LICENSE`). Vazirmatn font: SIL OFL 1.1.

---

<div dir="rtl">

## فارسی

سازمان‌دهنده زندگی همهٔ کارهای روزمره را در یک جا جمع می‌کند: تقویم، عادت‌ها، فهرست خرید، کارهای خانه، هدف‌ها، دفتر خاطرات و برنامهٔ خانواده. این یک **برنامهٔ کاربردی (نه بازی)** است؛ **آفلاین** کار می‌کند، **هیچ مجوزی نمی‌خواهد**، تبلیغ و حساب کاربری ندارد و داده‌ها فقط روی گوشی خودتان می‌ماند.

### امکانات

| بخش | کار |
|---|---|
| خانه | مرور امروز با حلقهٔ پیشرفت، دسترسی سریع و فهرست امروز |
| تقویم | رویداد با ساعت، یادداشت و عضو خانواده؛ تقویم **شمسی** در فارسی و **میلادی** در انگلیسی |
| عادت‌ها | ثبت روزانه، پیشرفت هفتگی و روزهای پیاپی |
| فهرست خرید | خواروبار / لوازم خانه / سایر، علامت خریدشده و پاک‌کردن |
| مدیریت خانه | افزودن سریع نظافت، لباس‌شویی، قبض و تعمیرات؛ یک‌بار، روزانه، هفتگی، ماهانه |
| پیگیری اهداف | هدف با درصد پیشرفت و مهلت اختیاری |
| دفتر خاطرات | یادداشت روزانه با حال و هوا و جست‌وجو |
| خانواده | اعضا و رویدادهای مشترک |
| تنظیمات | فارسی/انگلیسی، پوستهٔ روشن/تیره/خودکار، پشتیبان‌گیری با کپی‌کردن متن، داده‌های نمونه |

در نسخهٔ 1.0.0 (صادقانه) اعلان و همگام‌سازی ابری وجود ندارد.

### تصاویر

| | | |
|---|---|---|
| <img src="store/screenshots/fa/01-home.png"> | <img src="store/screenshots/fa/02-calendar.png"> | <img src="store/screenshots/fa/03-habits.png"> |
| <img src="store/screenshots/fa/04-shop.png"> | <img src="store/screenshots/fa/05-homem.png"> | <img src="store/screenshots/fa/06-goals.png"> |
| <img src="store/screenshots/fa/07-diary.png"> | <img src="store/screenshots/fa/08-family.png"> | <img src="store/screenshots/fa/09-dark.png"> |

*تصاویر از رابط واقعی خود برنامه در اندازهٔ گوشی (در مرورگر) ساخته شده‌اند و عکس از گوشی فیزیکی نیستند.*

### نصب

فایل `release/lifeorganizer-1.0.0-release.apk` را دانلود کنید، نصب از منابع ناشناس را برای مرورگر/فایل‌منیجر مجاز کنید و باز کنید. نیازمند **اندروید 7.0 به بالا**. نام بسته: `com.hamidyarali.lifeorganizer`.

### فناوری

پوستهٔ WebView تک‌Activity (جاوا، بدون کتابخانهٔ native) که برنامهٔ وب را از `assets/www` روی آدرس مجازی `https://appassets.androidplatform.net/` (بدون شبکه) نمایش می‌دهد. وب‌اپ با HTML/CSS/JS ساده و esbuild با هدف **ES2018 / Chrome 61** ساخته می‌شود و روی Android System WebView نسخهٔ 64 به بالا کار می‌کند؛ فایل `web/js/boot.js` پولی‌فیل و صفحهٔ عیب‌یابی روی صفحه (در صورت خطا) دارد.

### ساخت

نیاز: Node 18+ و JDK 11+. سه راه (جزئیات در `docs/BUILD.md`):

1. **آفلاین بدون Android SDK/Gradle:** `npm ci && node scripts/make-keystore.mjs && npm run build:apk` ← خروجی در `dist/`.
2. **GitHub Actions:** فایل `.github/workflows/build-apk.yml` (چهار Secret با پیشوند `ANDROID_` را بسازید). *نوشته شده ولی توسط سازنده اجرا نشده.*
3. **Android Studio / Gradle:** پوشهٔ `android/` را بعد از `npm run build:web` باز کنید. بدون کلید ریلیز بیلد رد می‌شود (بدون fallback به کلید دیباگ). *اجرا نشده؛ gradlew همراه نیست.*

تست‌ها: `npm run build:web && npm test`.

### مجوز

کد با مجوز MIT (فایل `LICENSE`). فونت وزیرمتن: SIL OFL 1.1.

**سازندگان: حمید یارعلی و حامد یارعلی — Hamid & Hamed Yarali**

</div>
