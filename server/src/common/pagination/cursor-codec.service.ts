import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface MessageCursor {
  createdAtMillis: number;
  id: string;
}

@Injectable()
export class CursorCodecService {
  private readonly secret: string;

  constructor(config: ConfigService) {
    this.secret = config.getOrThrow<string>('cursorSigningSecret');
  }

  encode(cursor: MessageCursor): string {
    const payload = Buffer.from(JSON.stringify(cursor)).toString('base64url');
    const signature = this.sign(payload);
    return `${payload}.${signature}`;
  }

  decode(value: string): MessageCursor {
    const [payload, signature, extra] = value.split('.');
    if (!payload || !signature || extra || !this.matches(payload, signature)) {
      throw new BadRequestException('Invalid pagination cursor.');
    }

    try {
      const parsed = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8'),
      ) as Partial<MessageCursor>;
      const createdAtMillis = parsed.createdAtMillis;
      const id = parsed.id;
      if (
        !Number.isSafeInteger(createdAtMillis) ||
        typeof createdAtMillis !== 'number' ||
        typeof id !== 'string' ||
        id.length === 0 ||
        id.length > 256
      ) {
        throw new Error('Malformed cursor');
      }
      return { createdAtMillis, id };
    } catch {
      throw new BadRequestException('Invalid pagination cursor.');
    }
  }

  private sign(payload: string): string {
    return createHmac('sha256', this.secret).update(payload).digest('base64url');
  }

  private matches(payload: string, signature: string): boolean {
    const expected = Buffer.from(this.sign(payload));
    const actual = Buffer.from(signature);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
}
