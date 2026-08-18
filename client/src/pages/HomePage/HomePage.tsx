import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Link2, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router';
import { createChatRoom } from '../../api/chat-rooms.api';
import { useApiClient } from '../../api/useApiClient';
import { useAnonymousAuth } from '../../auth/useAnonymousAuth';
import { AuthError, AuthLoading } from '../../shared/components/AuthState';
import { Brand } from '../../shared/components/Brand';

export function HomePage() {
  const navigate = useNavigate();
  const api = useApiClient();
  const { loading, error, user } = useAnonymousAuth();
  const createRoom = useMutation({
    mutationFn: () => createChatRoom(api),
    onSuccess: (room) => navigate(`/chat/${room.id}`),
  });

  if (loading) return <AuthLoading />;
  if (error || !user) {
    return (
      <AuthError message="We couldn't create your anonymous session. Check your connection and Firebase configuration, then try again." />
    );
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-canvas text-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_18%,rgba(157,192,167,0.28),transparent_28%),radial-gradient(circle_at_10%_90%,rgba(231,169,61,0.15),transparent_25%)]" />
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.025]" />

      <div className="relative mx-auto flex min-h-dvh max-w-7xl flex-col px-5 pb-8 pt-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between">
          <Brand />
          <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/55 px-3.5 py-2 text-xs font-semibold text-ink/60 backdrop-blur">
            <ShieldCheck size={15} className="text-sage-600" />
            No account needed
          </div>
        </header>

        <section className="grid flex-1 items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-10">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-sage-100 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-sage-700">
              <Sparkles size={13} />
              Say it simply
            </div>
            <h1 className="font-display text-[clamp(3.5rem,8vw,7.5rem)] font-bold leading-[0.88] tracking-[-0.075em] text-ink">
              A quiet place
              <span className="block text-sage-600">to talk.</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-ink/62 sm:text-xl">
              Start an anonymous room in one click. Share the link, talk in real time, and come back
              whenever you like.
            </p>

            <button
              type="button"
              onClick={() => createRoom.mutate()}
              disabled={createRoom.isPending}
              className="group mt-9 inline-flex min-h-14 items-center gap-3 rounded-2xl bg-ink px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(28,39,39,0.22)] transition hover:-translate-y-0.5 hover:bg-sage-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-4 disabled:cursor-wait disabled:opacity-70"
            >
              {createRoom.isPending ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <MessageIcon />
              )}
              {createRoom.isPending ? 'Creating your room…' : 'Create a chat'}
              {!createRoom.isPending && (
                <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
              )}
            </button>
            {createRoom.isError && (
              <p className="mt-4 text-sm font-medium text-red-700" role="alert">
                We couldn’t create a room. Please check your connection and try again.
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-ink/50">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
                No sign-up
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
                Realtime messages
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
                Persistent history
              </span>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-lg lg:block" aria-hidden="true">
            <div className="absolute -left-8 top-14 h-32 w-32 rounded-full border border-sage-300/60" />
            <div className="absolute -right-5 bottom-10 h-20 w-20 rounded-3xl bg-amber/20 rotate-12" />
            <div className="relative rotate-2 rounded-[2.25rem] border border-ink/10 bg-paper/90 p-5 shadow-lift backdrop-blur">
              <div className="mb-7 flex items-center justify-between border-b border-ink/8 pb-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-2xl bg-sage-100">
                    <Link2 size={18} className="text-sage-700" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">Weekend plans</div>
                    <div className="text-xs text-ink/45">3 people here</div>
                  </div>
                </div>
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
              </div>
              <MockBubble text="Should we escape the city this weekend?" time="10:42" />
              <MockBubble own text="Yes. Somewhere with trees and no notifications." time="10:43" />
              <MockBubble text="I know exactly the place 🌲" time="10:43" />
              <div className="mt-7 flex items-center rounded-2xl border border-ink/10 bg-white p-2 pl-4">
                <span className="flex-1 text-sm text-ink/35">Write a message…</span>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-white">
                  <ArrowRight size={17} />
                </span>
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-col gap-2 border-t border-ink/10 pt-5 text-xs text-ink/45 sm:flex-row sm:items-center sm:justify-between">
          <span>Anyone with the room link can view and send messages.</span>
          <span>Plain text. No profiles. No noise.</span>
        </footer>
      </div>
    </main>
  );
}

function MessageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3 4.5h14v9H9l-4.5 3v-3H3v-9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MockBubble({ text, time, own = false }: { text: string; time: string; own?: boolean }) {
  return (
    <div className={`mb-3 flex ${own ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 ${own ? 'rounded-br-md bg-sage-600 text-white' : 'rounded-bl-md bg-sage-50 text-ink'}`}
      >
        <p className="text-sm leading-5">{text}</p>
        <p className={`mt-1 text-[10px] ${own ? 'text-white/60' : 'text-ink/35'}`}>{time}</p>
      </div>
    </div>
  );
}
