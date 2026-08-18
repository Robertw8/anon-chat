import { describe, expect, it } from 'vitest';
import { ChatMessage } from '../types/chat.types';
import { mergeMessages } from './merge-messages';

const message = (overrides: Partial<ChatMessage>): ChatMessage => ({
  id: 'one',
  roomId: 'room',
  text: 'Hello',
  createdAt: '2026-07-31T08:00:00.000Z',
  clientMessageId: 'client-one',
  isCurrentSession: true,
  ...overrides,
});

describe('mergeMessages', () => {
  it('replaces an optimistic message with the authoritative server message', () => {
    const optimistic = message({ id: 'optimistic:client-one', deliveryStatus: 'sending' });
    const confirmed = message({
      id: 'server-one',
      createdAt: '2026-07-31T08:00:01.000Z',
      deliveryStatus: 'sent',
    });
    expect(mergeMessages([optimistic], [confirmed])).toEqual([confirmed]);
  });

  it('orders equal timestamps deterministically by message ID', () => {
    const second = message({ id: 'b', clientMessageId: 'b' });
    const first = message({ id: 'a', clientMessageId: 'a' });
    expect(mergeMessages([second, first]).map((item) => item.id)).toEqual(['a', 'b']);
  });
});
