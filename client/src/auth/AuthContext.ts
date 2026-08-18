import { User } from 'firebase/auth';
import { createContext } from 'react';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: Error | null;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
