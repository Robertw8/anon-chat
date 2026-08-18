import { Timestamp } from 'firebase-admin/firestore';

export type ChatRoomStatus = 'active' | 'disabled';

export interface ChatRoomDocument {
  id: string;
  createdAt: Timestamp;
  createdByUid: string;
  updatedAt: Timestamp;
  lastMessageAt: Timestamp | null;
  messageCount: number;
  status: ChatRoomStatus;
}
