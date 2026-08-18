import { Injectable } from '@nestjs/common';
import { Timestamp } from 'firebase-admin/firestore';
import { FirebaseAdminService } from '../firebase/firebase-admin.service';
import { ChatRoomDocument } from './chat-room.types';

@Injectable()
export class ChatRoomsRepository {
  constructor(private readonly firebase: FirebaseAdminService) {}

  async create(id: string, creatorUid: string): Promise<ChatRoomDocument> {
    const now = Timestamp.now();
    const room: ChatRoomDocument = {
      id,
      createdAt: now,
      createdByUid: creatorUid,
      updatedAt: now,
      lastMessageAt: null,
      messageCount: 0,
      status: 'active',
    };
    await this.firebase.firestore.collection('chatRooms').doc(id).create(room);
    return room;
  }

  async findById(id: string): Promise<ChatRoomDocument | null> {
    const snapshot = await this.firebase.firestore.collection('chatRooms').doc(id).get();
    return snapshot.exists ? (snapshot.data() as ChatRoomDocument) : null;
  }
}
