import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_ASSETS } from '../data/assets';
import { MobileBottomNav, MobileTopHud } from '../components/OrbitalNav';
import { ResilientImage } from '../components/ResilientImage';

export const LiveBroadcastView: React.FC = () => {
  const { activeRoom, mediaClips, setActiveReplayClip, navigate, pushToast } = useApp();
  const [subscribed, setSubscribed] = useState(false);
  const [reminded, setReminded] = useState(false);
  const [focusedSpeaker, setFocusedSpeaker] = useState<'Host' | 'Guest' | 'AI'>('Host');

  const speakerQuotes: Record<'Host' | 'Guest' | 'AI', string> = {
    Host: `Elena Vance (Host): "${activeRoom.symbol} reclaimed the 0.786 pivot at $${activeRoom.pivotPrice.toFixed(2)}—watching power-hour continuation."`,
    Guest: `Marcus Chen (Guest): "Call flow above $${(activeRoom.price + 2).toFixed(0)}C is accelerating; dealer gamma turns supportive here."`,
    AI: `Aria-4 (AI Co-host): "Volume delta is +2.4x session average with invalidation anchored below $${activeRoom.supportPrice.toFixed(2)}."`,
  };

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col justify-between pb-24 lg:pb-8">
      <div className="lg:hidden">
        <MobileTopHud
          backToTheater
          rightSlot={
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                sensors
              </span>
              <span>Go Live</span>
            </button>
          }
        />
      </div>

      {/* Desktop Header */}
      <header className="hidden lg:flex sticky top-0 z-30 px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('theater')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">{activeRoom.symbol} Theater</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">
            Live Broadcasts • {activeRoom.symbol} Feed
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-lg hover:opacity-90 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            sensors
          </span>
          <span>Open Creator Studio</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-md lg:px-gutter-lg pt-gutter-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg">
        {/* Active Broadcast Viewer */}
        <section className="lg:col-span-7 rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden flex flex-col h-fit">
          <div className="relative h-56 lg:h-72 w-full">
            <ResilientImage
              src={STITCH_ASSETS.videoThumbLive}
              alt={`Live screen share of ${activeRoom.symbol} chart broadcast`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-dim/90 via-transparent to-surface-dim/40" />

            {/* Top Badges */}
            <div className="absolute top-3 left-3 flex items-center gap-1">
              <span className="px-2 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                LIVE
              </span>
              <span className="px-2 py-0.5 rounded-full bg-surface-dim/80 text-on-surface font-mono text-mono-sm tabular-nums">
                1,840 watching
              </span>
            </div>

            {/* Creator Camera + Guest Speaker + AI Co-host PIPs */}
            <div className="absolute bottom-3 right-3 flex items-center gap-gutter-xs">
              {(
                [
                  { id: 'Host', img: STITCH_ASSETS.creatorElena, border: 'border-primary', badge: 'bg-surface-dim/80 text-on-surface' },
                  { id: 'Guest', img: STITCH_ASSETS.creatorMarcus, border: 'border-outline-variant', badge: 'bg-surface-dim/80 text-on-surface' },
                  { id: 'AI', img: STITCH_ASSETS.aiAria, border: 'border-secondary', badge: 'bg-secondary-container/90 text-on-secondary-container' },
                ] as const
              ).map((pip) => (
                <button
                  key={pip.id}
                  type="button"
                  onClick={() => setFocusedSpeaker(pip.id)}
                  className={`relative w-12 h-14 rounded-md overflow-hidden border transition-transform cursor-pointer ${pip.border} ${
                    focusedSpeaker === pip.id ? 'scale-105 ring-2 ring-primary' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <ResilientImage src={pip.img} alt={pip.id} className="w-full h-full object-cover" />
                  <span className={`absolute bottom-0 inset-x-0 text-center font-label text-label-sm ${pip.badge}`}>
                    {pip.id}
                  </span>
                </button>
              ))}
            </div>

            {/* Screen Share Tag */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-surface-container/85 backdrop-blur-md border border-outline-variant">
              <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
                present_to_all
              </span>
              <span className="font-label text-label-sm text-on-surface">Chart Share</span>
            </div>
          </div>

          <div className="p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  {activeRoom.symbol} Power Hour: 0.786 Breakout Desk
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Elena Vance • Guest: Marcus Chen • AI: Aria-4
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubscribed((s) => !s);
                  pushToast(subscribed ? 'Unsubscribed from Elena Vance' : 'Subscribed to Elena Vance', 'primary');
                }}
                className={`px-gutter-md py-1 rounded-full font-label text-label-sm shrink-0 cursor-pointer ${
                  subscribed
                    ? 'bg-surface-container-high border border-primary text-primary'
                    : 'bg-primary text-on-primary'
                }`}
              >
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>
            <div className="rounded-md bg-surface-container border border-outline-variant p-gutter-sm">
              <p className="font-body text-body-md text-on-surface">{speakerQuotes[focusedSpeaker]}</p>
            </div>
          </div>
        </section>

        {/* Scheduled Broadcasts & Replays */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Schedule &amp; Replays</h2>
            <span className="font-label text-label-sm text-primary">{activeRoom.symbol} Feed</span>
          </div>

          <article className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-secondary">UPCOMING • 16:00 EST</span>
              <h3 className="font-title text-title-md text-on-surface">Closing Bell Fib Review</h3>
              <span className="font-body text-body-md text-on-surface-variant">
                Hosted by Aria-4 AI + Community
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setReminded((r) => !r);
                pushToast(reminded ? 'Reminder cleared' : 'Reminder set for 16:00 EST Closing Bell', 'secondary');
              }}
              className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-sm shrink-0 cursor-pointer ${
                reminded
                  ? 'bg-secondary-container border-secondary text-on-secondary-container'
                  : 'bg-surface-container-high border-outline-variant text-on-surface'
              }`}
            >
              {reminded ? 'Reminder Set' : 'Remind Me'}
            </button>
          </article>

          <article className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">REPLAY • 42:15</span>
              <h3 className="font-title text-title-md text-on-surface">Morning Gap Analysis</h3>
              <span className="font-body text-body-md text-on-surface-variant">
                Marcus Chen • 3.1K views
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveReplayClip(mediaClips[1] ?? mediaClips[0])}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-primary font-label text-label-sm shrink-0 hover:bg-surface-bright cursor-pointer"
            >
              Watch Replay
            </button>
          </article>
        </section>
      </main>

      <MobileBottomNav />
    </div>
  );
};
