# Project Configuration

This document contains important configuration information for the openSplit project.

## 📋 Project Information

- **Project Name**: openSplit
- **Version**: 1.0.0
- **License**: MIT
- **Repository**: [Add your repository URL]
- **Issues**: [Add your issues URL]
- **Documentation**: [Add your docs URL]

## 🏗️ Architecture

### Technology Stack

- **Frontend**: React Native with Expo
- **Navigation**: Expo Router (file-based routing)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Database**: SQLite with Drizzle ORM
- **State Management**: React hooks (useState, useContext)
- **Forms**: React Hook Form
- **Language**: TypeScript
- **Testing**: Jest with React Native Testing Library

### Project Structure

```
app/                    # App screens (Expo Router)
├── (tabs)/            # Tab-based navigation
├── add/               # Add expense screens
├── details/           # Expense detail screens
├── _layout.tsx        # Root layout
└── modal.tsx          # Modal screens

components/            # Reusable components
├── ui/               # UI component library
└── __tests__/        # Component tests

constants/            # App constants and configuration
db/                   # Database schema and configuration
utils/                # Utility functions and data management
├── data/             # Data access layer
└── storage.ts        # Storage utilities

assets/               # Static assets
├── fonts/            # Custom fonts
└── images/           # Images and icons
```

## ⚙️ Development Environment

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Environment Variables

Create a `.env` file in the root directory:

```env
# Development
NODE_ENV=development
EXPO_DEBUG=true

# Database
DATABASE_URL=file:./local.db

# API Keys (if needed)
# API_KEY=your_api_key_here
```

### IDE Configuration

Recommended VS Code extensions:

- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- ESLint
- React Native Tools
- TypeScript Importer
- GitLens

## 🚀 Scripts Reference

### Development

```bash
npx expo start            # Start Expo development server
npx expo start --android  # Run on Android emulator/device
npx expo start --ios     # Run on iOS simulator/device
npx expo start --web     # Run in web browser
```

### Code Quality

```bash
npm run lint          # Run ESLint
npm run lint:fix      # Fix ESLint issues automatically
npm run pretty        # Format code with Prettier
npm test              # Run tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Generate test coverage report
```

### Database

```bash
npm run db:generate   # Generate database migrations
npm run db:migrate    # Run database migrations
npm run db:studio     # Open Drizzle Studio (database GUI)
```

### Build & Deploy

```bash
npx expo export        # Export for production
npx expo build:android # Build Android APK/AAB
npx expo build:ios     # Build iOS app
```

## 📦 Dependencies

### Core Dependencies

- `expo` - Expo SDK
- `react` - React library
- `react-native` - React Native framework
- `expo-router` - File-based routing
- `drizzle-orm` - TypeScript ORM
- `expo-sqlite` - SQLite database
- `nativewind` - Tailwind CSS for React Native
- `react-hook-form` - Form handling

### Development Dependencies

- `typescript` - TypeScript compiler
- `eslint` - Code linting
- `prettier` - Code formatting
- `jest` - Testing framework
- `husky` - Git hooks
- `lint-staged` - Run linters on staged files

## 🔒 Security

### Best Practices

- Keep dependencies updated
- Use environment variables for sensitive data
- Implement proper input validation
- Follow OWASP mobile security guidelines
- Regular security audits with `npm audit`

### Data Protection

- Local data encryption (if needed)
- Secure storage for sensitive information
- Privacy policy compliance
- GDPR considerations (if applicable)

## 📊 Performance

### Optimization Strategies

- Code splitting with dynamic imports
- Image optimization
- Bundle size monitoring
- Lazy loading for large lists
- Database query optimization

### Monitoring

- Crash reporting (consider Sentry)
- Performance monitoring
- User analytics (consider Amplitude/Mixpanel)
- App store metrics

## 🚀 Deployment

### Development

- Local development with Expo CLI
- Hot reloading enabled
- Debug mode active

### Staging

- Expo Development Build
- Internal testing (TestFlight/Google Play Internal Testing)
- Beta user group

### Production

- App Store (iOS)
- Google Play Store (Android)
- Web deployment (if applicable)

## 📋 Maintenance

### Regular Tasks

- [ ] Update dependencies monthly
- [ ] Review and update documentation
- [ ] Monitor app store reviews
- [ ] Analyze user feedback
- [ ] Performance optimization
- [ ] Security updates

### Quarterly Reviews

- [ ] Architecture review
- [ ] Performance analysis
- [ ] User experience evaluation
- [ ] Technology stack assessment
- [ ] Roadmap updates

---

**Last Updated**: June 8, 2025
**Maintained By**: [Your Name]
