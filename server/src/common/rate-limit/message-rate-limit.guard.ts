import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatedRequest } from '../../auth/authenticated-request.interface';
import { RateLimitService } from './rate-limit.service';

@Injectable()
export class MessageRateLimitGuard implements CanActivate {
  private readonly logger = new Logger(MessageRateLimitGuard.name);

  constructor(
    private readonly limiter: RateLimitService,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const uid = request.user.uid;
    const ip = request.ip || request.socket.remoteAddress || 'unknown';
    const settings = this.config.getOrThrow<{
      messageShortLimit: number;
      messageShortWindowMs: number;
      messageLongLimit: number;
      messageLongWindowMs: number;
    }>('rateLimit');

    const permitted =
      this.limiter.consume(
        `message:uid:short:${uid}`,
        settings.messageShortLimit,
        settings.messageShortWindowMs,
      ) &&
      this.limiter.consume(
        `message:uid:long:${uid}`,
        settings.messageLongLimit,
        settings.messageLongWindowMs,
      ) &&
      this.limiter.consume(
        `message:ip:short:${ip}`,
        settings.messageShortLimit * 3,
        settings.messageShortWindowMs,
      );

    if (!permitted) {
      this.logger.warn(`Message rate limit exceeded for uid=${uid.slice(0, 8)}…`);
      throw new HttpException(
        'Too many messages. Please wait a moment.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
