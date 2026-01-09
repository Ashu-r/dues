# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Reased Alpha]

### Added

- Feature analysis document with prioritized feature roadmap
- Organized documentation structure

### Changed

- Alpha release

## [1.0.0] - 2025-06-08 (initial)

## [1.0.0] - 2024-12-18

### Added

- **Core Features**
  - User management (add, view, soft-delete)
  - Transaction tracking (dues/credits between users)
  - Balance calculation (net balance, who owes whom)
  - Transaction history with date grouping

- **UI/UX**
  - Modern UI with NativeWind (Tailwind CSS)
  - Dark mode support with proper theming
  - Pull-to-refresh functionality
  - Pagination for large datasets
  - Toast notifications
  - Animated splash screen
  - Screen transition animations

- **Filtering & Search**
  - Search users and transactions
  - Filter by user
  - Date range filtering
  - Balance-based tabs (Everyone, You Owe, Owed to You)

- **Data Management**
  - Local SQLite database with Drizzle ORM
  - Data export (JSON and CSV formats)
  - Multiple currency support
  - Android auto-backup support

- **Settings**
  - Theme toggle (Light/Dark/System)
  - Currency selection
  - Export data options
  - Contact developer

### Technical

- React Native 0.81 with Expo SDK 54
- TypeScript strict mode
- File-based routing with Expo Router
- React Hook Form for form handling
- Comprehensive UI component library
- Jest testing setup

---

## Version History

| Version | Date         | Highlights                                  |
| ------- | ------------ | ------------------------------------------- |
| 1.0.0   | Dec 18, 2024 | Initial release with core tracking features |

---

_For detailed feature planning, see [FEATURE_ANALYSIS.md](FEATURE_ANALYSIS.md)_
_For project roadmap, see [ROADMAP.md](ROADMAP.md)_
