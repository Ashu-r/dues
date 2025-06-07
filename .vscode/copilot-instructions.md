# Copilot Instructions for openSplit

## Project Overview
- This is a TypeScript-based mobile app for tracking and splitting transactions between people.
- The project uses Expo, React Native, Drizzle ORM, NativeWind (Tailwind CSS for React Native), and follows strict TypeScript settings.

## Coding Standards
- Use TypeScript strictly. Do not use JavaScript files or loose types (e.g., avoid `any`, prefer explicit types and interfaces).
- Follow best practices for open source projects: clear, readable, and maintainable code.
- Use functional React components and hooks.
- Prefer named exports over default exports.
- Use Prettier and ESLint for formatting and linting. Ensure code passes lint and format checks before committing.

## Libraries & Patterns
- Use React Native and Expo APIs for mobile features.
- Use Drizzle ORM for database access.
- Use NativeWind for styling (Tailwind CSS syntax for React Native).
- Use React Navigation for navigation.
- Use React Hook Form for form management.

## Comments & Documentation
- Add comments only where necessary for clarity. Avoid redundant or obvious comments.
- Use JSDoc for function and component documentation if the logic is non-trivial.

## File & Folder Guidelines
- Place UI components in `components/` and `components/ui/`.
- Place screens in `app/` and its subfolders.
- Place utility functions in `utils/`.
- Place database schema and logic in `db/` and `drizzle/`.
- Do not edit files in `android/` unless working on native code.

## Security & Privacy
- Do not store sensitive data in plain text or commit secrets to the repository.
- Use secure storage and follow best practices for handling user data.

## Testing
- Write tests for new features and bug fixes using Jest.
- Place tests in `__tests__/` folders alongside the code being tested.

## General Best Practices
- Keep functions and components small and focused.
- Use descriptive variable and function names.
- Avoid code duplication.
- Prefer immutability and pure functions where possible.

---

These instructions are designed to help Copilot generate high-quality, maintainable, and consistent code for the openSplit project. If in doubt, follow the conventions already present in the codebase and prioritize clarity and correctness.
