import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ChatRoomsController } from './chat-rooms.controller';
import { ChatRoomsRepository } from './chat-rooms.repository';
import { ChatRoomsService } from './chat-rooms.service';

@Module({
  imports: [AuthModule],
  controllers: [ChatRoomsController],
  providers: [ChatRoomsRepository, ChatRoomsService],
  exports: [ChatRoomsRepository, ChatRoomsService],
})
export class ChatRoomsModule {}
