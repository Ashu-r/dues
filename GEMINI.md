# openSplit

## Project Overview

**openSplit** is a React Native/Expo application designed for splitting expenses and managing shared costs among multiple people. It leverages a modern tech stack to provide a cross-platform experience (iOS, Android, Web).

### Tech Stack

*   **Framework:** React Native (0.79.5) with Expo (SDK 53)
*   **Language:** TypeScript
*   **Routing:** Expo Router (File-based routing)
*   **Styling:** NativeWind (Tailwind CSS for React Native)
*   **Database:** Local SQLite database using **Drizzle ORM**
*   **State Management:** React Hooks (`useState`, `useContext`)
*   **Forms:** React Hook Form
*   **Testing:** Jest, React Native Testing Library

## Building and Running

### Prerequisites
*   Node.js (v18+)
*   npm or yarn
*   Expo CLI
*   Android Studio (for Android emulator)
*   Xcode (for iOS simulator - macOS only)

### Setup Commands

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Database Setup:**
    If you change the schema, run migrations:
    ```bash
    npm run db:generate  # Generate migration files
    npm run db:migrate   # Apply migrations to local DB
    npm run db:studio    # Open Drizzle Studio to inspect DB
    ```

3.  **Start Development Server:**
    ```bash
    npm start         # Equivalent to npx expo start
    ```

4.  **Run on Platforms:**
    ```bash
    npm run android   # Run on Android
    npm run ios       # Run on iOS
    npm run web       # Run on Web
    ```

5.  **Testing & Linting:**
    ```bash
    npm test          # Run Jest tests
    npm run lint      # Run ESLint
    npm run pretty    # Format with Prettier
    ```

## Project Structure

*   **`app/`**: Contains the Expo Router file-based navigation structure.
    *   **`(tabs)/`**: Main tab-based navigation (e.g., Home, Settings).
    *   **`add/`**: Screens for adding users or transactions.
    *   **`details/`**: Detailed views for transactions or users.
    *   **`_layout.tsx`**: The root layout component, handling fonts, themes, and database migrations.
*   **`components/`**: Reusable React components.
    *   **`ui/`**: Base UI components (Button, Card, InputController, etc.).
*   **`db/`**: Database configuration.
    *   **`schema.ts`**: Defines the SQLite database schema (Users, Transactions).
*   **`drizzle/`**: Drizzle ORM artifacts (migrations, DB connection).
*   **`utils/`**: Helper functions (date formatting, logging, storage).
*   **`constants/`**: App-wide constants (e.g., Colors).

## Development Conventions

### Code Style
*   **Styling:** Use **NativeWind** classes (e.g., `className="flex-1 bg-white"`) for styling components.
*   **Formatting:** The project uses **Prettier** and **ESLint**. Run `npm run pretty` before committing.
*   **Imports:** Absolute imports are configured (e.g., `@/components/...`).

### Git Workflow
*   **Branches:** Follow a simplified flow: `feature/feature-name`, `fix/bug-name`.
*   **Commits:** Use **Conventional Commits** format:
    *   `feat:` New features
    *   `fix:` Bug fixes
    *   `docs:` Documentation
    *   `style:` Formatting, missing semi colons, etc
    *   `refactor:` Refactoring production code
    *   `test:` Adding tests
    *   `chore:` Maintenance

### Database Changes
*   The database schema is defined in `db/schema.ts`.
*   After modifying the schema, **always** run `npm run db:generate` to create migration files.
*   The `app/_layout.tsx` file handles running migrations on app startup.
