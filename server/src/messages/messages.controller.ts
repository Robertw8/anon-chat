import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthenticatedUser } from '../auth/authenticated-user.interface';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { MessageRateLimitGuard } from '../common/rate-limit/message-rate-limit.guard';
import { RoomIdPipe } from '../common/pipes/room-id.pipe';
import { CreateMessageDto } from './dto/create-message.dto';
import { GetMessagesQueryDto } from './dto/get-messages-query.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { PaginatedMessagesResponseDto } from './dto/paginated-messages-response.dto';
import { MessagesService } from './messages.service';

@UseGuards(FirebaseAuthGuard)
@Controller('chat-rooms/:roomId/messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  getPage(
    @Param('roomId', RoomIdPipe) roomId: string,
    @Query() query: GetMessagesQueryDto,
  ): Promise<PaginatedMessagesResponseDto> {
    return this.messages.getPage(roomId, query.sessionId, query.limit, query.cursor);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(MessageRateLimitGuard)
  create(
    @Param('roomId', RoomIdPipe) roomId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: CreateMessageDto,
  ): Promise<MessageResponseDto> {
    return this.messages.create(roomId, user.uid, input);
  }
}
