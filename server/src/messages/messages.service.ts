import {
  BadRequestException,
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatEventsService } from '../chat-gateway/chat-events.service';
import { ChatRoomsService } from '../chat-rooms/chat-rooms.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { PaginatedMessagesResponseDto } from './dto/paginated-messages-response.dto';
import { MessageDocument } from './message.types';
import { MessagesRepository } from './messages.repository';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);
  private readonly defaultPageSize: number;
  private readonly maxPageSize: number;
  private readonly maxMessageLength: number;

  constructor(
    private readonly repository: MessagesRepository,
    private readonly rooms: ChatRoomsService,
    private readonly events: ChatEventsService,
    config: ConfigService,
  ) {
    this.defaultPageSize = config.getOrThrow<number>('messagePageSize');
    this.maxPageSize = config.getOrThrow<number>('messageMaxPageSize');
    this.maxMessageLength = config.getOrThrow<number>('messageMaxLength');
  }

  async getPage(
    roomId: string,
    sessionId: string,
    limit?: number,
    cursor?: string,
  ): Promise<PaginatedMessagesResponseDto> {
    await this.rooms.getActiveDocument(roomId);
    const page = await this.repository.getPage(
      roomId,
      Math.min(limit ?? this.defaultPageSize, this.maxPageSize),
      cursor,
    );
    return {
      items: page.items.map((message) => this.toResponse(message, sessionId)),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async create(roomId: string, uid: string, input: CreateMessageDto): Promise<MessageResponseDto> {
    await this.rooms.getActiveDocument(roomId);
    const text = input.text.trim();
    if (text.length === 0 || text.length > this.maxMessageLength) {
      throw new BadRequestException(
        `Message text must contain between 1 and ${this.maxMessageLength} characters.`,
      );
    }

    let result;
    try {
      result = await this.repository.createIdempotent(
        roomId,
        uid,
        input.sessionId,
        input.clientMessageId,
        text,
      );
    } catch (error) {
      if (error instanceof Error && error.message === 'ROOM_NOT_FOUND_DURING_TRANSACTION') {
        throw new NotFoundException('This chat room does not exist.');
      }
      if (error instanceof Error && error.message === 'ROOM_DISABLED_DURING_TRANSACTION') {
        throw new GoneException('This chat room is no longer available.');
      }
      throw error;
    }

    if (result.created) {
      this.events.publishMessage(result.message);
      this.logger.log(`Created message ${result.message.id} in room ${roomId}`);
    }
    return this.toResponse(result.message, input.sessionId);
  }

  private toResponse(message: MessageDocument, currentSessionId: string): MessageResponseDto {
    return {
      id: message.id,
      roomId: message.roomId,
      text: message.text,
      createdAt: message.createdAt.toDate().toISOString(),
      clientMessageId: message.clientMessageId,
      isCurrentSession: message.sessionId === currentSessionId,
    };
  }
}
