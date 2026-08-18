import { useInfiniteQuery } from '@tanstack/react-query';
import { getMessages } from '../../../api/messages.api';
import { useApiClient } from '../../../api/useApiClient';
import { useAnonymousAuth } from '../../../auth/useAnonymousAuth';
import { MessagePage } from '../types/chat.types';
import { messagesKey } from '../utils/message-cache';

export function useChatMessages(roomId: string, sessionId: string, roomReady: boolean) {
  const api = useApiClient();
  const { user } = useAnonymousAuth();
  return useInfiniteQuery({
    queryKey: messagesKey(roomId),
    queryFn: ({ pageParam }) => getMessages(api, roomId, sessionId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: MessagePage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    enabled: Boolean(user && roomId && roomReady),
    staleTime: 10_000,
  });
}
