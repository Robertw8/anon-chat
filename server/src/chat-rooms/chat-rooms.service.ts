import { GoneException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'node:crypto';
import { ChatRoomResponseDto } from './dto/chat-room-response.dto';
import { ChatRoomsRepository } from './chat-rooms.repository';
import { ChatRoomDocument } from './chat-room.types';

@Injectable()
export class ChatRoomsService {
  private readonly logger = new Logger(ChatRoomsService.name);
  private readonly roomIdLength: number;

  constructor(
    private readonly repository: ChatRoomsRepository,
    config: ConfigService,
  ) {
    this.roomIdLength = config.getOrThrow<number>('roomIdLength');
  }

  async create(creatorUid: string): Promise<ChatRoomResponseDto> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const id = randomBytes(Math.ceil((this.roomIdLength * 3) / 4) + 1)
        .toString('base64url')
        .slice(0, this.roomIdLength);
      try {
        const room = await this.repository.create(id, creatorUid);
        this.logger.log(`Created room ${room.id}`);
        return this.toResponse(room);
      } catch (error) {
        const code = (error as { code?: number }).code;
        if (code !== 6 || attempt === 2) {
          throw error;
        }
      }
    }
    throw new Error('Unable to allocate a unique room identifier.');
  }

  async getActiveDocument(id: string): Promise<ChatRoomDocument> {
    const room = await this.repository.findById(id);
    if (!room) {
      throw new NotFoundException('This chat room does not exist.');
    }
    if (room.status !== 'active') {
      throw new GoneException('This chat room is no longer available.');
    }
    return room;
  }

  async getById(id: string): Promise<ChatRoomResponseDto> {
    return this.toResponse(await this.getActiveDocument(id));
  }

  private toResponse(room: ChatRoomDocument): ChatRoomResponseDto {
    return {
      id: room.id,
      createdAt: room.createdAt.toDate().toISOString(),
      status: room.status,
    };
  }
}
