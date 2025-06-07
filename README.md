# openSplit

A React Native/Expo application for splitting expenses and managing shared costs.

## 🚀 Features

- Split expenses between multiple people
- Track balances and dues
- Modern UI with NativeWind/Tailwind CSS
- Cross-platform (iOS, Android, Web)

## 🛠️ Tech Stack

- **Framework**: React Native with Expo
- **Routing**: Expo Router
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Database**: SQLite with Drizzle ORM
- **State Management**: React hooks
- **Forms**: React Hook Form
- **Development**: TypeScript, ESLint, Prettier

## 📱 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd openSplit
```

2. Install dependencies

```bash
npm install
```

3. Start the development server

```bash
npx expo start
```

4. Run on specific platforms

```bash
npx expo start --android  # Android
npx expo start --ios      # iOS
npx expo start --web      # Web
```

## 🧪 Testing

```bash
npm test        # Run tests in watch mode
npm run lint    # Run ESLint
npm run pretty  # Format code with Prettier
```

## 📁 Project Structure

```
app/                 # App screens and layouts (Expo Router)
components/          # Reusable components
  ui/               # UI component library
constants/          # App constants
db/                 # Database schema and configuration
utils/              # Utility functions and data management
assets/             # Static assets (images, fonts)
```

## 🔄 Development Workflow

1. Create a new branch for each feature: `git checkout -b feature/feature-name`
2. Make your changes and commit with conventional commits
3. Test your changes thoroughly
4. Create a pull request (if working with others)
5. Merge to main branch after review

## 📝 Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

## 🚦 Release Process

1. Update version in `package.json`
2. Create a release tag: `git tag v1.0.0`
3. Build for production: `expo build`
4. Deploy to app stores

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
