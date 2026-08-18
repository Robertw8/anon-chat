import { Global, Module } from '@nestjs/common';
import { CursorCodecService } from './pagination/cursor-codec.service';
import { MessageRateLimitGuard } from './rate-limit/message-rate-limit.guard';
import { RateLimitService } from './rate-limit/rate-limit.service';
import { RoomRateLimitGuard } from './rate-limit/room-rate-limit.guard';

@Global()
@Module({
  providers: [CursorCodecService, RateLimitService, MessageRateLimitGuard, RoomRateLimitGuard],
  exports: [CursorCodecService, RateLimitService, MessageRateLimitGuard, RoomRateLimitGuard],
})
export class CommonModule {}
