import { Check, Link2 } from 'lucide-react';
import { useState } from 'react';
import { Brand } from '../../../shared/components/Brand';
import { ConnectionStatus as ConnectionState } from '../types/chat.types';
import { ConnectionStatus } from './ConnectionStatus';

export function ChatHeader({
  roomId,
  connectionStatus,
}: {
  roomId: string;
  connectionStatus: ConnectionState;
}) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2_000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header className="z-10 border-b border-ink/10 bg-paper/90 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Brand compact />
          <div className="h-8 w-px bg-ink/10" />
          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-bold text-ink sm:text-base">
              Anonymous Chat
            </h1>
            <p className="truncate font-mono text-[10px] tracking-wide text-ink/40 sm:text-xs">
              {roomId.slice(0, 8)}…{roomId.slice(-4)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="hidden sm:block">
            <ConnectionStatus status={connectionStatus} />
          </span>
          <button
            type="button"
            onClick={() => void copyLink()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink/10 bg-white px-3.5 text-sm font-bold text-ink shadow-sm transition hover:border-sage-300 hover:bg-sage-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
            aria-label={copied ? 'Chat link copied' : 'Copy chat link'}
          >
            {copied ? <Check size={17} className="text-sage-600" /> : <Link2 size={17} />}
            <span className="hidden xs:inline">{copied ? 'Copied' : 'Copy link'}</span>
            <span className="sr-only" aria-live="polite">
              {copied ? 'Chat link copied to clipboard' : ''}
            </span>
          </button>
        </div>
      </div>
      <div className="mx-auto mt-2 max-w-5xl sm:hidden">
        <ConnectionStatus status={connectionStatus} />
      </div>
    </header>
  );
}
