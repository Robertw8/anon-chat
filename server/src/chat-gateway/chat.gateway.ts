import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { isUUID } from 'class-validator';
import { Server, Socket } from 'socket.io';
import { FirebaseAuthService } from '../auth/firebase-auth.service';
import { AuthenticatedUser } from '../auth/authenticated-user.interface';
import { ChatRoomsService } from '../chat-rooms/chat-rooms.service';
import { ChatEventsService } from './chat-events.service';
import { JoinRoomDto } from './dto/join-room.dto';
import { LeaveRoomDto } from './dto/leave-room.dto';

interface SocketData {
  user: AuthenticatedUser;
  sessionId: string;
}

interface EventAck {
  success: boolean;
  roomId?: string;
  sessionHash?: string;
  error?: string;
}

type Ack = (response: EventAck) => void;
type ChatSocket = Socket<
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  SocketData
>;

@WebSocketGateway({
  cors: {
    origin: process.env.SOCKET_CORS_ORIGIN ?? process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly auth: FirebaseAuthService,
    private readonly chatRooms: ChatRoomsService,
    private readonly events: ChatEventsService,
  ) {}

  afterInit(server: Server): void {
    this.events.attachServer(server);
    server.use((socket, next) => {
      void this.authenticateSocket(socket as ChatSocket)
        .then(() => next())
        .catch(() => {
          this.logger.warn(`Rejected unauthenticated socket ${socket.id}`);
          next(new Error('Authentication failed'));
        });
    });
  }

  handleConnection(client: ChatSocket): void {
    this.logger.log(`Socket connected ${client.id}`);
  }

  handleDisconnect(client: ChatSocket): void {
    this.logger.log(`Socket disconnected ${client.id}`);
  }

  @SubscribeMessage('chat:join')
  async joinRoom(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() payload: JoinRoomDto,
    ack?: Ack,
  ): Promise<EventAck> {
    try {
      if (!this.validRoomId(payload?.roomId)) {
        throw new Error('Invalid room identifier');
      }
      await this.chatRooms.getActiveDocument(payload.roomId);
      await client.join(this.events.roomChannel(payload.roomId));
      this.logger.log(`Socket ${client.id} joined room ${payload.roomId}`);
      const response = {
        success: true,
        roomId: payload.roomId,
        sessionHash: this.events.hashSession(client.data.sessionId),
      };
      ack?.(response);
      return response;
    } catch {
      const response = { success: false, error: 'Unable to join this chat room.' };
      ack?.(response);
      return response;
    }
  }

  @SubscribeMessage('chat:leave')
  async leaveRoom(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() payload: LeaveRoomDto,
    ack?: Ack,
  ): Promise<EventAck> {
    if (this.validRoomId(payload?.roomId)) {
      await client.leave(this.events.roomChannel(payload.roomId));
      this.logger.log(`Socket ${client.id} left room ${payload.roomId}`);
    }
    const response = { success: true, roomId: payload?.roomId };
    ack?.(response);
    return response;
  }

  private async authenticateSocket(socket: ChatSocket): Promise<void> {
    const handshakeAuth = socket.handshake.auth as Record<string, unknown>;
    const token = handshakeAuth.token;
    const sessionId = handshakeAuth.sessionId;
    if (typeof token !== 'string' || typeof sessionId !== 'string' || !isUUID(sessionId)) {
      throw new Error('Missing socket credentials');
    }
    socket.data.user = await this.auth.verifyToken(token);
    socket.data.sessionId = sessionId;
  }

  private validRoomId(value: unknown): value is string {
    return typeof value === 'string' && /^[A-Za-z0-9_-]{16,32}$/.test(value);
  }
}
