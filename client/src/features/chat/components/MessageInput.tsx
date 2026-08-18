import { LoaderCircle, SendHorizontal } from 'lucide-react';
import { FormEvent, KeyboardEvent, useRef, useState } from 'react';

const MAX_LENGTH = 2000;

export function MessageInput({
  onSend,
  sending,
}: {
  onSend: (text: string) => Promise<void>;
  sending: boolean;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const trimmed = text.trim();

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!trimmed || trimmed.length > MAX_LENGTH || sending) return;
    try {
      setError(null);
      await onSend(trimmed);
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    } catch {
      setError('Your message could not be sent. You can retry it above.');
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="border-t border-ink/10 bg-paper/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:px-6 sm:pt-4"
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-2xl border border-ink/10 bg-white p-2 shadow-[0_6px_24px_rgba(36,49,46,0.07)] transition focus-within:border-sage-500 focus-within:ring-4 focus-within:ring-sage-100">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              event.target.style.height = 'auto';
              event.target.style.height = `${Math.min(event.target.scrollHeight, 144)}px`;
            }}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={MAX_LENGTH}
            placeholder="Write a message…"
            aria-label="Message"
            className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] leading-6 text-ink outline-none placeholder:text-ink/30"
          />
          <button
            type="submit"
            disabled={!trimmed || sending}
            aria-label="Send message"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-white transition hover:bg-sage-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink/15"
          >
            {sending ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <SendHorizontal size={18} />
            )}
          </button>
        </div>
        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-3 px-1">
          <p className="text-[11px] text-red-700" role="alert">
            {error}
          </p>
          <span
            className={`ml-auto text-[10px] tabular-nums ${
              text.length > 1800 ? 'font-bold text-amber-700' : 'text-ink/30'
            }`}
          >
            {text.length}/{MAX_LENGTH}
          </span>
        </div>
      </div>
    </form>
  );
}
