# Chattify

A Gen-Z Premium Cinematic Social Messaging mobile app (Expo React Native) with a fully real backend — zero mock data.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, also serves Socket.IO)
- `pnpm --filter @workspace/mobile run dev` — run the Expo mobile app
- `pnpm run typecheck` — full typecheck across all packages (builds libs first)
- `pnpm run typecheck:libs` — rebuild composite lib declarations (needed after schema changes)
- `pnpm --filter @workspace/db run push` — push DB schema changes to development DB (run after schema edits)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Socket.IO (real-time messaging)
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (signed with SESSION_SECRET) + bcryptjs OTP hashing
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (ESM bundle)
- Mobile: Expo ~54 + expo-router ~6, React Query, zustand, expo-secure-store, socket.io-client

## Where Things Live

```
lib/db/src/schema/index.ts       — ALL database tables (Drizzle ORM)
lib/db/src/index.ts              — DB connection + pool export
artifacts/api-server/src/
  app.ts                         — Express app setup (CORS, middleware)
  index.ts                       — HTTP server + Socket.IO attachment
  lib/auth.ts                    — JWT sign/verify, bcrypt OTP helpers
  lib/presence.ts                — In-memory online/offline presence
  lib/errors.ts                  — AppError class
  middlewares/authenticate.ts    — JWT Bearer auth middleware
  routes/auth.ts                 — POST /auth/send-otp, verify-otp, refresh, logout
  routes/users.ts                — GET/PUT /users/me, search, suggestions, :username
  routes/chats.ts                — GET/POST /chats, messages, seen
  routes/stories.ts              — GET/POST /stories/feed, view
  routes/follow.ts               — POST/DELETE /follow/:userId
  routes/notifications.ts        — GET/PUT /notifications
  socket/index.ts                — Socket.IO server (send_message, seen, typing, ping)
artifacts/mobile/
  lib/api.ts                     — Fetch API client with SecureStore token management
  store/authStore.ts             — Auth state (JWT, user, sendOtp, verifyOtp, logout)
  store/chatStore.ts             — Optimistic messages + typing state
  hooks/useSocket.ts             — Socket.IO client hook (global singleton)
  hooks/useChats.ts              — React Query: chat list
  hooks/useMessages.ts           — React Query: messages per chat
  hooks/useStories.ts            — React Query: story feed + view mutation
  hooks/useUsers.ts              — React Query: search, suggestions, profile, follow
```

## Architecture Decisions

- **Socket.IO path `/api/socket.io`** — proxied through Replit's path-based router so mobile can reach it at the same domain as the REST API
- **In-memory presence** — `lib/presence.ts` uses a `Map<userId, timestamp>` for online/offline tracking; swap for Redis in production
- **Dev OTP bypass** — `DEV_OTP_BYPASS=true` (set in dev script) lets `code="123456"` bypass real OTP check; API also returns `devCode` in dev mode so you can see the real code in the phone screen
- **JWT expiry 7 days** — refresh token (30 days) stored in DB, cleared on logout; silent refresh on 401 in the mobile API client
- **Optimistic UI with rollback** — messages shown instantly as "sending", replaced with server message on ack, marked "failed" on timeout (5s)
- **Drizzle push (not migrate)** — use `drizzle-kit push` for dev schema changes; Replit publish handles production migrations automatically

## Product

Chattify is a dark-themed, cinematic social messaging app for Gen-Z:
- **Auth**: Phone number + OTP verification (SMS in production, bypass in dev)
- **Real-time chat**: Socket.IO messaging with optimistic UI, typing indicators, seen receipts
- **Stories**: 24-hour expiring stories from followed users, real view tracking
- **Follow graph**: Follow/unfollow any user, follower/following counts computed from DB
- **Search**: Real ILIKE search on username + displayName
- **Profiles**: Real follower counts, following counts, activity level
- **Presence**: Online/offline status with last seen times

## User Preferences

- Dark cinematic theme: bgPrimary `#0A0A0F`, accentPurple `#9B6EF3`, accentPink `#F06292`
- Zero mock data — every list, count, and state comes from the database
- Gen-Z aesthetic: gradients, glassmorphism, cinematic overlays

## Gotchas

- Run `pnpm run typecheck:libs` then `pnpm --filter @workspace/api-server run typecheck` after schema changes
- Always run `pnpm --filter @workspace/db run push` after changing `lib/db/src/schema/index.ts`
- `expo-secure-store` does not work on web — `lib/api.ts` falls back to AsyncStorage on `Platform.OS === 'web'`
- Socket.IO connected as global singleton in `hooks/useSocket.ts` — doesn't disconnect on screen unmount (intentional)
- API server serves Socket.IO at `/api/socket.io` not the default `/socket.io`
