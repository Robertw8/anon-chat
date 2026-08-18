import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { DecodedIdToken } from 'firebase-admin/auth';
import { FirebaseAdminService } from '../firebase/firebase-admin.service';
import { AuthenticatedUser } from './authenticated-user.interface';

@Injectable()
export class FirebaseAuthService {
  private readonly logger = new Logger(FirebaseAuthService.name);

  constructor(private readonly firebase: FirebaseAdminService) {}

  async verifyToken(token: string): Promise<AuthenticatedUser> {
    let decoded: DecodedIdToken;
    try {
      decoded = await this.firebase.auth.verifyIdToken(token, true);
    } catch {
      this.logger.warn('Firebase token verification failed');
      throw new UnauthorizedException('Invalid or expired authentication token.');
    }

    if (decoded.firebase?.sign_in_provider !== 'anonymous') {
      this.logger.warn('Rejected a non-anonymous Firebase identity');
      throw new UnauthorizedException('Anonymous authentication is required.');
    }

    return {
      uid: decoded.uid,
      firebase: { signInProvider: decoded.firebase.sign_in_provider },
    };
  }
}
