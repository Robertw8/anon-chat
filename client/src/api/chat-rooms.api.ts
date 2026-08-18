import { ChatRoom } from '../features/chat/types/chat.types';
import { ApiClient } from './api-client';

export const createChatRoom = (client: ApiClient): Promise<ChatRoom> =>
  client.request<ChatRoom>('/chat-rooms', {
    method: 'POST',
    body: '{}',
  });

export const getChatRoom = (client: ApiClient, roomId: string): Promise<ChatRoom> =>
  client.request<ChatRoom>(`/chat-rooms/${encodeURIComponent(roomId)}`);
