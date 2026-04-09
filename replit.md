# Quiet Bond

A value-based AI dating app built with Expo (iOS/Android) and a Node.js/Express API server.

## Core Mechanic
Real users talk to another person's **AI clone** (never AI-to-AI). If they're interested, the other person is notified and can talk to *your* AI clone. If both accept → real chat unlocks.

## Project Structure
```
artifacts/
  quiet-bond/          # Expo mobile app
  api-server/          # Express API server
lib/
  db/                  # Drizzle ORM + PostgreSQL schema
```

## Tech Stack
- **Mobile**: Expo SDK 52, expo-router (file-based routing), React Native
- **Backend**: Express, TypeScript, Drizzle ORM, PostgreSQL
- **AI voices**: ElevenLabs (voice cloning + conversational agents)
- **AI text**: OpenRouter → `meta-llama/llama-3.1-8b-instruct:free`
- **Auth**: Email/password with bcryptjs; session stored in DB; token in SecureStore (native) / localStorage (web)

## Design System
- Background: `#1A1714`, Surface: `#2E2A28`, SurfaceVariant: `#3D3733`
- Primary text: `#F7F5F2`, Muted: `#9C928C`, Accent: `#A78A7F`, Border: `#4A4440`
- Radius: 20, Fonts: PlayfairDisplay_600SemiBold (headings), Inter family (UI)

## Screens (12 total)
1. **Splash / Index** — logo + onboarding gate
2. **Onboarding** — 3-slide carousel
3. **Account Setup** — name, age, gender, looking-for
4. **Quiz** — values, lifestyle, hobbies, partner traits, deal-breakers
5. **AI Creation** — voice recording (expo-av), ElevenLabs voice clone + agent build
6. **Match Dashboard** (tabs/index) — horizontal scroll of matches with compatibility scores; fetches real `/api/matches`
7. **Explore** (tabs/explore) — mutual matches browser: full profile view (photos, bio, personality, values) + link to real chat
8. **AI Chat** (ai-chat) — text chat with a match's AI clone via OpenRouter; heart button to express interest
9. **Real Chat** (real-chat) — unlocked after mutual interest; real person-to-person chat
10. **Messages** (tabs/messages) — list of all unlocked real chats
11. **Profile** (tabs/profile) — view/edit own profile; photo gallery (up to 6 photos via expo-image-picker, stored as base64 in DB)

## API Routes
- `POST /api/auth/signup` / `POST /api/auth/login` / `POST /api/auth/logout`
- `POST /api/create-agent` — ElevenLabs voice clone + knowledge base + conversational agent
- `GET /api/me` — current user
- `GET /api/profile/me` — own full profile (photos, bio, age)
- `PUT /api/profile/me` — update own profile (photos, bio, age)
- `GET /api/profile/mutual-matches` — all mutual matches with full profiles
- `GET /api/profile/:userId` — full profile of a mutual match
- `GET /api/matches` — fetch/create potential matches (auto-generates from other users)
- `PATCH /api/matches/:id/status` — update match status
- `GET /api/interactions` — notifications + interactions received
- `POST /api/interactions/:matchId/interest` — express interest; auto-creates mutual match if reciprocal
- `POST /api/notifications/:id/read` — mark notification read
- `POST /api/ai-conversations` — start AI clone chat (or resume existing)
- `GET /api/ai-conversations/:id` — get conversation + messages
- `POST /api/ai-conversations/:id/messages` — send message → OpenRouter reply
- `POST /api/ai-conversations/:id/end` — end AI conversation
- `GET /api/real-chats` — list all unlocked real chats
- `POST /api/real-chats/unlock` — unlock real chat after mutual match
- `GET /api/real-chats/:id/messages` — get chat messages
- `POST /api/real-chats/:id/messages` — send real message

## Database Tables
- `users` — auth + profile + ElevenLabs IDs + personalityData + `photos` (jsonb array) + `bio` (text); age lives in `personalityData.age`
- `sessions` — express session store
- `matches` — potential pairs with compatibility score + status
- `ai_conversations` — who is talking to whose AI clone
- `ai_messages` — individual messages in AI conversations
- `interactions` — likes/passes/mutual events
- `real_chats` — unlocked real chat rooms
- `real_messages` — messages in real chats
- `notifications` — in-app notifications

## Environment Secrets Required
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `SESSION_SECRET` — express session signing key
- `ELEVENLABS_API_KEY` — ElevenLabs API key
- `OPENROUTER_API_KEY` — OpenRouter API key
