import { ArrowDown, LoaderCircle, MessagesSquare } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChatMessage } from '../types/chat.types';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  messages: ChatMessage[];
  hasMore: boolean;
  loadingOlder: boolean;
  fetchOlder: () => Promise<unknown>;
  onRetry: (message: ChatMessage) => void;
}

export function MessageList({
  messages,
  hasMore,
  loadingOlder,
  fetchOlder,
  onRetry,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const previousCount = useRef(0);
  const loadingRef = useRef(false);
  const nearBottom = useRef(true);
  const [showNewMessages, setShowNewMessages] = useState(false);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const container = containerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior });
    setShowNewMessages(false);
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || initialized.current || messages.length === 0) return;
    container.scrollTop = container.scrollHeight;
    initialized.current = true;
    previousCount.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    if (!initialized.current) return;
    if (messages.length > previousCount.current) {
      if (nearBottom.current) {
        requestAnimationFrame(() => scrollToBottom('smooth'));
      } else {
        setShowNewMessages(true);
      }
    }
    previousCount.current = messages.length;
  }, [messages.length]);

  const loadOlder = async () => {
    const container = containerRef.current;
    if (!container || !hasMore || loadingRef.current) return;
    loadingRef.current = true;
    const previousHeight = container.scrollHeight;
    const previousTop = container.scrollTop;
    try {
      await fetchOlder();
      requestAnimationFrame(() => {
        container.scrollTop = previousTop + (container.scrollHeight - previousHeight);
      });
    } finally {
      loadingRef.current = false;
    }
  };

  const onScroll = () => {
    const container = containerRef.current;
    if (!container) return;
    nearBottom.current =
      container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    if (nearBottom.current) setShowNewMessages(false);
    if (container.scrollTop < 48 && hasMore && !loadingOlder) {
      void loadOlder();
    }
  };

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="chat-scroll h-full overflow-y-auto overscroll-contain px-4 py-6 sm:px-7"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end">
          {hasMore && (
            <div className="mb-5 flex justify-center">
              <button
                type="button"
                onClick={() => void loadOlder()}
                disabled={loadingOlder}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-bold text-ink/60 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 disabled:opacity-60"
              >
                {loadingOlder && <LoaderCircle size={14} className="animate-spin" />}
                {loadingOlder ? 'Loading earlier messages…' : 'Load earlier messages'}
              </button>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="m-auto max-w-sm py-16 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sage-100 text-sage-700">
                <MessagesSquare size={28} />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-ink">A fresh conversation</h2>
              <p className="mt-2 text-sm leading-6 text-ink/50">
                There are no messages yet. Say hello, or share the link with someone you trust.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message, index) => {
                const previous = messages[index - 1];
                const showDate =
                  !previous ||
                  new Date(previous.createdAt).toDateString() !==
                    new Date(message.createdAt).toDateString();
                return (
                  <div key={message.clientMessageId || message.id}>
                    {showDate && <DateSeparator date={message.createdAt} />}
                    <MessageBubble message={message} onRetry={onRetry} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showNewMessages && (
        <button
          type="button"
          onClick={() => scrollToBottom()}
          className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
        >
          <ArrowDown size={14} />
          New messages
        </button>
      )}
    </div>
  );
}

function DateSeparator({ date }: { date: string }) {
  const parsed = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  let label: string;
  if (parsed.toDateString() === today.toDateString()) label = 'Today';
  else if (parsed.toDateString() === yesterday.toDateString()) label = 'Yesterday';
  else
    label = new Intl.DateTimeFormat(undefined, {
      month: 'long',
      day: 'numeric',
      year: parsed.getFullYear() === today.getFullYear() ? undefined : 'numeric',
    }).format(parsed);

  return (
    <div className="my-6 flex items-center gap-3" aria-label={label}>
      <span className="h-px flex-1 bg-ink/8" />
      <time
        dateTime={parsed.toISOString()}
        className="text-[10px] font-bold uppercase tracking-[0.15em] text-ink/35"
      >
        {label}
      </time>
      <span className="h-px flex-1 bg-ink/8" />
    </div>
  );
}
