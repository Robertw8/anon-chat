import { useContext } from 'react';
import { AuthContext, AuthContextValue } from './AuthContext';

export function useAnonymousAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAnonymousAuth must be used inside AuthProvider.');
  }
  return context;
}
