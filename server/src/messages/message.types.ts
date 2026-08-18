import { Timestamp } from 'firebase-admin/firestore';

export interface MessageDocument {
  id: string;
  roomId: string;
  text: string;
  senderUid: string;
  sessionId: string;
  createdAt: Timestamp;
  clientMessageId: string;
}

export interface MessagePage {
  items: MessageDocument[];
  nextCursor: string | null;
  hasMore: boolean;
}
