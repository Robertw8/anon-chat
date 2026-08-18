import { AlertCircle, ArrowLeft, LoaderCircle, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ApiError } from '../../api/api-client';
import { useAnonymousAuth } from '../../auth/useAnonymousAuth';
import { ChatHeader } from '../../features/chat/components/ChatHeader';
import { MessageInput } from '../../features/chat/components/MessageInput';
import { MessageList } from '../../features/chat/components/MessageList';
import { useChatMessages } from '../../features/chat/hooks/useChatMessages';
import { useChatRoom } from '../../features/chat/hooks/useChatRoom';
import { useChatSocket } from '../../features/chat/hooks/useChatSocket';
import { useSendMessage } from '../../features/chat/hooks/useSendMessage';
import { ChatMessage } from '../../features/chat/types/chat.types';
import { mergeMessages } from '../../features/chat/utils/merge-messages';
import { useSessionId } from '../../session/useSessionId';
import { AuthError, AuthLoading } from '../../shared/components/AuthState';

const ROOM_PATTERN = /^[A-Za-z0-9_-]{16,32}$/;

export function ChatPage() {
  const { roomId = '' } = useParams();
  const sessionId = useSessionId();
  const auth = useAnonymousAuth();
  const validRoomId = ROOM_PATTERN.test(roomId);
  const roomQuery = useChatRoom(validRoomId ? roomId : '');
  const roomReady = roomQuery.isSuccess;
  const messagesQuery = useChatMessages(roomId, sessionId, roomReady);
  const connectionStatus = useChatSocket(roomId, sessionId, roomReady);
  const sendMutation = useSendMessage(roomId, sessionId);

  if (auth.loading) return <AuthLoading />;
  if (auth.error || !auth.user) {
    return (
      <AuthError message="We couldn't establish your anonymous session. Please reload and try again." />
    );
  }
  if (!validRoomId) return <RoomNotFound />;
  if (roomQuery.isLoading) return <RoomLoading />;
  if (roomQuery.isError) {
    if (roomQuery.error instanceof ApiError && [404, 410].includes(roomQuery.error.status)) {
      return <RoomNotFound />;
    }
    return (
      <RoomError
        message="Unable to connect to the chat. The service may be temporarily unavailable."
        onRetry={() => void roomQuery.refetch()}
      />
    );
  }

  const data = messagesQuery.data;
  const messages = mergeMessages(...(data?.pages.map((page) => page.items) ?? []));

  const retryMessage = (message: ChatMessage) => {
    sendMutation.mutate({
      text: message.text,
      clientMessageId: message.clientMessageId,
    });
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-canvas text-ink">
      <ChatHeader roomId={roomId} connectionStatus={connectionStatus} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_20%,rgba(157,192,167,0.12),transparent_25%),radial-gradient(circle_at_90%_90%,rgba(231,169,61,0.08),transparent_22%)]" />
        {messagesQuery.isLoading ? (
          <div className="relative grid flex-1 place-items-center">
            <div className="text-center">
              <LoaderCircle className="mx-auto animate-spin text-sage-600" size={26} />
              <p className="mt-3 text-sm text-ink/50">Loading the conversation…</p>
            </div>
          </div>
        ) : messagesQuery.isError ? (
          <div className="relative grid flex-1 place-items-center px-6 text-center">
            <div>
              <AlertCircle className="mx-auto text-red-600" size={30} />
              <p className="mt-3 text-sm font-medium text-ink/65">
                We couldn’t load the message history.
              </p>
              <button
                type="button"
                onClick={() => void messagesQuery.refetch()}
                className="mt-4 rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white"
              >
                Try again
              </button>
            </div>
          </div>
        ) : (
          <MessageList
            messages={messages}
            hasMore={Boolean(messagesQuery.hasNextPage)}
            loadingOlder={messagesQuery.isFetchingNextPage}
            fetchOlder={messagesQuery.fetchNextPage}
            onRetry={retryMessage}
          />
        )}
      </div>
      <div className="border-t border-amber/20 bg-amber/10 px-4 py-1.5 text-center text-[10px] font-medium text-ink/48">
        Anyone with this link can view and send messages.
      </div>
      <MessageInput
        sending={sendMutation.isPending}
        onSend={async (text) => {
          await sendMutation.mutateAsync({ text, clientMessageId: crypto.randomUUID() });
        }}
      />
    </main>
  );
}

function RoomLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas">
      <div className="text-center">
        <LoaderCircle className="mx-auto animate-spin text-sage-600" size={28} />
        <p className="mt-3 text-sm font-medium text-ink/55">Opening chat room…</p>
      </div>
    </div>
  );
}

function RoomNotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="max-w-md rounded-[2rem] border border-ink/10 bg-paper p-8 text-center shadow-lift sm:p-10">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-amber/15 text-amber-700">
          <ShieldAlert size={29} />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
          Chat room not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink/55">
          This link may be incomplete, expired, or the room may no longer be available. We won’t
          create a new room from an invalid link.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft size={16} />
          Return home
        </Link>
      </div>
    </div>
  );
}

function RoomError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="max-w-md text-center">
        <AlertCircle className="mx-auto text-red-600" size={32} />
        <h1 className="mt-4 font-display text-2xl font-bold">Connection problem</h1>
        <p className="mt-2 text-sm leading-6 text-ink/55">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
