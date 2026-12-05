import React from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_ASSETS } from '../data/assets';
import { MobileBottomNav, MobileTopHud } from '../components/OrbitalNav';
import { ResilientImage } from '../components/ResilientImage';

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const EducationalPollView: React.FC = () => {
  const {
    activeRoom,
    polls,
    activePollIndex,
    setActivePollIndex,
    voteOnPoll,
    pollCountdown,
    userProfile,
    navigate,
  } = useApp();

  const currentPoll = polls[activePollIndex] ?? polls[0];
  const totalVotes = currentPoll.options.reduce((sum, o) => sum + o.votes, 0);

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col justify-between pb-24 lg:pb-8">
      <div className="lg:hidden">
        <MobileTopHud
          backToTheater
          rightSlot={
            <span className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-surface-container-high border border-fib-gold/40">
              <span className="material-symbols-outlined text-[15px] text-fib-gold" aria-hidden="true">
                toll
              </span>
              <span className="font-mono text-mono-sm text-fib-gold tabular-nums">
                {userProfile.fibCoins.toLocaleString()}
              </span>
            </span>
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
            Educational Poll &amp; Chart Quiz
          </h1>
        </div>
        <span className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-full bg-surface-container-high border border-fib-gold/40">
          <span className="material-symbols-outlined text-[16px] text-fib-gold" aria-hidden="true">
            toll
          </span>
          <span className="font-mono text-mono-sm text-fib-gold tabular-nums">
            {userProfile.fibCoins.toLocaleString()} Fib Coins
          </span>
        </span>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-md lg:px-gutter-lg pt-gutter-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg">
        {/* Active Chart-Integrated Poll */}
        <section className="lg:col-span-7 rounded-lg bg-surface-container border border-secondary/50 p-gutter-md flex flex-col gap-gutter-md h-fit">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <ResilientImage
                src={STITCH_ASSETS.aiAria}
                alt="Aria-4 AI"
                className="w-10 h-10 rounded-full object-cover border border-secondary shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-secondary">
                  Aria-4 Chart Challenge ({activePollIndex + 1}/{polls.length})
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">{currentPoll.title}</h2>
              </div>
            </div>
            <span className="px-gutter-sm py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-mono text-mono-sm tabular-nums shrink-0">
              {formatCountdown(pollCountdown)}
            </span>
          </div>

          {/* Mini Candle Context */}
          <div className="rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-sm flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-body-md text-on-surface-variant">{currentPoll.context}</span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              +{currentPoll.rewardCoins} Fib Coins
            </span>
          </div>

          {/* Voting Options */}
          <div className="flex flex-col gap-gutter-sm">
            {currentPoll.options.map((opt) => {
              const pct = Math.round((opt.votes / Math.max(totalVotes, 1)) * 100);
              const selected = currentPoll.votedOptionId === opt.id;
              const isBull = opt.tone === 'bullish';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => voteOnPoll(currentPoll.id, opt.id)}
                  className={`w-full text-left rounded-md border p-gutter-sm flex flex-col gap-1 transition-colors cursor-pointer ${
                    selected
                      ? isBull
                        ? 'bg-primary/15 border-primary'
                        : 'bg-bearish/15 border-bearish'
                      : 'bg-surface-container-low border-outline-variant hover:border-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-label text-label-lg ${
                        selected ? (isBull ? 'text-primary' : 'text-tertiary') : 'text-on-surface'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        selected ? (isBull ? 'text-primary' : 'text-tertiary') : 'text-on-surface-variant'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full transition-all duration-surface-enter ${
                        isBull ? 'bg-primary' : 'bg-bearish'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-gutter-sm pt-1">
            <button
              type="button"
              onClick={() => setActivePollIndex((activePollIndex - 1 + polls.length) % polls.length)}
              className="px-gutter-md py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer"
            >
              Previous Quiz
            </button>
            <button
              type="button"
              onClick={() => setActivePollIndex((activePollIndex + 1) % polls.length)}
              className="px-gutter-md py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
            >
              Next Quiz
            </button>
          </div>

          <p className="font-label text-label-sm text-on-surface-variant">
            Demo preview: Fib Coins and promotional rewards shown are illustrative examples, not guaranteed payments.
          </p>
        </section>

        {/* Right Column: Stats & Leaderboard */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Accuracy, Streak & Achievements */}
          <section className="grid grid-cols-3 gap-gutter-sm">
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-col items-center gap-1">
              <span className="font-mono text-mono-lg text-primary tabular-nums">
                {userProfile.accuracyPct}%
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Accuracy</span>
            </div>
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-col items-center gap-1">
              <span className="font-mono text-mono-lg text-fib-gold tabular-nums">
                {userProfile.streakDays}d
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Streak</span>
            </div>
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-col items-center gap-1">
              <span className="font-mono text-mono-lg text-secondary tabular-nums">
                #{userProfile.rank}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Rank</span>
            </div>
          </section>

          {/* Community Leaderboard */}
          <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Session Leaderboard</h2>
              <span className="font-label text-label-sm text-primary">Top Analysts</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-outline-variant/50">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-fib-gold tabular-nums">1</span>
                <ResilientImage
                  src={STITCH_ASSETS.creatorElena}
                  alt="Elena Vance"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="font-body text-body-md text-on-surface">Elena Vance</span>
              </div>
              <span className="font-mono text-mono-sm text-primary tabular-nums">92% • 840 FC</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-outline-variant/50">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">2</span>
                <ResilientImage
                  src={STITCH_ASSETS.creatorMarcus}
                  alt="Marcus Chen"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="font-body text-body-md text-on-surface">Marcus Chen</span>
              </div>
              <span className="font-mono text-mono-sm text-primary tabular-nums">86% • 710 FC</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  {userProfile.rank}
                </span>
                <ResilientImage
                  src={userProfile.avatarUrl}
                  alt={userProfile.name}
                  className="w-7 h-7 rounded-full object-cover border border-primary/50"
                />
                <span className="font-body text-body-md text-on-surface">
                  {userProfile.name} (You)
                </span>
              </div>
              <span className="font-mono text-mono-sm text-fib-gold tabular-nums">
                {userProfile.accuracyPct}% • {userProfile.fibCoins} FC
              </span>
            </div>
          </section>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
};
