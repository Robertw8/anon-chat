import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAnonymousAuth } from '../../../auth/useAnonymousAuth';
import { ChatMessage, ConnectionStatus, RealtimeMessage } from '../types/chat.types';
import { upsertMessage } from '../utils/message-cache';

interface JoinAck {
  success: boolean;
  roomId?: string;
  sessionHash?: string;
  error?: string;
}

export function useChatSocket(
  roomId: string,
  sessionId: string,
  enabled: boolean,
): ConnectionStatus {
  const { getIdToken } = useAnonymousAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ConnectionStatus>(
    navigator.onLine ? 'connecting' : 'offline',
  );
  const ownSessionHash = useRef<string | null>(null);
  const hasConnected = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let socket: Socket | null = null;

    const connect = async () => {
      const token = await getIdToken();
      if (disposed) return;
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      socket = io(apiUrl, {
        auth: { token, sessionId },
        reconnection: true,
        reconnectionDelay: 500,
        reconnectionDelayMax: 5_000,
        transports: ['websocket', 'polling'],
      });

      socket.on('connect', () => {
        if (disposed || !socket) return;
        setStatus('connecting');
        socket.emit('chat:join', { roomId }, (ack: JoinAck) => {
          if (disposed) return;
          if (ack.success && ack.sessionHash) {
            ownSessionHash.current = ack.sessionHash;
            setStatus('connected');
            if (hasConnected.current) {
              void queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
            }
            hasConnected.current = true;
          }
        });
      });

      socket.on('message:created', (event: RealtimeMessage) => {
        if (event.roomId !== roomId) return;
        const message: ChatMessage = {
          id: event.id,
          roomId: event.roomId,
          text: event.text,
          createdAt: event.createdAt,
          clientMessageId: event.clientMessageId,
          isCurrentSession: event.senderSessionHash === ownSessionHash.current,
          deliveryStatus: 'sent',
        };
        upsertMessage(queryClient, roomId, message);
      });

      socket.on('disconnect', () => {
        setStatus(navigator.onLine ? 'reconnecting' : 'offline');
      });
      socket.io.on('reconnect_attempt', () => setStatus('reconnecting'));
      socket.on('connect_error', () => {
        setStatus(navigator.onLine ? 'reconnecting' : 'offline');
        void getIdToken(true).then((freshToken) => {
          if (socket) socket.auth = { token: freshToken, sessionId };
        });
      });
    };

    const handleOffline = () => setStatus('offline');
    const handleOnline = () => setStatus(socket?.connected ? 'connected' : 'reconnecting');
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    void connect().catch(() => setStatus('offline'));

    return () => {
      disposed = true;
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      socket?.emit('chat:leave', { roomId });
      socket?.disconnect();
    };
  }, [enabled, getIdToken, queryClient, roomId, sessionId]);

  return status;
}
