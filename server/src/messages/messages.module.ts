import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ChatGatewayModule } from '../chat-gateway/chat-gateway.module';
import { ChatRoomsModule } from '../chat-rooms/chat-rooms.module';
import { MessagesController } from './messages.controller';
import { MessagesRepository } from './messages.repository';
import { MessagesService } from './messages.service';

@Module({
  imports: [AuthModule, ChatRoomsModule, ChatGatewayModule],
  controllers: [MessagesController],
  providers: [MessagesRepository, MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
