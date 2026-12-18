# Prime Hindi Android App

This Android wrapper is part of the existing Prime Hindi frontend repository.

## Architecture
- Android package: `com.primordialdubbers.primehindi`
- App name: `Prime Hindi`
- The Capacitor WebView opens the existing live site at `https://primehindi.ample.run`.
- The website continues to use its existing `/api` proxy and the existing backend/database. The app does not create a second catalog or database.
- The `www/index.html` file is a local fallback page only; the configured production start URL is the live site.

## Build
The GitHub Actions workflow `.github/workflows/android-debug-apk.yml` builds an installable debug APK on pushes to `feature/android-app-capacitor`.

After a successful run, open the workflow run's **Artifacts** section and download `prime-hindi-android-debug-apk`.

## Important
- This is an online WebView app. An internet connection is required for the live catalog, accounts, playback, and admin updates.
- The debug APK is for testing. A separately signed release build is required before Play Store distribution.
- Do not deploy this branch to the live website. Merge/deploy only after the Android app is reviewed and approved.
