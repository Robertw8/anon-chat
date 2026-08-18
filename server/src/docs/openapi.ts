const errorResponse = {
  description: 'Request failed.',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
    },
  },
};

const roomIdParameter = {
  name: 'roomId',
  in: 'path',
  required: true,
  description: 'A cryptographically random URL-safe room identifier.',
  schema: {
    type: 'string',
    pattern: '^[A-Za-z0-9_-]{16,32}$',
    example: '7Hk2pLm9Qx3Wa8NcT5Vz',
  },
};

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Anonymous Chat API',
    version: '1.0.0',
    description:
      'Firebase anonymous ID tokens authenticate every endpoint. Pages are returned oldest-to-newest; nextCursor loads older messages.',
  },
  servers: [{ url: '/api' }],
  security: [{ firebaseBearer: [] }],
  tags: [{ name: 'chat-rooms' }, { name: 'messages' }],
  paths: {
    '/chat-rooms': {
      post: {
        tags: ['chat-rooms'],
        summary: 'Create a chat room',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', additionalProperties: false },
              example: {},
            },
          },
        },
        responses: {
          '201': {
            description: 'Room created.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ChatRoom' },
              },
            },
          },
          '401': errorResponse,
          '429': errorResponse,
        },
      },
    },
    '/chat-rooms/{roomId}': {
      get: {
        tags: ['chat-rooms'],
        summary: 'Get an active room',
        parameters: [roomIdParameter],
        responses: {
          '200': {
            description: 'Room information.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ChatRoom' },
              },
            },
          },
          '401': errorResponse,
          '404': errorResponse,
          '410': errorResponse,
        },
      },
    },
    '/chat-rooms/{roomId}/messages': {
      get: {
        tags: ['messages'],
        summary: 'Get a chronological page of messages',
        description:
          'The first request selects the newest page. Pass nextCursor to move backward through history.',
        parameters: [
          roomIdParameter,
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
          },
          {
            name: 'cursor',
            in: 'query',
            description: 'Opaque signed cursor from the previous page.',
            schema: { type: 'string' },
          },
          {
            name: 'sessionId',
            in: 'query',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': {
            description: 'Messages ordered oldest-to-newest.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessagePage' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '404': errorResponse,
          '410': errorResponse,
        },
      },
      post: {
        tags: ['messages'],
        summary: 'Create or replay an idempotent message',
        parameters: [roomIdParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateMessage' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Message created, or an existing idempotent result returned.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Message' },
              },
            },
          },
          '400': errorResponse,
          '401': errorResponse,
          '404': errorResponse,
          '410': errorResponse,
          '429': errorResponse,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      firebaseBearer: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'Firebase ID token',
        description: 'ID token for a Firebase user whose sign-in provider is anonymous.',
      },
    },
    schemas: {
      ChatRoom: {
        type: 'object',
        required: ['id', 'createdAt', 'status'],
        properties: {
          id: { type: 'string', example: '7Hk2pLm9Qx3Wa8NcT5Vz' },
          createdAt: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['active', 'disabled'] },
        },
      },
      CreateMessage: {
        type: 'object',
        additionalProperties: false,
        required: ['text', 'sessionId', 'clientMessageId'],
        properties: {
          text: { type: 'string', minLength: 1, maxLength: 2000 },
          sessionId: { type: 'string', format: 'uuid' },
          clientMessageId: { type: 'string', format: 'uuid' },
        },
      },
      Message: {
        type: 'object',
        required: ['id', 'roomId', 'text', 'createdAt', 'clientMessageId', 'isCurrentSession'],
        properties: {
          id: { type: 'string' },
          roomId: { type: 'string' },
          text: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          clientMessageId: { type: 'string', format: 'uuid' },
          isCurrentSession: { type: 'boolean' },
        },
      },
      MessagePage: {
        type: 'object',
        required: ['items', 'nextCursor', 'hasMore'],
        properties: {
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/Message' },
          },
          nextCursor: { type: 'string', nullable: true },
          hasMore: { type: 'boolean' },
        },
      },
      Error: {
        type: 'object',
        required: ['statusCode', 'message', 'path', 'timestamp'],
        properties: {
          statusCode: { type: 'integer' },
          message: {
            oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
          },
          path: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
} as const;
