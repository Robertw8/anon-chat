import { MessageCircleMore } from 'lucide-react';
import { Link } from 'react-router';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-4"
      aria-label="Hush home"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-paper transition-transform group-hover:-rotate-3">
        <MessageCircleMore size={19} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-xl font-bold tracking-[-0.04em] text-ink">hush</span>
      )}
    </Link>
  );
}
