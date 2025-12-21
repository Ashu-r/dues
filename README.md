# Dues

A simple, privacy-focused React Native app for tracking personal dues, credits, and debits between people.

[![Android](https://img.shields.io/badge/Platform-Android-green.svg)](https://play.google.com/store/apps/details?id=dev.ashur.dues)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2054-blue.svg)](https://expo.dev)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## ✨ Features

- **Track Dues** - Record who owes you and who you owe
- **Balance Overview** - See net balances at a glance
- **Transaction History** - Full history with search and filtering
- **Multiple Currencies** - Support for various currencies
- **Dark Mode** - Beautiful light and dark themes
- **Data Export** - Export your data as JSON or CSV
- **Privacy First** - All data stored locally on your device

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React Native 0.81 with Expo SDK 54 |
| Language | TypeScript |
| Routing | Expo Router (file-based) |
| Styling | NativeWind (Tailwind CSS) |
| Database | SQLite with Drizzle ORM |
| Forms | React Hook Form |
| Testing | Jest + React Native Testing Library |

## 📱 Platform Support

- ✅ **Android** - Primary platform (fully supported)
- 🔜 iOS - Planned for future releases
- ⚠️ Web - Basic support via Expo

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (20.x recommended)
- npm or yarn
- Android Studio with emulator (for Android development)

### Installation

```bash
# Clone the repository
git clone https://github.com/Ashu-r/dues.git
cd dues

# Install dependencies
npm install

# Start the development server
npm start

# Run on Android
npm run android
```

### Available Scripts

```bash
npm start           # Start Expo dev server
npm run android     # Run on Android emulator/device
npm test            # Run tests in watch mode
npm run lint        # Run ESLint
npm run pretty      # Format code with Prettier
npm run db:generate # Generate DB migrations after schema changes
```

## 📁 Project Structure

```
dues/
├── app/                    # Screens (Expo Router)
│   ├── (drawer)/          # Drawer navigation
│   │   ├── (tabs)/        # Tab navigation (Home, Transactions)
│   │   └── settings/      # Settings screen
│   ├── add/               # Add user/transaction screens
│   └── details/           # User detail screens
├── components/            # React components
│   ├── ui/               # Reusable UI library
│   └── settings/         # Settings components
├── db/                   # Database schema
├── drizzle/              # Drizzle ORM config & migrations
├── utils/                # Utility functions
│   └── data/            # Data access layer
├── constants/           # App constants (Colors, etc.)
├── docs/                # Documentation
└── assets/              # Images and fonts
```

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Development Guide](docs/DEVELOPMENT.md) | Setup, workflow, and coding standards |
| [Deployment Guide](docs/DEPLOYMENT.md) | Building and publishing to app stores |
| [Feature Analysis](docs/FEATURE_ANALYSIS.md) | Detailed feature analysis and priorities |
| [Roadmap](ROADMAP.md) | High-level project roadmap |
| [Privacy Policy](PRIVACY_POLICY.md) | App privacy policy |

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes using [Conventional Commits](https://www.conventionalcommits.org/)
4. Push and create a Pull Request

## 📝 Commit Convention

```
feat:     New features
fix:      Bug fixes
docs:     Documentation changes
style:    Formatting changes
refactor: Code refactoring
test:     Adding/updating tests
chore:    Maintenance tasks
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

Made with ❤️ by [Ashur](https://github.com/Ashu-r)

---

*Dues - Track your money, simply.*
