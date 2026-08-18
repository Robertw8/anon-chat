import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ChatRoomsRepository } from '../src/chat-rooms/chat-rooms.repository';
import { CursorCodecService } from '../src/common/pagination/cursor-codec.service';
import { FirebaseAdminService } from '../src/firebase/firebase-admin.service';
import { MessagesRepository } from '../src/messages/messages.repository';

const emulatorAvailable = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

(emulatorAvailable ? describe : describe.skip)('Firestore repositories (emulator)', () => {
  let firebase: FirebaseAdminService;
  let rooms: ChatRoomsRepository;
  let messages: MessagesRepository;
  const roomIds: string[] = [];

  beforeAll(() => {
    const values: Record<string, unknown> = {
      'firebase.projectId': process.env.FIREBASE_PROJECT_ID ?? 'demo-anon-chat',
      'firebase.clientEmail': undefined,
      'firebase.privateKey': undefined,
      cursorSigningSecret: 'integration-secret-longer-than-thirty-two-characters',
    };
    const config = {
      get: vi.fn((key: string) => values[key]),
      getOrThrow: vi.fn((key: string) => {
        const value = values[key];
        if (value === undefined) throw new Error(`Missing ${key}`);
        return value;
      }),
    } as unknown as ConfigService;
    firebase = new FirebaseAdminService(config);
    rooms = new ChatRoomsRepository(firebase);
    messages = new MessagesRepository(firebase, new CursorCodecService(config));
  });

  afterAll(async () => {
    for (const roomId of roomIds) {
      const room = firebase.firestore.collection('chatRooms').doc(roomId);
      const snapshots = await room.collection('messages').get();
      await Promise.all(snapshots.docs.map((document) => document.ref.delete()));
      await room.delete();
    }
    await firebase.onModuleDestroy();
  });

  it('creates one message for a retried client ID and paginates history', async () => {
    const roomId = randomUUID().replaceAll('-', '').slice(0, 20);
    roomIds.push(roomId);
    await rooms.create(roomId, 'test-uid');
    const input = {
      roomId,
      senderUid: 'test-uid',
      sessionId: randomUUID(),
      clientMessageId: randomUUID(),
      text: 'First message',
    };

    const first = await messages.createIdempotent(
      input.roomId,
      input.senderUid,
      input.sessionId,
      input.clientMessageId,
      input.text,
    );
    const replay = await messages.createIdempotent(
      input.roomId,
      input.senderUid,
      input.sessionId,
      input.clientMessageId,
      input.text,
    );
    const page = await messages.getPage(roomId, 1);
    const room = await rooms.findById(roomId);

    expect(first.created).toBe(true);
    expect(replay.created).toBe(false);
    expect(replay.message.id).toBe(first.message.id);
    expect(page.items).toHaveLength(1);
    expect(room?.messageCount).toBe(1);
  });
});
