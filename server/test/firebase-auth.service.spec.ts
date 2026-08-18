import { UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FirebaseAdminService } from '../src/firebase/firebase-admin.service';
import { FirebaseAuthService } from '../src/auth/firebase-auth.service';

describe('FirebaseAuthService', () => {
  const verifyIdToken = vi.fn();
  const firebase = {
    auth: { verifyIdToken },
  } as unknown as FirebaseAdminService;
  const service = new FirebaseAuthService(firebase);

  beforeEach(() => verifyIdToken.mockReset());

  it('accepts an anonymous Firebase token without exposing the decoded token', async () => {
    verifyIdToken.mockResolvedValue({
      uid: 'anonymous-user',
      firebase: { sign_in_provider: 'anonymous' },
    });

    await expect(service.verifyToken('token')).resolves.toEqual({
      uid: 'anonymous-user',
      firebase: { signInProvider: 'anonymous' },
    });
    expect(verifyIdToken).toHaveBeenCalledWith('token', true);
  });

  it('rejects a non-anonymous identity', async () => {
    verifyIdToken.mockResolvedValue({
      uid: 'password-user',
      firebase: { sign_in_provider: 'password' },
    });
    await expect(service.verifyToken('token')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('normalizes Firebase verification failures', async () => {
    const failingFirebase = {
      auth: {
        verifyIdToken: async () => Promise.reject(new Error('sensitive Firebase error')),
      },
    } as unknown as FirebaseAdminService;
    const failingService = new FirebaseAuthService(failingFirebase);
    try {
      await failingService.verifyToken('bad-token');
      throw new Error('Expected authentication to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect((error as UnauthorizedException).message).toBe(
        'Invalid or expired authentication token.',
      );
    }
  });
});
