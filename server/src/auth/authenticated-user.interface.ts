export interface AuthenticatedUser {
  uid: string;
  firebase: Record<string, unknown>;
}
