import { describe, expect, it } from 'vitest';
import { RateLimitService } from '../src/common/rate-limit/rate-limit.service';

describe('RateLimitService', () => {
  it('rejects excess requests inside the window and recovers after it', () => {
    const limiter = new RateLimitService();
    expect(limiter.consume('user', 2, 1_000, 1_000)).toBe(true);
    expect(limiter.consume('user', 2, 1_000, 1_100)).toBe(true);
    expect(limiter.consume('user', 2, 1_000, 1_200)).toBe(false);
    expect(limiter.consume('user', 2, 1_000, 2_101)).toBe(true);
  });
});
