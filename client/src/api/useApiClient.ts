import { useMemo } from 'react';
import { useAnonymousAuth } from '../auth/useAnonymousAuth';
import { ApiClient } from './api-client';

export function useApiClient(): ApiClient {
  const { getIdToken } = useAnonymousAuth();
  return useMemo(() => new ApiClient(getIdToken), [getIdToken]);
}
