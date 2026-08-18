import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import { Server } from 'socket.io';
import { MessageResponseDto } from '../messages/dto/message-response.dto';
import { MessageDocument } from '../messages/message.types';

export interface RealtimeMessagePayload extends Omit<MessageResponseDto, 'isCurrentSession'> {
  senderSessionHash: string;
}

@Injectable()
export class ChatEventsService {
  private server: Server | null = null;
  private readonly secret: string;

  constructor(config: ConfigService) {
    this.secret = config.getOrThrow<string>('sessionHashSecret');
  }

  attachServer(server: Server): void {
    this.server = server;
  }

  hashSession(sessionId: string): string {
    return createHmac('sha256', this.secret).update(sessionId).digest('base64url');
  }

  publishMessage(message: MessageDocument): void {
    const payload: RealtimeMessagePayload = {
      id: message.id,
      roomId: message.roomId,
      text: message.text,
      createdAt: message.createdAt.toDate().toISOString(),
      clientMessageId: message.clientMessageId,
      senderSessionHash: this.hashSession(message.sessionId),
    };
    this.server?.to(this.roomChannel(message.roomId)).emit('message:created', payload);
  }

  roomChannel(roomId: string): string {
    return `chat:${roomId}`;
  }
}
