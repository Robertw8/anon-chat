# Hush — anonymous real-time chat

Hush is a production-oriented anonymous chat application. A visitor creates a room, shares
its unguessable public URL, and exchanges plain-text messages without a registration form,
email address, password, username, or public profile.

Firebase Anonymous Authentication supplies a private technical identity. The browser uses
Firebase only to obtain ID tokens; all room and message data flows through the NestJS API.

## Architecture

```text
React client
  ├─ Firebase Web SDK ─────────────> Anonymous Authentication
  ├─ REST + Firebase ID token ─────> NestJS ─────> Firebase Admin / Firestore
  └─ Socket.IO + token + sessionId > Gateway ────> room-scoped realtime events
```

- REST is authoritative for room creation, history, pagination, and message creation.
- Socket.IO delivers new messages and triggers a REST resync after reconnecting.
- `sessionStorage` holds a tab-scoped UUID. The API returns only `isCurrentSession`;
  realtime events contain an HMAC session hash, never a raw session ID.
- Message creation is transactional. A SHA-256-derived document ID based on
  `senderUid + roomId + clientMessageId` makes retries idempotent.
- Firestore client access is denied. Only the Admin SDK can read or write application data.

## Technology

The client uses React, strict TypeScript, Vite, React Router, Firebase Web SDK, TanStack
Query, Socket.IO Client, Tailwind CSS, Vitest, Testing Library, and Playwright.

The server uses NestJS, strict TypeScript, Firebase Admin SDK, Firestore, Socket.IO,
class-validator/class-transformer, Swagger, Helmet, Jest, ESLint, and Prettier.

## Repository layout

```text
client/                  React application
server/                  NestJS application
firestore.rules          denies direct application-data access
firestore.indexes.json   Firestore index configuration
firebase.json            Auth and Firestore emulator configuration
docker-compose.yml       production-image local composition
```

## Prerequisites

- Node.js 22.22 or newer (Node 22 is used by the Docker images)
- npm 10 or newer
- A Firebase project with Billing/settings appropriate for Firestore usage
- Java 21+ when running the current Firebase Emulator Suite

## Firebase setup

1. Create or select a Firebase project.
2. In **Authentication → Sign-in method**, enable **Anonymous**.
3. Create a Firestore database.
4. Register a Web app and copy its public Firebase configuration into `client/.env`.
5. Create a service account under **Project settings → Service accounts**. Put its project
   ID, client email, and private key in `server/.env`. Keep the private key quoted and use
   escaped `\n` line breaks as shown in the example.
6. Deploy the deny-by-default application rules and index configuration:

   ```bash
   npx firebase use YOUR_PROJECT_ID
   npx firebase deploy --only firestore:rules,firestore:indexes
   ```

The Firebase Web configuration identifies the Firebase app and is not an Admin credential.
The service-account key is sensitive and must be supplied through a secret manager in
production—never committed or baked into an image.

## Environment

Create local files from the checked-in examples:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Generate independent secrets for `SESSION_HASH_SECRET` and `CURSOR_SIGNING_SECRET`, for
example with `openssl rand -base64 48`.

Important server settings:

| Variable                | Purpose                                               |
| ----------------------- | ----------------------------------------------------- |
| `FRONTEND_URL`          | Exact allowed REST origin                             |
| `SOCKET_CORS_ORIGIN`    | Exact allowed Socket.IO origin                        |
| `SESSION_HASH_SECRET`   | HMAC key used to hide session IDs in realtime events  |
| `CURSOR_SIGNING_SECRET` | HMAC key for opaque pagination cursors                |
| `ROOM_ID_LENGTH`        | Random public ID length, constrained to 16–24         |
| `MESSAGE_*`             | Message size, page size, and configurable rate limits |

Vite variables are compiled into the client bundle. Set `VITE_API_URL` to the externally
reachable server origin, without `/api`.

### Emulator configuration

Start Auth and Firestore emulators:

```bash
npm run emulators
```

For emulator-only development, set these server variables:

```env
FIREBASE_PROJECT_ID=demo-anon-chat
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
```

Service-account email/private key are not required when `FIRESTORE_EMULATOR_HOST` is set.
Use the same project ID in the client and set:

```env
VITE_USE_FIREBASE_EMULATORS=true
```

## Install and run

```bash
npm install
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`
- Emulator UI: `http://localhost:4000`

Individual processes are available as `npm run dev:client` and `npm run dev:server`.

## Verification commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

To run the two-browser Playwright flow, start the emulators and applications with a clean
test project, install Chromium once, and provide the running client URL:

```bash
npx playwright install chromium
E2E_BASE_URL=http://localhost:5173 npm run test:e2e
```

The scenario creates a room in browser context A, opens it in context B, exchanges
messages in both directions, verifies session ownership styling, reloads both clients, and
checks persistent history.

## REST API

Every endpoint requires `Authorization: Bearer <firebase-id-token>`.

| Method | Route                              | Behavior                                                                  |
| ------ | ---------------------------------- | ------------------------------------------------------------------------- |
| `POST` | `/api/chat-rooms`                  | Create an active room and return `201`                                    |
| `GET`  | `/api/chat-rooms/:roomId`          | Resolve an existing active room                                           |
| `GET`  | `/api/chat-rooms/:roomId/messages` | Load chronological history with `sessionId`, `limit`, and opaque `cursor` |
| `POST` | `/api/chat-rooms/:roomId/messages` | Transactionally create or return an idempotent message                    |

The newest history page is selected with a descending Firestore query, then returned
oldest-to-newest. `nextCursor` points to the next older page and is signed so callers
cannot safely alter its timestamp or document boundary.

Public responses never contain Firebase UIDs, creator UIDs, Firestore paths, IP addresses,
or raw session IDs. Full schemas, validation rules, and error responses are available in
Swagger.

## Socket.IO protocol

The Socket.IO connection targets the server origin and authenticates during the handshake:

```ts
io(API_URL, {
  auth: {
    token: firebaseIdToken,
    sessionId: tabSessionUuid,
  },
});
```

Client events:

- `chat:join` with `{ roomId }`. The acknowledgement is
  `{ success, roomId, sessionHash }`; `sessionHash` is the HMAC for only this session.
- `chat:leave` with `{ roomId }`.

Server event:

- `message:created` with `{ id, roomId, text, createdAt, clientMessageId,
senderSessionHash }`.

The client compares the event hash with its join acknowledgement. It deduplicates by
`clientMessageId`, while the server never broadcasts a UID or raw session ID. On reconnect,
the client rejoins and invalidates its REST history query to fill any delivery gap.

## Firestore model

```text
chatRooms/{roomId}
  id, createdAt, createdByUid, updatedAt, lastMessageAt, messageCount, status

chatRooms/{roomId}/messages/{derivedMessageId}
  id, roomId, text, senderUid, sessionId, createdAt, clientMessageId
```

Timestamps are created by the trusted backend using Firestore `Timestamp.now()`. The
message transaction reads both the room and candidate message before writing, rejects a
missing or disabled room, creates the message once, increments `messageCount`, and updates
the room timestamps atomically.

Firestore automatically creates the single-field `createdAt` index used here. If message
filters are introduced later, add the corresponding composite index to
`firestore.indexes.json`.

## Security and abuse controls

- The HTTP guard verifies the Firebase token with revocation checking and requires
  `firebase.sign_in_provider === "anonymous"`.
- The Socket.IO middleware independently verifies the token and validates the session UUID.
- DTO validation uses a whitelist and rejects extra fields, including any client-supplied
  sender identity.
- React renders messages as text; HTML/Markdown parsing and `dangerouslySetInnerHTML` are
  not used.
- JSON bodies are limited to 32 KB and messages to 2,000 characters.
- Configurable short- and long-window UID limits protect message sending. An additional
  per-IP short window and a room-creation limit are included.
- CORS uses exact configured origins for both REST and WebSocket traffic.
- Logs omit tokens, private keys, authorization headers, raw session IDs, and full UIDs.

The bundled rate-limit store is intentionally in-memory for local development and a
single-instance deployment. Replace `RateLimitService` with a Redis-backed implementation
before horizontally scaling; the guard interface keeps that change isolated.

## Docker

Both Dockerfiles use multi-stage builds and run without embedded Admin credentials:

```bash
docker compose build
docker compose up
```

The server receives secrets at runtime from `server/.env`. The client’s public Vite values
are build arguments because Vite statically embeds them. In production, terminate TLS at
the load balancer/reverse proxy, route WebSocket upgrades to the NestJS service, use sticky
sessions or a Socket.IO Redis adapter when running multiple instances, and store Admin
credentials in the platform secret manager.

## Room lifecycle and privacy

Rooms currently do not expire. Only `active` rooms can be opened or receive messages;
disabled rooms return `410`. Anyone who has a room link can read and send messages, so the
link is a sharing mechanism—not strong authorization. Hush does not claim end-to-end
encryption.

## Known limitations

- The initial rate limiter and Socket.IO adapter are process-local; Redis is required for
  multiple API instances.
- Firebase App Check is not enabled, though authentication and transport concerns are
  isolated so App Check verification can be added.
- Rooms have no moderation, deletion, editing, attachments, reactions, typing indicators,
  read receipts, or automatic expiration.
- Room creators have no special administrative controls in the MVP.
- Full emulator-backed integration and Playwright tests require local Firebase processes
  and are not part of the credential-free unit-test command.
- The current Firebase Admin release pulls optional Google Cloud packages that npm audit
  flags for transitive `rimraf/glob` and `uuid` advisories. Those code paths do not process
  chat input (Cloud Storage is unused, and `rimraf` is a package utility), but deployments
  should keep Firebase Admin patched as upstream releases replace those dependencies.
