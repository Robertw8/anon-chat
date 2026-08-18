import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ChatGatewayModule } from './chat-gateway/chat-gateway.module';
import { ChatRoomsModule } from './chat-rooms/chat-rooms.module';
import { CommonModule } from './common/common.module';
import configuration from './config/configuration';
import { validateEnvironment } from './config/env.validation';
import { FirebaseModule } from './firebase/firebase.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
      validate: validateEnvironment,
    }),
    CommonModule,
    FirebaseModule,
    AuthModule,
    ChatRoomsModule,
    ChatGatewayModule,
    MessagesModule,
  ],
})
export class AppModule {}
