import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sendMessage } from '../../../api/messages.api';
import { useApiClient } from '../../../api/useApiClient';
import { ChatMessage } from '../types/chat.types';
import { updateMessageCache, upsertMessage } from '../utils/message-cache';

export interface SendRequest {
  text: string;
  clientMessageId?: string;
}

export function useSendMessage(roomId: string, sessionId: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ text, clientMessageId = crypto.randomUUID() }: SendRequest) =>
      sendMessage(api, roomId, { text, sessionId, clientMessageId }),
    onMutate: async (variables) => {
      const clientMessageId = variables.clientMessageId ?? crypto.randomUUID();
      variables.clientMessageId = clientMessageId;
      await queryClient.cancelQueries({ queryKey: ['messages', roomId] });
      const optimistic: ChatMessage = {
        id: `optimistic:${clientMessageId}`,
        roomId,
        text: variables.text.trim(),
        createdAt: new Date().toISOString(),
        clientMessageId,
        isCurrentSession: true,
        deliveryStatus: 'sending',
      };
      upsertMessage(queryClient, roomId, optimistic);
      return { clientMessageId };
    },
    onSuccess: (message, _variables, context) => {
      updateMessageCache(queryClient, roomId, (current) => [
        ...current.filter(
          (item) =>
            item.clientMessageId !== message.clientMessageId &&
            item.clientMessageId !== context.clientMessageId,
        ),
        { ...message, deliveryStatus: 'sent' },
      ]);
    },
    onError: (_error, variables, context) => {
      const failedId = context?.clientMessageId ?? variables.clientMessageId;
      if (!failedId) return;
      updateMessageCache(queryClient, roomId, (current) =>
        current.map((message) =>
          message.clientMessageId === failedId ? { ...message, deliveryStatus: 'failed' } : message,
        ),
      );
    },
  });
}
