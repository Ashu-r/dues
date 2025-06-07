# Development Workflow

This document outlines the development workflow and best practices for the openSplit project.

## 🔄 Git Workflow

### Branch Strategy

We follow a simplified Git Flow:

- `master/main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - Feature development branches
- `hotfix/*` - Critical bug fixes
- `release/*` - Release preparation branches

### Branch Naming Convention

```
feature/expense-categories
feature/user-authentication
bugfix/calculation-error
hotfix/critical-crash
release/v1.1.0
```

### Commit Workflow

1. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make commits with conventional commit messages**

   ```bash
   git commit -m "feat(expenses): add category selection"
   git commit -m "fix(ui): resolve button alignment issue"
   ```

3. **Keep commits atomic and focused**

   - One logical change per commit
   - Clear, descriptive commit messages
   - Include tests with feature commits

4. **Rebase before merging**

   ```bash
   git rebase master
   ```

5. **Create pull request or merge**
   ```bash
   git checkout master
   git merge feature/your-feature-name
   git branch -d feature/your-feature-name
   ```

## 🧪 Testing Strategy

### Testing Pyramid

1. **Unit Tests** (70%)

   - Component logic
   - Utility functions
   - Business logic

2. **Integration Tests** (20%)

   - API interactions
   - Database operations
   - Component integration

3. **E2E Tests** (10%)
   - Critical user journeys
   - Cross-platform testing
   - Smoke tests

### Testing Commands

```bash
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Generate coverage report
npm run test:e2e      # Run end-to-end tests
```

## 📦 Release Process

### Version Numbering

We follow [Semantic Versioning](https://semver.org/):

- `MAJOR.MINOR.PATCH` (e.g., 1.2.3)
- `MAJOR` - Breaking changes
- `MINOR` - New features (backward compatible)
- `PATCH` - Bug fixes (backward compatible)

### Release Steps

1. **Prepare Release Branch**

   ```bash
   git checkout -b release/v1.1.0
   ```

2. **Update Version Numbers**

   - Update `package.json` version
   - Update `app.json` version
   - Update changelog

3. **Final Testing**

   - Run full test suite
   - Manual testing on all platforms
   - Performance testing

4. **Create Release**

   ```bash
   git tag v1.1.0
   git push origin v1.1.0
   ```

5. **Build and Deploy**
   ```bash
   expo build:android
   expo build:ios
   ```

## 🔍 Code Review Guidelines

### Reviewer Checklist

- [ ] Code follows project conventions
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No security vulnerabilities
- [ ] Performance considerations addressed
- [ ] Accessibility requirements met

### Author Checklist

- [ ] Self-review completed
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] Conventional commit messages used
- [ ] No merge conflicts
- [ ] Feature flag implemented (if needed)

## 🚀 Deployment

### Development Environment

- Local development with Expo CLI
- Hot reloading enabled
- Debug mode active

### Staging Environment

- TestFlight (iOS) / Internal Testing (Android)
- Beta user group
- Performance monitoring enabled

### Production Environment

- App Store / Google Play
- Error tracking active
- Analytics enabled
- Feature flags configured

## 📊 Monitoring & Analytics

### Error Tracking

- Crash reporting
- Error logging
- Performance monitoring

### User Analytics

- Feature usage tracking
- User flow analysis
- Conversion metrics

### Development Metrics

- Build success rate
- Test coverage
- Code quality scores
- Deployment frequency

## 🛠️ Development Tools

### Required Tools

- Node.js (v18+)
- Expo CLI
- Git
- VS Code (recommended)

### Recommended Extensions

- ES7+ React/Redux/React-Native snippets
- Prettier
- ESLint
- GitLens
- React Native Tools

### Useful Scripts

```bash
# Development
npx expo start              # Start Expo dev server
npx expo start --android   # Run on Android
npx expo start --ios       # Run on iOS
npx expo start --web       # Run on web

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run pretty          # Format with Prettier
npm run type-check      # Run TypeScript checks

# Database
npm run db:generate     # Generate database migrations
npm run db:migrate      # Run database migrations
npm run db:studio       # Open database studio

# Build
npx expo export            # Export for production
npx expo build:android     # Build Android APK
npx expo build:ios         # Build iOS app
npx expo export --platform web  # Build web version
```

## 📝 Documentation Standards

### Code Documentation

- Use JSDoc for functions and components
- Include type definitions
- Add inline comments for complex logic

### API Documentation

- Document all endpoints
- Include request/response examples
- Version API documentation

### User Documentation

- Keep README up to date
- Maintain changelog
- Create user guides for complex features
