# Privacy Policy

**Status: Draft — needs legal review before being relied on for Play Store compliance
or any other regulatory purpose.** This document describes what the app does today,
based on the codebase; it is not legal advice.

_Last updated: July 2026_

## Data Collection

openSplit (package: `dues`) does not collect, transmit, or store any data outside your
device. Specifically:

- All user, transaction, and category data is stored locally in a SQLite database on
  your device (see `db/schema.ts`).
- The app makes no network requests to any external server or analytics/tracking
  service as of this writing.
- No account, email, or sign-in is required to use the app.

## Data Export

The app includes a manual data export feature (JSON/CSV) that you control — see
Settings. Exported files are written to your device's storage and are not
automatically transmitted anywhere.

## Data Deletion

Deleting the app or clearing its storage removes all locally stored data. Deleting a
user within the app performs a soft delete (the record is marked deleted but retained
for transaction history integrity) rather than an immediate hard delete.

## Third-Party Services

None at this time. If third-party services (crash reporting, analytics, cloud backup,
etc.) are added in the future, this policy must be updated before release to disclose
them.

## Contact

For privacy questions, open an issue at the project's GitHub repository.
