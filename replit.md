# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

### Quiet Bond (artifacts/quiet-bond)
- **Kind**: Expo mobile app (iOS/Android)
- **Description**: Value-based AI dating app where AI clones handle early conversations
- **Design system**: Dark espresso (#1A1714 bg, #A78A7F accent, #F7F5F2 text)
- **Fonts**: PlayfairDisplay_600SemiBold (headings), Inter family (UI)
- **State**: AsyncStorage via AppContext (no backend)
- **Screens**: Onboarding → AccountSetup → Quiz → AICreation → Tabs (Home/Conversations/Profile) → AIConversation → Decision → Notification → MatchUnlock → Chat → AISettings
- **Icons**: lucide-react-native + @expo/vector-icons
- **Mock matches**: 4 pre-seeded matches including Maya (m3) as mutual match with real chat history

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
