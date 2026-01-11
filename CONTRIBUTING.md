# Contributing to Dues

Thank you for your interest in contributing! This document provides guidelines for contributors.

## 🚀 Getting Started

1. **Fork & Clone**
   ```bash
   git clone https://github.com/your-username/dues.git
   cd dues
   npm install
   ```

2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/bug-description
   ```

3. **Make Changes & Test**
   ```bash
   npm test           # Run tests
   npm run lint       # Check for lint errors
   npm run pretty     # Format code
   ```

4. **Commit & Push**
   ```bash
   git commit -m "feat: add new feature"
   git push origin feature/your-feature-name
   ```

5. **Create a Pull Request**

## 📝 Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation changes |
| `style` | Formatting (no code change) |
| `refactor` | Code refactoring |
| `test` | Adding/updating tests |
| `chore` | Maintenance tasks |

**Examples:**
```
feat(transactions): add date filter
fix(ui): resolve dark mode flash
docs(readme): update installation steps
refactor(db): optimize balance query
```

## 🧪 Before Submitting

- [ ] Run `npm run lint` - no errors
- [ ] Run `npm run pretty` - code formatted
- [ ] Run `npm test` - tests pass
- [ ] Test on Android emulator/device
- [ ] Update documentation if needed

## 📋 Pull Request Guidelines

1. **Clear Title** - Use conventional commit format
2. **Description** - Explain what and why
3. **Screenshots** - Include for UI changes
4. **Breaking Changes** - Clearly mark if any

## 🎨 Code Style

### TypeScript
- Use strict TypeScript (no `any`)
- Define interfaces for props and data
- Use named exports

### Components
- Use functional components with hooks
- Use existing UI components from `@/components/ui`
- Use Typography components, never raw `Text`

### Styling
- Use NativeWind classes
- Follow existing color/spacing patterns
- Support both light and dark modes

### Comments
- Minimal comments - code should be self-documenting
- Only comment non-obvious logic
- No redundant JSDoc

## 🐛 Reporting Bugs

Include:
1. **Description** - Clear bug description
2. **Steps to Reproduce** - Step by step
3. **Expected vs Actual** - What should happen vs what happens
4. **Environment** - Android version, device, app version
5. **Screenshots** - If applicable

## 💡 Feature Requests

Include:
1. **Use Case** - Why is this useful?
2. **Description** - What should it do?
3. **Examples** - How would it work?
4. **Alternatives** - Other approaches considered

## 📞 Questions?

- Open an issue for discussion
- Check existing issues first

---

Thank you for contributing! 🙏
