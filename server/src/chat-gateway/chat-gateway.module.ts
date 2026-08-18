import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ChatRoomsModule } from '../chat-rooms/chat-rooms.module';
import { ChatEventsService } from './chat-events.service';
import { ChatGateway } from './chat.gateway';

@Module({
  imports: [AuthModule, ChatRoomsModule],
  providers: [ChatGateway, ChatEventsService],
  exports: [ChatEventsService],
})
export class ChatGatewayModule {}
