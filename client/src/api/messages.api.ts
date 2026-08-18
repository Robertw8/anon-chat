import { ChatMessage, MessagePage } from '../features/chat/types/chat.types';
import { ApiClient } from './api-client';

export interface SendMessageInput {
  text: string;
  sessionId: string;
  clientMessageId: string;
}

export async function getMessages(
  client: ApiClient,
  roomId: string,
  sessionId: string,
  cursor?: string,
): Promise<MessagePage> {
  const query = new URLSearchParams({ limit: '50', sessionId });
  if (cursor) query.set('cursor', cursor);
  return client.request<MessagePage>(
    `/chat-rooms/${encodeURIComponent(roomId)}/messages?${query.toString()}`,
  );
}

export const sendMessage = (
  client: ApiClient,
  roomId: string,
  input: SendMessageInput,
): Promise<ChatMessage> =>
  client.request<ChatMessage>(`/chat-rooms/${encodeURIComponent(roomId)}/messages`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
