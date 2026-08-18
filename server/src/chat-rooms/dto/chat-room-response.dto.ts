import { ChatRoomStatus } from '../chat-room.types';

export class ChatRoomResponseDto {
  id!: string;

  createdAt!: string;

  status!: ChatRoomStatus;
}
