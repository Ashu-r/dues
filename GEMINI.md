# dues

## Project Overview

**dues** is a React Native/Expo application designed for tracking dues, credits, and debits between people.

### Target Platform

- **Android only** (for now) - Development and testing is focused exclusively on Android. iOS support may be added in the future.

### Tech Stack

- **Framework:** React Native (0.79.5) with Expo (SDK 53)
- **Language:** TypeScript
- **Routing:** Expo Router (File-based routing)
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **Database:** Local SQLite database using **Drizzle ORM**
- **State Management:** React Hooks (`useState`, `useContext`)
- **Forms:** React Hook Form
- **Testing:** Jest, React Native Testing Library

## Building and Running

## Project Overview

- This is a TypeScript-based mobile app for tracking dues and credits between people.
- The project uses Expo, React Native, Drizzle ORM, NativeWind (Tailwind CSS for React Native), and follows strict TypeScript settings.

## User Preferences

- **Explanations:** Always explain _why_ a fix was needed and _what_ the fix specifically did. Do not just silently apply changes.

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
  - Use `FormContainer` for wrapping forms with keyboard-aware scrolling
- **Import pattern**: `import { Button, Card, ListItem } from '@/components/ui';`
- **Create new components**: If you notice a UI pattern being repeated 2+ times across different screens, extract it into a new reusable component in `components/ui/`
- **Component standards**: All new UI components should:
  - Be fully typed with TypeScript interfaces
  - Support customization through props (variants, sizes, etc.)
  - Follow the existing naming and styling conventions
  - Include proper JSDoc documentation
  - Be exported from `components/ui/index.ts`
- **Styling consistency**: Use the established design tokens (colors, spacing, typography) from existing components

## Typography Guidelines

- **NEVER use raw `Text` from `react-native`** - Always use typography components for proper theming and consistency
- **Use Typography components** from `@/components/ui/Typography`:
  - `TextPrimary` - Main text content (gray-900 light / gray-100 dark)
  - `TextSecondary` - Secondary/descriptive text (gray-500 light / gray-400 dark)
  - `TextMuted` - Subtle/disabled text (gray-400 light / gray-500 dark)
  - `TextLink` - Clickable link text (blue-500 light / blue-400 dark)
  - `H1` - Large headings (2xl bold)
  - `H2` - Section headings (xl bold)
- **Import pattern**: `import { TextPrimary, TextSecondary, TextLink, H1 } from '@/components/ui';`
- **For special cases** requiring custom colors (e.g., colored balance amounts, toast messages), use `Text` from `@/components/Themed` which auto-applies theme colors, then override with `style={{ color: ... }}`
- **Avoid inline style colors** when possible - prefer the semantic typography components

## Comments & Documentation

- **Strictly minimal comments**: Only add comments for complex or non-obvious logic. Do NOT add comments that simply restate the code.
- **No redundant JSDoc**: Avoid JSDoc for simple functions where the name and types explain the purpose.
- **Self-documenting code**: Prefer clear variable and function names over comments.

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

## Project Structure

- **`app/`**: Contains the Expo Router file-based navigation structure.
  - **`(tabs)/`**: Main tab-based navigation (e.g., Home, Settings).
  - **`add/`**: Screens for adding users or transactions.
  - **`details/`**: Detailed views for transactions or users.
  - **`_layout.tsx`**: The root layout component, handling fonts, themes, and database migrations.
- **`components/`**: Reusable React components.
  - **`ui/`**: Base UI components (Button, Card, InputController, etc.).
- **`db/`**: Database configuration.
  - **`schema.ts`**: Defines the SQLite database schema (Users, Transactions).
- **`drizzle/`**: Drizzle ORM artifacts (migrations, DB connection).
- **`utils/`**: Helper functions (date formatting, logging, storage).
- **`constants/`**: App-wide constants (e.g., Colors).

## Development Conventions

### Code Style

- **Styling:** Use **NativeWind** classes (e.g., `className="flex-1 bg-white"`) for styling components.
- **Formatting:** The project uses **Prettier** and **ESLint**. Run `npm run pretty` before committing.
- **Imports:** Absolute imports are configured (e.g., `@/components/...`).

### Git Workflow

- **Branches:** Follow a simplified flow: `feature/feature-name`, `fix/bug-name`.
- **Commits:** Use **Conventional Commits** format:
  - `feat:` New features
  - `fix:` Bug fixes
  - `docs:` Documentation
  - `style:` Formatting, missing semi colons, etc
  - `refactor:` Refactoring production code
  - `test:` Adding tests
  - `chore:` Maintenance

### Database Changes

- The database schema is defined in `db/schema.ts`.
- After modifying the schema, **always** run `npm run db:generate` to create migration files.
- The `app/_layout.tsx` file handles running migrations on app startup.

### DOCS
- If you are working on an item on TODO.md, update the TODO.md file with the changes you have made. 