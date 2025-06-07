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

## UI Components & Design System

- **Always use existing UI components** from `@/components/ui` instead of creating inline components:
  - Use `Button` instead of `Pressable` for clickable actions
  - Use `Card` instead of `View` with styling for content containers
  - Use `ListItem` for list rows instead of custom `Pressable` layouts
  - Use `LoadingState` for loading indicators instead of simple `Text`
  - Use `EmptyState` for empty data states instead of basic messages
  - Use `BalanceDisplay` for monetary amounts with proper formatting
  - Use `DueItem` for transaction/due item displays
  - Use `InputController` for form inputs with validation
- **Import pattern**: `import { Button, Card, ListItem } from '@/components/ui';`
- **Create new components**: If you notice a UI pattern being repeated 2+ times across different screens, extract it into a new reusable component in `components/ui/`
- **Component standards**: All new UI components should:
  - Be fully typed with TypeScript interfaces
  - Support customization through props (variants, sizes, etc.)
  - Follow the existing naming and styling conventions
  - Include proper JSDoc documentation
  - Be exported from `components/ui/index.ts`
- **Styling consistency**: Use the established design tokens (colors, spacing, typography) from existing components

## Comments & Documentation

- Add comments only where necessary for clarity. Avoid redundant or obvious comments.
- Use JSDoc for function and component documentation if the logic is non-trivial.

## File & Folder Guidelines

- Place UI components in `components/` and `components/ui/`.
- Place screens in `app/` and its subfolders.
- Place utility functions in `utils/`.
- Place database schema and logic in `db/` and `drizzle/`.
- Do not edit files in `android/` unless working on native code.
- **UI Component Organization**:
  - Core reusable components go in `components/ui/`
  - Screen-specific components go in `components/`
  - Always export new UI components from `components/ui/index.ts`
  - Create a README.md for complex components explaining usage and props

## Security & Privacy

- Do not store sensitive data in plain text or commit secrets to the repository.
- Use secure storage and follow best practices for handling user data.

## Testing

- Write tests for new features and bug fixes using Jest.
- Place tests in `__tests__/` folders alongside the code being tested.

## General Best Practices

- Keep functions and components small and focused.
- Use descriptive variable and function names.
- Avoid code duplication - extract common patterns into reusable components.
- Prefer immutability and pure functions where possible.
- **DRY Principle for UI**: If you're writing similar JSX markup more than once, consider creating a reusable component.
- **Component Composition**: Prefer composing existing components rather than building from scratch.

---

These instructions are designed to help Copilot generate high-quality, maintainable, and consistent code for the openSplit project. If in doubt, follow the conventions already present in the codebase and prioritize clarity and correctness.
