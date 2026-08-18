import { useQuery } from '@tanstack/react-query';
import { getChatRoom } from '../../../api/chat-rooms.api';
import { useApiClient } from '../../../api/useApiClient';
import { useAnonymousAuth } from '../../../auth/useAnonymousAuth';

export function useChatRoom(roomId: string) {
  const api = useApiClient();
  const { user } = useAnonymousAuth();
  return useQuery({
    queryKey: ['chat-room', roomId],
    queryFn: () => getChatRoom(api, roomId),
    enabled: Boolean(user && roomId),
    retry: (failures, error) =>
      !(error instanceof Error && 'status' in error && error.status === 404) && failures < 2,
  });
}
