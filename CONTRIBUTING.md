# Contributing to openSplit

Thank you for your interest in contributing to openSplit! This document provides guidelines and information for contributors.

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/openSplit.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit with conventional commit messages
7. Push to your fork: `git push origin feature/your-feature-name`
8. Create a Pull Request

## 📝 Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

[optional body]

[optional footer]
```

### Types

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools

### Examples

```
feat(expenses): add expense splitting calculation
fix(ui): resolve button alignment issue
docs(readme): update installation instructions
```

## 🧪 Testing

Before submitting a pull request:

1. Run the linter: `npm run lint`
2. Format your code: `npm run pretty`
3. Run tests: `npm test`
4. Test on multiple platforms if possible

## 📋 Pull Request Guidelines

1. **Title**: Use a clear and descriptive title
2. **Description**: Explain what changes you made and why
3. **Testing**: Describe how you tested your changes
4. **Screenshots**: Include screenshots for UI changes
5. **Breaking Changes**: Clearly note any breaking changes

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Description**: A clear description of the bug
2. **Steps to Reproduce**: Step-by-step instructions
3. **Expected Behavior**: What you expected to happen
4. **Actual Behavior**: What actually happened
5. **Environment**: OS, device, app version, etc.
6. **Screenshots**: If applicable

## 💡 Feature Requests

When requesting features:

1. **Use Case**: Explain why this feature would be useful
2. **Description**: Provide a clear description of the feature
3. **Examples**: Give examples of how it would work
4. **Alternatives**: Mention any alternatives you've considered

## 📁 Code Style

- Use TypeScript for type safety
- Follow the existing code structure and patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused
- Use the established component patterns

## 🔍 Code Review Process

1. All submissions require review
2. Reviewers will check for:
   - Code quality and style
   - Test coverage
   - Documentation updates
   - Performance implications
   - Security considerations

## 📞 Questions?

If you have questions about contributing, feel free to:

- Open an issue for discussion
- Check existing issues and discussions
- Reach out to the maintainers
