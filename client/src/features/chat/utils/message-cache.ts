import { InfiniteData, QueryClient } from '@tanstack/react-query';
import { ChatMessage, MessagePage } from '../types/chat.types';
import { mergeMessages } from './merge-messages';

export const messagesKey = (roomId: string) => ['messages', roomId] as const;

export function updateMessageCache(
  queryClient: QueryClient,
  roomId: string,
  updater: (messages: ChatMessage[]) => ChatMessage[],
): void {
  queryClient.setQueryData<InfiniteData<MessagePage>>(messagesKey(roomId), (current) => {
    if (!current) {
      return {
        pages: [{ items: updater([]), nextCursor: null, hasMore: false }],
        pageParams: [undefined],
      };
    }
    const all = current.pages.flatMap((page) => page.items);
    const updated = updater(all);
    const [first, ...rest] = current.pages;
    if (!first) return current;
    return {
      ...current,
      pages: [
        { ...first, items: mergeMessages(updated) },
        ...rest.map((page) => ({ ...page, items: [] })),
      ],
    };
  });
}

export function upsertMessage(
  queryClient: QueryClient,
  roomId: string,
  message: ChatMessage,
): void {
  updateMessageCache(queryClient, roomId, (current) => mergeMessages(current, [message]));
}
