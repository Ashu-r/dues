# Deployment Plan: Google Play Store

This document outlines the steps to deploy **dues** to the Google Play Store using EAS (Expo Application Services).

## 1. Prerequisites (Checklist)

- [ ] **Google Play Developer Account**: You confirmed you have this.
- [ ] **EAS CLI Installed**: Run `npm install -g eas-cli`.
- [ ] **EAS Login**: Run `eas login` and sign in with your Expo account.

## 2. Configuration Verification

### `app.json`
- **Package Name**: Currently set to `dev.ashur.dues`.
  - *Action*: Ensure this ID is unique and exactly what you want. It cannot be changed after the first upload.
- **Version**: Currently `1.0.0`.
- **Icon/Splash**: Verify `./assets/images/icon2.png` and splash screens are high quality.

### `eas.json`
- **Build Profile**: Confirmed `production` profile exists.
- **Version Control**: `autoIncrement: true` is set, which helps manage strict Play Store version codes.

## 3. Build Process (The "AAB")

Google Play requires an **Android App Bundle (.aab)**, not an APK.

1.  **Run Build Command**:
    ```bash
    eas build --platform android --profile production
    ```
2.  **Keystore Handling**:
    -   On the first run, EAS will ask: "Would you like to upload a keystore or have us generate one for you?"
    -   **Recommendation**: Choose **Generate new keystore** if this is a fresh app. EAS will manage it safely.
3.  **Wait**:
    -   The build happens in the cloud. It will take 10-20 minutes.
    -   Once finished, you will get a link to download the `.aab` file.

## 4. Google Play Console (First Time Setup)

The first deployment **must** be done manually via the web console to set up the store listing.

1.  **Create App**:
    -   Go to [Google Play Console](https://play.google.com/console).
    -   Click **Create app**.
    -   Enter App Name: "dues" (or your preferred public name).
    -   Language: English.
    -   App or Game: App.
    -   Free or Paid: Free.
    -   Accept declarations.

2.  **Dashboard Tasks**:
    -   The console will show a "Dashboard" with tasks to "Set up your app". You *must* complete these before you can release.
    -   **Privacy Policy**: required. (We may need to generate a simple hosted policy if you don't have one).
    -   **App Access**: (e.g., "All functionality is available without special access" since it's local auth).
    -   **Content Rating**: Fill out the questionnaire (likely "Reference, News, or Educational" or "Utility").
    -   **Target Audience**: 13+ (usually safest to avoid strict family requirements unless designed for kids).
    -   **News Apps**: No.

3.  **Store Listing**:
    -   Short Description.
    -   Full Description.
    -   **Graphics**:
        -   **App Icon**: 512x512 PNG.
        -   **Feature Graphic**: 1024x500 PNG (Important for store presence).
        -   **Phone Screenshots**: At least 2.
        -   **Tablet Screenshots**: (Optional but recommended if supported).

4.  **Create Release**:
    -   Go to **Testing > Internal testing** (Recommended for first run) OR **Production**.
    -   **Create new release**.
    -   **Upload**: Upload the `.aab` file you downloaded from EAS.
    -   **Release Name**: e.g., "1.0.0 Initial Release".
    -   **Notes**: "Initial launch of Dues".
    -   **Next/Save**.
    -   **Review Release**.
    -   **Start Rollout**.

## 5. Future Deployments (Automated)

Once the app is live (or set up in the console), we can configure `eas submit` to upload directly from the CLI.

1.  **Service Account Key**: generate a JSON key from Google Cloud Console linked to Play Console.
2.  **Upload to Expo**: `eas credentials:google:upload-key:push` (or similar flow).
3.  **Submit**:
    ```bash
    eas submit -p android
    ```

## Questions needed to proceed

1.  Is the package name `dev.ashur.dues` final?
2.  Do you have the graphic assets ready (Feature Graphic 1024x500)?
3.  Do you have a Privacy Policy URL? (Required for Play Store).
