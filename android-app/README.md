# IndianBuy Android APK Builder

This folder contains the ready-to-build Android wrapper project (`shop.indianbuy.app`) for **IndianBuy** (`indianbuy.shop`), complete with launcher icons, pull-to-refresh, hardware back navigation, and external store link handling.

## Option 1: Automatic APK Download via GitHub Actions (Recommended)
1. Push this repository to GitHub (via AI Studio Export / Push to GitHub).
2. Open the **Actions** tab in your GitHub repository — the **Build IndianBuy Android APK** workflow runs automatically.
3. Download **`IndianBuy-APK`** (`IndianBuy.apk`) from the workflow run artifacts and install it on any Android phone.

## Option 2: 1-Minute Signed APK via PWABuilder (No Build Tools Needed)
1. Open [https://www.pwabuilder.com](https://www.pwabuilder.com).
2. Paste your live IndianBuy URL:
   `https://indianbuy.shop`
3. Click **Package for Stores → Android → Generate Package** to download a ready-to-install `.apk` (and Play Store `.aab`).

## Option 3: Build Locally with Android Studio / Gradle
```bash
cd android-app
gradle assembleDebug
```
The compiled APK will be generated at:
`android-app/app/build/outputs/apk/debug/app-debug.apk`
