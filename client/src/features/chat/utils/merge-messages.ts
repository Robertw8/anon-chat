import { ChatMessage } from '../types/chat.types';
import { sortMessages } from './sort-messages';

export function mergeMessages(...collections: ChatMessage[][]): ChatMessage[] {
  const byIdentity = new Map<string, ChatMessage>();
  for (const message of collections.flat()) {
    const key = message.clientMessageId || message.id;
    const current = byIdentity.get(key);
    if (!current || current.deliveryStatus === 'sending' || current.deliveryStatus === 'failed') {
      byIdentity.set(key, message);
    }
  }
  return sortMessages([...byIdentity.values()]);
}
