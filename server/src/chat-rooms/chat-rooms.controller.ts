import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { AuthenticatedUser } from '../auth/authenticated-user.interface';
import { RoomRateLimitGuard } from '../common/rate-limit/room-rate-limit.guard';
import { RoomIdPipe } from '../common/pipes/room-id.pipe';
import { ChatRoomsService } from './chat-rooms.service';
import { ChatRoomResponseDto } from './dto/chat-room-response.dto';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';

@UseGuards(FirebaseAuthGuard)
@Controller('chat-rooms')
export class ChatRoomsController {
  constructor(private readonly chatRooms: ChatRoomsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RoomRateLimitGuard)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CreateChatRoomDto,
  ): Promise<ChatRoomResponseDto> {
    void body;
    return this.chatRooms.create(user.uid);
  }

  @Get(':roomId')
  getById(@Param('roomId', RoomIdPipe) roomId: string): Promise<ChatRoomResponseDto> {
    return this.chatRooms.getById(roomId);
  }
}
