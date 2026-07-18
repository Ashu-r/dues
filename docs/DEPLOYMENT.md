# Deployment Guide

Guide for building and publishing Dues to the Google Play Store using EAS (Expo Application Services).

## 📋 Prerequisites

- [x] Google Play Developer Account ($25 one-time fee)
- [x] Expo account (free)
- [x] EAS CLI installed

```bash
npm install -g eas-cli
eas login
```

## ⚙️ Configuration

### App Configuration (`app.json`)

| Setting | Value | Notes |
|---------|-------|-------|
| Package Name | `dev.ashur.dues` | Cannot change after first upload |
| Version | `1.0.0` | Update for each release |
| Icon | `./assets/images/icon.png` | 1024x1024 PNG |

### EAS Configuration (`eas.json`)

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      },
      "autoIncrement": true
    }
  }
}
```

## 🔨 Build Process

### Preview Build (APK for testing)

```bash
eas build --platform android --profile preview
```

### Production Build (AAB for Play Store)

```bash
eas build --platform android --profile production
```

**First build notes:**
- EAS will ask about keystore → Choose "Generate new keystore"
- Build takes 10-20 minutes
- Download link provided when complete

## 📱 Google Play Console Setup

### 1. Create App (First Time Only)

1. Go to [Google Play Console](https://play.google.com/console)
2. Click **Create app**
3. Fill in:
   - App name: `Dues`
   - Language: English
   - App or Game: App
   - Free or Paid: Free
4. Accept declarations

### 2. Complete Required Setup

Complete all dashboard tasks:

| Task | Status | Notes |
|------|--------|-------|
| Privacy Policy | Required | Use `PRIVACY_POLICY.md` hosted URL |
| App Access | Required | "All functionality available without special access" |
| Content Rating | Required | Complete questionnaire |
| Target Audience | Required | 13+ recommended |
| News App | Required | Select "No" |

### 3. Store Listing

Required assets:

| Asset | Dimensions | Format |
|-------|------------|--------|
| App Icon | 512×512 | PNG |
| Feature Graphic | 1024×500 | PNG |
| Phone Screenshots | min 2 | PNG/JPEG |

Required text:
- Short description (80 chars max)
- Full description (4000 chars max)

### 4. Create Release

1. Go to **Testing → Internal testing** (recommended first)
2. Click **Create new release**
3. Upload the `.aab` file from EAS
4. Add release notes
5. Review and roll out

## 🚀 Release Workflow

### Internal Testing
```bash
eas build --platform android --profile production
# Upload AAB to Internal testing track
# Test with up to 100 testers
```

### Closed Testing (Beta)
- Graduate from internal testing
- Up to 1000 testers
- Get feedback before public release

### Production
- Graduate from closed testing OR
- Direct upload to production track
- Review by Google (1-3 days for first release)

## 🔄 Updating the App

### Version Bump
1. Update `version` in `app.json`
2. `autoIncrement: true` handles versionCode

### Build & Submit
```bash
# Build new version
eas build --platform android --profile production

# Submit directly (after initial setup)
eas submit --platform android
```

### Automated Submission Setup

1. Create service account in Google Cloud Console
2. Link to Play Console
3. Download JSON key
4. Configure EAS:
   ```bash
   eas credentials
   # Select Android → Service Account Key
   ```

## 📊 Release Checklist

### Before Building
- [ ] Update version in `app.json`
- [ ] Update `CHANGELOG.md`
- [ ] Run `npm run test:ci` - all pass
- [ ] Run `npm run lint` - no errors
- [ ] Test on real device

### After Building
- [ ] Download and test APK/AAB
- [ ] Verify app icon displays correctly
- [ ] Test core functionality

### Play Store Submission
- [ ] Upload AAB
- [ ] Update release notes
- [ ] Verify store listing is complete
- [ ] Submit for review

## 🔐 Keystore Management

EAS manages keystores securely. To backup:

```bash
eas credentials
# Android → Keystore → Download
```

**Keep backup safe!** Lost keystore = cannot update app.

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Build fails | Check `eas build` logs |
| Upload rejected | Verify versionCode is higher |
| Review rejected | Read rejection reason, fix, resubmit |
| Keystore issues | Contact Expo support |

## 📚 Resources

- [EAS Build Docs](https://docs.expo.dev/build/introduction/)
- [EAS Submit Docs](https://docs.expo.dev/submit/introduction/)
- [Play Console Help](https://support.google.com/googleplay/android-developer)

---

*For development setup, see [DEVELOPMENT.md](DEVELOPMENT.md)*
