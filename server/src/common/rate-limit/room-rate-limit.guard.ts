import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatedRequest } from '../../auth/authenticated-request.interface';
import { RateLimitService } from './rate-limit.service';

@Injectable()
export class RoomRateLimitGuard implements CanActivate {
  constructor(
    private readonly limiter: RateLimitService,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const settings = this.config.getOrThrow<{ roomLimit: number; roomWindowMs: number }>(
      'rateLimit',
    );
    const permitted = this.limiter.consume(
      `room:uid:${request.user.uid}`,
      settings.roomLimit,
      settings.roomWindowMs,
    );
    if (!permitted) {
      throw new HttpException(
        'Too many chats created. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
