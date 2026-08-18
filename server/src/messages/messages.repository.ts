import { Injectable } from '@nestjs/common';
import { FieldPath, FieldValue, Query, Timestamp } from 'firebase-admin/firestore';
import { createHash } from 'node:crypto';
import { CursorCodecService } from '../common/pagination/cursor-codec.service';
import { FirebaseAdminService } from '../firebase/firebase-admin.service';
import { MessageDocument, MessagePage } from './message.types';

export interface CreateMessageResult {
  message: MessageDocument;
  created: boolean;
}

@Injectable()
export class MessagesRepository {
  constructor(
    private readonly firebase: FirebaseAdminService,
    private readonly cursors: CursorCodecService,
  ) {}

  async createIdempotent(
    roomId: string,
    senderUid: string,
    sessionId: string,
    clientMessageId: string,
    text: string,
  ): Promise<CreateMessageResult> {
    const documentId = createHash('sha256')
      .update(`${senderUid}:${roomId}:${clientMessageId}`)
      .digest('base64url');
    const roomRef = this.firebase.firestore.collection('chatRooms').doc(roomId);
    const messageRef = roomRef.collection('messages').doc(documentId);

    return this.firebase.firestore
      .runTransaction(async (transaction) => {
        const [roomSnapshot, messageSnapshot] = await Promise.all([
          transaction.get(roomRef),
          transaction.get(messageRef),
        ]);
        if (!roomSnapshot.exists) {
          return { message: null, created: false };
        }
        const room = roomSnapshot.data() as { status?: string };
        if (room.status !== 'active') {
          throw new Error('ROOM_DISABLED_DURING_TRANSACTION');
        }
        if (messageSnapshot.exists) {
          return {
            message: messageSnapshot.data() as MessageDocument,
            created: false,
          };
        }

        const now = Timestamp.now();
        const message: MessageDocument = {
          id: documentId,
          roomId,
          text,
          senderUid,
          sessionId,
          createdAt: now,
          clientMessageId,
        };
        transaction.create(messageRef, message);
        transaction.update(roomRef, {
          updatedAt: now,
          lastMessageAt: now,
          messageCount: FieldValue.increment(1),
        });
        return { message, created: true };
      })
      .then((result) => {
        if (result.message === null) {
          throw new Error('ROOM_NOT_FOUND_DURING_TRANSACTION');
        }
        return result;
      });
  }

  async getPage(roomId: string, limit: number, cursor?: string): Promise<MessagePage> {
    const messages = this.firebase.firestore
      .collection('chatRooms')
      .doc(roomId)
      .collection('messages');
    let query: Query = messages
      .orderBy('createdAt', 'desc')
      .orderBy(FieldPath.documentId(), 'desc');

    if (cursor) {
      const decoded = this.cursors.decode(cursor);
      query = query.startAfter(Timestamp.fromMillis(decoded.createdAtMillis), decoded.id);
    }

    const snapshot = await query.limit(limit + 1).get();
    const hasMore = snapshot.docs.length > limit;
    const selected = snapshot.docs.slice(0, limit);
    const oldest = selected.at(-1);
    const nextCursor =
      hasMore && oldest
        ? this.cursors.encode({
            createdAtMillis: (oldest.get('createdAt') as Timestamp).toMillis(),
            id: oldest.id,
          })
        : null;

    return {
      items: selected.map((document) => document.data() as MessageDocument).reverse(),
      nextCursor,
      hasMore,
    };
  }
}
