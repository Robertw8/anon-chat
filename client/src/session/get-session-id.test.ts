import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSessionId } from './get-session-id';

describe('getSessionId', () => {
  let randomUuid: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    sessionStorage.clear();
    randomUuid = vi
      .spyOn(crypto, 'randomUUID')
      .mockReturnValue('5b31c138-1ca6-4a57-994f-8763fb337aa2');
  });

  it('persists one ID for the current tab session', () => {
    expect(getSessionId()).toBe('5b31c138-1ca6-4a57-994f-8763fb337aa2');
    expect(getSessionId()).toBe('5b31c138-1ca6-4a57-994f-8763fb337aa2');
    expect(randomUuid).toHaveBeenCalledTimes(1);
  });
});
