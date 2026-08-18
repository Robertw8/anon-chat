import { AlertCircle, LoaderCircle } from 'lucide-react';

export function AuthLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="text-center">
        <LoaderCircle className="mx-auto mb-4 animate-spin text-sage-600" size={28} />
        <p className="text-sm font-medium text-ink/65">Opening a secure anonymous session…</p>
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <div className="max-w-md rounded-3xl border border-red-200 bg-paper p-8 text-center shadow-lift">
        <AlertCircle className="mx-auto mb-4 text-red-600" size={32} />
        <h1 className="font-display text-2xl font-bold text-ink">Unable to start Hush</h1>
        <p className="mt-2 text-sm leading-6 text-ink/65">{message}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
