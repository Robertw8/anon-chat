export type ChatRoomStatus = 'active' | 'disabled';

export interface ChatRoom {
  id: string;
  createdAt: string;
  status: ChatRoomStatus;
}

export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatMessage {
  id: string;
  roomId: string;
  text: string;
  createdAt: string;
  clientMessageId: string;
  isCurrentSession: boolean;
  deliveryStatus?: MessageDeliveryStatus;
}

export interface MessagePage {
  items: ChatMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface RealtimeMessage {
  id: string;
  roomId: string;
  text: string;
  createdAt: string;
  clientMessageId: string;
  senderSessionHash: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline';
