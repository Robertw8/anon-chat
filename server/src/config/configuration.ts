export interface ApplicationConfiguration {
  nodeEnv: string;
  port: number;
  frontendUrl: string;
  socketCorsOrigin: string;
  firebase: {
    projectId: string;
    clientEmail?: string;
    privateKey?: string;
  };
  sessionHashSecret: string;
  cursorSigningSecret: string;
  roomIdLength: number;
  messageMaxLength: number;
  messagePageSize: number;
  messageMaxPageSize: number;
  rateLimit: {
    messageShortLimit: number;
    messageShortWindowMs: number;
    messageLongLimit: number;
    messageLongWindowMs: number;
    roomLimit: number;
    roomWindowMs: number;
  };
}

const asNumber = (value: string | undefined, fallback: number): number =>
  value === undefined ? fallback : Number(value);

export default (): ApplicationConfiguration => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: asNumber(process.env.PORT, 3000),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  socketCorsOrigin:
    process.env.SOCKET_CORS_ORIGIN ?? process.env.FRONTEND_URL ?? 'http://localhost:5173',
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID ?? '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
  sessionHashSecret: process.env.SESSION_HASH_SECRET ?? '',
  cursorSigningSecret: process.env.CURSOR_SIGNING_SECRET ?? process.env.SESSION_HASH_SECRET ?? '',
  roomIdLength: asNumber(process.env.ROOM_ID_LENGTH, 20),
  messageMaxLength: asNumber(process.env.MESSAGE_MAX_LENGTH, 2000),
  messagePageSize: asNumber(process.env.MESSAGE_PAGE_SIZE, 50),
  messageMaxPageSize: asNumber(process.env.MESSAGE_MAX_PAGE_SIZE, 100),
  rateLimit: {
    messageShortLimit: asNumber(process.env.MESSAGE_SHORT_RATE_LIMIT, 10),
    messageShortWindowMs: asNumber(process.env.MESSAGE_SHORT_RATE_WINDOW_MS, 10_000),
    messageLongLimit: asNumber(process.env.MESSAGE_LONG_RATE_LIMIT, 100),
    messageLongWindowMs: asNumber(process.env.MESSAGE_LONG_RATE_WINDOW_MS, 600_000),
    roomLimit: asNumber(process.env.ROOM_RATE_LIMIT, 10),
    roomWindowMs: asNumber(process.env.ROOM_RATE_WINDOW_MS, 3_600_000),
  },
});
