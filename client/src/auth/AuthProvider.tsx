import { User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getFirebaseAuth } from './firebase';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let disposed = false;
    let unsubscribe: () => void = () => undefined;
    try {
      const auth = getFirebaseAuth();
      unsubscribe = onAuthStateChanged(
        auth,
        (nextUser) => {
          if (disposed) return;
          if (nextUser) {
            setUser(nextUser);
            setLoading(false);
            setError(null);
            return;
          }
          void signInAnonymously(auth).catch((cause: unknown) => {
            if (!disposed) {
              setError(
                cause instanceof Error ? cause : new Error('Anonymous authentication failed.'),
              );
              setLoading(false);
            }
          });
        },
        (cause) => {
          if (!disposed) {
            setError(cause);
            setLoading(false);
          }
        },
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error('Authentication setup failed.'));
      setLoading(false);
    }
    return () => {
      disposed = true;
      unsubscribe();
    };
  }, []);

  const getIdToken = useCallback(
    async (forceRefresh = false): Promise<string> => {
      const currentUser = user ?? getFirebaseAuth().currentUser;
      if (!currentUser) {
        throw new Error('Anonymous authentication is not ready.');
      }
      return currentUser.getIdToken(forceRefresh);
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, loading, error, getIdToken }),
    [user, loading, error, getIdToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
