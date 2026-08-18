import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';
import { CursorCodecService } from '../src/common/pagination/cursor-codec.service';

describe('CursorCodecService', () => {
  const config = {
    getOrThrow: vi.fn(() => 'a-secret-longer-than-thirty-two-characters'),
  } as unknown as ConfigService;
  const codec = new CursorCodecService(config);

  it('round-trips an opaque signed cursor', () => {
    const encoded = codec.encode({ createdAtMillis: 1_722_419_200_000, id: 'message-id' });
    expect(encoded).not.toContain('message-id');
    expect(codec.decode(encoded)).toEqual({
      createdAtMillis: 1_722_419_200_000,
      id: 'message-id',
    });
  });

  it('rejects a tampered cursor', () => {
    const encoded = codec.encode({ createdAtMillis: 123, id: 'message-id' });
    expect(() => codec.decode(`${encoded}tampered`)).toThrow(BadRequestException);
  });
});
