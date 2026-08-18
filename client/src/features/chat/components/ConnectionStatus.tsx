import { ConnectionStatus as Status } from '../types/chat.types';

const labels: Record<Status, string> = {
  connecting: 'Connecting',
  connected: 'Connected',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

export function ConnectionStatus({ status }: { status: Status }) {
  return (
    <div
      className="inline-flex items-center gap-2 text-xs font-semibold text-ink/55"
      aria-live="polite"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          status === 'connected'
            ? 'bg-emerald-500 ring-4 ring-emerald-100'
            : status === 'offline'
              ? 'bg-red-500 ring-4 ring-red-100'
              : 'animate-pulse bg-amber ring-4 ring-amber/15'
        }`}
      />
      {labels[status]}
    </div>
  );
}
