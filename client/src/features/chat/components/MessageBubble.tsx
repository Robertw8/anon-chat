import { AlertCircle, RotateCcw } from 'lucide-react';
import { ChatMessage } from '../types/chat.types';

export function MessageBubble({
  message,
  onRetry,
}: {
  message: ChatMessage;
  onRetry: (message: ChatMessage) => void;
}) {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(message.createdAt));

  return (
    <article
      className={`flex ${message.isCurrentSession ? 'justify-end' : 'justify-start'}`}
      aria-label={message.isCurrentSession ? 'Your message' : 'Message from another participant'}
    >
      <div
        className={`max-w-[86%] sm:max-w-[72%] ${message.isCurrentSession ? 'items-end' : 'items-start'} flex flex-col`}
      >
        {message.isCurrentSession && (
          <span className="mb-1 mr-1 text-[10px] font-bold uppercase tracking-[0.12em] text-sage-700">
            You
          </span>
        )}
        <div
          className={`rounded-2xl px-4 py-3 shadow-bubble ${
            message.isCurrentSession
              ? 'rounded-br-md bg-sage-600 text-white'
              : 'rounded-bl-md border border-ink/[0.06] bg-white text-ink'
          } ${message.deliveryStatus === 'sending' ? 'opacity-65' : ''}`}
        >
          <p className="whitespace-pre-wrap break-words text-[15px] leading-6">{message.text}</p>
          <div
            className={`mt-1.5 flex items-center justify-end gap-1.5 text-[10px] ${
              message.isCurrentSession ? 'text-white/60' : 'text-ink/38'
            }`}
          >
            <time dateTime={message.createdAt}>{time}</time>
            {message.deliveryStatus === 'sending' && <span>· Sending</span>}
            {message.deliveryStatus === 'failed' && (
              <span className="inline-flex items-center gap-1 text-red-200">
                <AlertCircle size={11} /> Failed
              </span>
            )}
          </div>
        </div>
        {message.deliveryStatus === 'failed' && (
          <button
            type="button"
            onClick={() => onRetry(message)}
            className="mt-1.5 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <RotateCcw size={12} />
            Retry
          </button>
        )}
      </div>
    </article>
  );
}
