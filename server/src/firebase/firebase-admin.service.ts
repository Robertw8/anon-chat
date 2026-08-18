import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { App, cert, deleteApp, getApps, initializeApp } from 'firebase-admin/app';
import { Auth, getAuth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';

@Injectable()
export class FirebaseAdminService implements OnModuleDestroy {
  readonly app: App;
  readonly auth: Auth;
  readonly firestore: Firestore;

  constructor(config: ConfigService) {
    const projectId = config.getOrThrow<string>('firebase.projectId');
    const clientEmail = config.get<string>('firebase.clientEmail');
    const privateKey = config.get<string>('firebase.privateKey');
    const credential =
      clientEmail && privateKey ? cert({ projectId, clientEmail, privateKey }) : undefined;

    this.app =
      getApps()[0] ??
      initializeApp({
        projectId,
        ...(credential ? { credential } : {}),
      });
    this.auth = getAuth(this.app);
    this.firestore = getFirestore(this.app);
    this.firestore.settings({ ignoreUndefinedProperties: true });
  }

  async onModuleDestroy(): Promise<void> {
    if (getApps().includes(this.app)) {
      await deleteApp(this.app);
    }
  }
}
