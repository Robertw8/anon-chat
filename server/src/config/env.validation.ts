import Joi from 'joi';

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),
  FRONTEND_URL: Joi.string().uri().default('http://localhost:5173'),
  SOCKET_CORS_ORIGIN: Joi.string().uri().default('http://localhost:5173'),
  FIREBASE_PROJECT_ID: Joi.string().required(),
  FIREBASE_CLIENT_EMAIL: Joi.when('FIRESTORE_EMULATOR_HOST', {
    is: Joi.exist(),
    then: Joi.string().allow('').optional(),
    otherwise: Joi.string().email().required(),
  }),
  FIREBASE_PRIVATE_KEY: Joi.when('FIRESTORE_EMULATOR_HOST', {
    is: Joi.exist(),
    then: Joi.string().allow('').optional(),
    otherwise: Joi.string().min(50).required(),
  }),
  FIRESTORE_EMULATOR_HOST: Joi.string().optional(),
  FIREBASE_AUTH_EMULATOR_HOST: Joi.string().optional(),
  SESSION_HASH_SECRET: Joi.string().min(32).required(),
  CURSOR_SIGNING_SECRET: Joi.string().min(32).optional(),
  ROOM_ID_LENGTH: Joi.number().integer().min(16).max(24).default(20),
  MESSAGE_MAX_LENGTH: Joi.number().integer().min(1).max(2000).default(2000),
  MESSAGE_PAGE_SIZE: Joi.number().integer().min(1).max(100).default(50),
  MESSAGE_MAX_PAGE_SIZE: Joi.number().integer().min(1).max(100).default(100),
  MESSAGE_SHORT_RATE_LIMIT: Joi.number().integer().min(1).default(10),
  MESSAGE_SHORT_RATE_WINDOW_MS: Joi.number().integer().min(1000).default(10000),
  MESSAGE_LONG_RATE_LIMIT: Joi.number().integer().min(1).default(100),
  MESSAGE_LONG_RATE_WINDOW_MS: Joi.number().integer().min(1000).default(600000),
  ROOM_RATE_LIMIT: Joi.number().integer().min(1).default(10),
  ROOM_RATE_WINDOW_MS: Joi.number().integer().min(1000).default(3600000),
}).unknown(true);

export const validateEnvironment = (config: Record<string, unknown>): Record<string, unknown> => {
  const result = schema.validate(config, { abortEarly: false });
  if (result.error) {
    throw new Error(`Environment validation failed: ${result.error.message}`);
  }
  return result.value as Record<string, unknown>;
};
