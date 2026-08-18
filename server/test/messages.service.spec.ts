import { ConfigService } from '@nestjs/config';
import { Timestamp } from 'firebase-admin/firestore';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatEventsService } from '../src/chat-gateway/chat-events.service';
import { ChatRoomsService } from '../src/chat-rooms/chat-rooms.service';
import { MessagesRepository } from '../src/messages/messages.repository';
import { MessagesService } from '../src/messages/messages.service';

describe('MessagesService', () => {
  const message = {
    id: 'server-id',
    roomId: 'room-id-123456789',
    text: 'Hello',
    senderUid: 'firebase-uid',
    sessionId: '5b31c138-1ca6-4a57-994f-8763fb337aa2',
    createdAt: Timestamp.fromDate(new Date('2026-07-31T08:02:00.000Z')),
    clientMessageId: '0ea4848e-9108-4b86-b50c-bc507336eaf5',
  };
  const repository = {
    createIdempotent: vi.fn(),
    getPage: vi.fn(),
  };
  const rooms = { getActiveDocument: vi.fn() };
  const events = { publishMessage: vi.fn() };
  const config = {
    getOrThrow: vi.fn((key: string) => {
      const values: Record<string, number> = {
        messagePageSize: 50,
        messageMaxPageSize: 100,
        messageMaxLength: 2000,
      };
      return values[key];
    }),
  };
  const service = new MessagesService(
    repository as unknown as MessagesRepository,
    rooms as unknown as ChatRoomsService,
    events as unknown as ChatEventsService,
    config as unknown as ConfigService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
    rooms.getActiveDocument.mockResolvedValue({ status: 'active' });
  });

  it('returns a private current-session boolean and broadcasts a newly created message', async () => {
    repository.createIdempotent.mockResolvedValue({ message, created: true });
    const result = await service.create(message.roomId, message.senderUid, {
      text: '  Hello  ',
      sessionId: message.sessionId,
      clientMessageId: message.clientMessageId,
    });

    expect(result).toEqual({
      id: message.id,
      roomId: message.roomId,
      text: 'Hello',
      createdAt: '2026-07-31T08:02:00.000Z',
      clientMessageId: message.clientMessageId,
      isCurrentSession: true,
    });
    expect(result).not.toHaveProperty('senderUid');
    expect(result).not.toHaveProperty('sessionId');
    expect(events.publishMessage).toHaveBeenCalledWith(message);
  });

  it('does not broadcast an idempotent replay', async () => {
    repository.createIdempotent.mockResolvedValue({ message, created: false });
    await service.create(message.roomId, message.senderUid, {
      text: message.text,
      sessionId: message.sessionId,
      clientMessageId: message.clientMessageId,
    });
    expect(events.publishMessage).not.toHaveBeenCalled();
  });

  it('maps paginated messages in chronological repository order', async () => {
    repository.getPage.mockResolvedValue({
      items: [message],
      nextCursor: 'opaque',
      hasMore: true,
    });
    const result = await service.getPage(message.roomId, 'another-session', 50);
    expect(result.items[0]?.isCurrentSession).toBe(false);
    expect(result.nextCursor).toBe('opaque');
    expect(result.hasMore).toBe(true);
  });
});
