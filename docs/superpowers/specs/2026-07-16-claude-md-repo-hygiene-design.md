# CLAUDE.md + Repo Hygiene — Design

## Context

The project (Expo/React Native expense-tracking app, formerly "dues") has been dormant
since 2026-01-27 (~5.5 months). This is the first of several planned passes to bring the
repo back to a workable state before resuming feature work or upgrading dependencies.
This pass covers agent instructions and low-risk documentation/repo cleanup only.

Deferred to later passes (explicitly out of scope here):
- Dependency upgrades (Expo SDK 54→57, NativeWind v2→v4, RN 0.81→0.84, security audit fixes)
- Branch cleanup (all non-dev/master branches are already merged into dev, both locally
  and on origin — safe to delete later, but not part of this pass)
- Full ROADMAP.md re-planning / project direction (quarters referenced have already passed)

## Goals

1. Establish a single, accurate `CLAUDE.md` as the canonical AI-agent instruction file.
2. Remove duplicate/stale instruction files that would otherwise drift out of sync.
3. Fix broken documentation links and one abandoned package-manager artifact.
4. Correct doc content that no longer matches the codebase (light touch — status
   corrections, not a rewrite).

## Non-goals

- Rewriting ROADMAP.md priorities or planning new features.
- Upgrading any npm package.
- Deleting git branches.
- Writing real Privacy Policy legal content (stub only, flagged for follow-up).

## Changes

### 1. Create `CLAUDE.md`

Consolidates the durable conventions currently in `GEMINI.md`, corrected against the
actual codebase state:

- **Project overview**: Expo/React Native app for tracking dues/credits between people,
  Android-primary, TypeScript strict mode.
- **Tech stack**: Expo SDK 54, RN 0.81, Expo Router, NativeWind (Tailwind), Drizzle ORM
  + SQLite, React Hook Form, Jest.
- **Coding standards**: strict TypeScript (no `any`), functional components, named
  exports over default, Prettier/ESLint must pass before commit.
- **UI conventions**: use `components/ui/` primitives instead of raw RN primitives
  (`Button` not `Pressable`, `Card` not styled `View`, Typography components not raw
  `Text`). Instead of hand-listing every component (which goes stale — GEMINI.md
  currently references a `DueItem` component that no longer exists and omits newer ones
  like `CategoryPicker`, `GuidedDueForm`, `BottomSheet`), point at
  `components/ui/index.ts` as the live source of truth, with 2-3 durable examples.
- **Data access**: use `utils/data/` (`user.ts`, `dues.ts`), not raw Drizzle queries in
  screens.
- **Database workflow**: edit `db/schema.ts` → `npm run db:generate` → migrations
  auto-run in `app/_layout.tsx`.
- **Package manager**: npm is canonical (`package-lock.json` is the actively maintained
  lockfile; `pnpm-lock.yaml` is being removed as orphaned — see below).
- **Environment note**: `package.json` pins Node 20.16.0 via volta; if your local Node
  differs (e.g. a globally installed v22.x), prefer the pinned version for consistency
  with CI (`.github/workflows/ci.yml` also uses 20.x).
- **Git workflow**: Conventional Commits, `feature/*` / `fix/*` branches into `dev`.
- **Testing**: Jest, tests live alongside code in `__tests__/`.
- **Comments**: minimal, only for non-obvious logic.

Drop from GEMINI.md: the "User Preferences" section (Gemini-tool-specific, not
applicable), and the exhaustive/stale component and project-structure listings (replaced
with pointers to the live source).

### 2. Delete duplicate instruction files

- `GEMINI.md` — superseded by CLAUDE.md.
- `.vscode/copilot-instructions.md` — superseded by CLAUDE.md; was already a staler
  subset of GEMINI.md.

Rationale (per your answer): Claude Code is the only AI tool in active use, so
maintaining three copies of the same instructions is pure drift risk with no upside.

### 3. Remove orphaned lockfile

- Delete `pnpm-lock.yaml`. Evidence it's abandoned: last touched 2025-12-29 vs
  `package-lock.json` last touched 2026-01-26 (the most recent commit in the repo); CI
  (`ci.yml`, `submit.yml`) and README both use `npm ci`/`npm install`; no `.npmrc` or
  pnpm-specific tooling present.

### 4. Fix broken doc links

- `README.md`, `CHANGELOG.md`, `ROADMAP.md`, and `docs/README.md` all reference
  `FEATURE_ANALYSIS.md` (`docs/README.md` also links directly to anchors within it),
  which does not exist anywhere in the repo. Remove all of these references (ROADMAP.md
  and docs/TODO.md already cover feature planning without it).
- `README.md` references `PRIVACY_POLICY.md`, which does not exist. Since the app is
  listed on the Play Store (per README badge), create a minimal stub
  `PRIVACY_POLICY.md` that states current data handling accurately (all data stored
  locally on-device, no network calls/analytics as far as the codebase shows) and is
  clearly marked as needing legal review before it's treated as a real store-compliance
  document. Do not invent legal boilerplate beyond what the code actually does.

### 4b. Update `docs/README.md` index

This doc index table links to `FEATURE_ANALYSIS.md` (remove, per above), `GEMINI.md`
(repoint to `CLAUDE.md`), and `PRIVACY_POLICY.md` (keep — will exist after this pass).
Also remove the "Features" quick-links section (lines pointing at
`FEATURE_ANALYSIS.md` anchors) since that document isn't being created. Update the
"Last Updated" footer date.

### 5. Correct stale doc content (light touch)

- `docs/TODO.md`: the "In Progress" section still lists **Categories** as in-progress
  with unchecked sub-items, but `db/schema.ts` already has the `category` column and
  `components/ui/CategoryPicker.tsx` exists, and commit history shows category work
  landed (PR #8, "recent transaction ui revamp", etc.). Move Categories to "Done",
  update the "Last updated" date. Do not re-plan the rest of the backlog — that's the
  deferred "project direction" pass.
- `docs/DEVELOPMENT.md`: the schema example under "Database" is missing the `category`
  field present in the real `transactionsTable`. Update the snippet to match
  `db/schema.ts`.

## Verification

- `npm run lint` and `npm run type-check` still pass (doc-only changes shouldn't affect
  these, but confirms nothing else broke).
- Grep the repo for remaining references to `GEMINI.md`, `copilot-instructions.md`, or
  `pnpm` to confirm no dangling references (e.g. in `.gitignore`, other docs, CI).
- Manually confirm `PRIVACY_POLICY.md` and updated README/CHANGELOG links resolve.
