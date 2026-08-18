import { useState } from 'react';
import { getSessionId } from './get-session-id';

export function useSessionId(): string {
  const [sessionId] = useState(getSessionId);
  return sessionId;
}
