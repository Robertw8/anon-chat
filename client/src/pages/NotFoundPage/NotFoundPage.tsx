import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Brand } from '../../shared/components/Brand';

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-6 text-center">
      <div>
        <Brand />
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-sage-700">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink">
          Nothing whispered here.
        </h1>
        <p className="mt-3 text-ink/50">The page you’re looking for doesn’t exist.</p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          Back home
        </Link>
      </div>
    </main>
  );
}
