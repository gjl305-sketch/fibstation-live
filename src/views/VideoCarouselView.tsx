import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { MobileBottomNav, MobileTopHud } from '../components/OrbitalNav';
import { ResilientImage } from '../components/ResilientImage';

type MediaCategory = 'All' | 'Forecasts' | 'AI Analysis' | 'Education';
const MEDIA_TABS: MediaCategory[] = ['All', 'Forecasts', 'AI Analysis', 'Education'];

export const VideoCarouselView: React.FC = () => {
  const { activeRoom, mediaClips, toggleClipLike, setActiveReplayClip, navigate } = useApp();
  const [category, setCategory] = useState<MediaCategory>('All');
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(() => {
    if (category === 'All') return mediaClips;
    return mediaClips.filter((c) => c.category === category);
  }, [mediaClips, category]);

  const featured = filtered[0] ?? mediaClips[0];
  const secondaryClips = filtered.slice(1);

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col justify-between pb-24 lg:pb-8">
      <div className="lg:hidden">
        <MobileTopHud backToTheater />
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
            {activeRoom.symbol} Media Stage &amp; Replays
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {expanded ? 'close_fullscreen' : 'open_in_full'}
          </span>
          <span>{expanded ? 'Standard Grid' : 'Expand Cinema'}</span>
        </button>
      </header>

      <main
        className={`flex-1 flex flex-col gap-gutter-md px-gutter-md lg:px-gutter-lg pt-gutter-md mx-auto w-full ${
          expanded ? 'max-w-7xl' : 'max-w-5xl'
        }`}
      >
        {/* Mobile Title Row */}
        <div className="flex lg:hidden items-center justify-between">
          <h1 className="font-headline text-headline-lg-mobile text-on-surface">
            {activeRoom.symbol} Media Stage
          </h1>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {expanded ? 'close_fullscreen' : 'open_in_full'}
            </span>
            <span>{expanded ? 'Compact' : 'Expand'}</span>
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          {MEDIA_TABS.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`px-gutter-md py-1 rounded-full font-label text-label-sm shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className={`grid grid-cols-1 ${expanded ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} gap-gutter-md`}>
          {/* Featured Swipeable Video Card */}
          {featured && (
            <article className="lg:col-span-7 rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col">
              <div className={`relative w-full ${expanded ? 'h-72' : 'h-48 lg:h-64'}`}>
                <ResilientImage
                  src={featured.thumbnailUrl}
                  alt={`${featured.title} thumbnail`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-dim/90 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                  {featured.badgeLabel}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-surface-dim/80 text-on-surface font-mono text-mono-sm tabular-nums">
                  {featured.duration}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveReplayClip(featured)}
                  aria-label="Play featured video"
                  className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    play_arrow
                  </span>
                </button>
              </div>
              <div className="p-gutter-md flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface">{featured.title}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{featured.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-gutter-xs">
                    <ResilientImage
                      src={featured.authorAvatar}
                      alt={featured.author}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <span className="font-label text-label-sm text-on-surface">
                      {featured.author} • {featured.timeAgo}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                    <span className="font-mono text-mono-sm tabular-nums">{featured.views}</span>
                    <button
                      type="button"
                      onClick={() => toggleClipLike(featured.id)}
                      aria-label="Like video"
                      className="inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          featured.liked ? 'text-bearish' : 'text-bullish'
                        }`}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">{featured.likes}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Stacked Ticker Clips */}
          <section aria-label={`More ${activeRoom.symbol} Clips`} className="lg:col-span-5 flex flex-col gap-gutter-sm">
            {secondaryClips.map((clip) => {
              const badgeColor =
                clip.badgeTone === 'primary'
                  ? 'text-primary'
                  : clip.badgeTone === 'gold'
                    ? 'text-fib-gold'
                    : 'text-secondary';
              return (
                <article
                  key={clip.id}
                  onClick={() => setActiveReplayClip(clip)}
                  className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-sm flex items-center gap-gutter-sm hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <div className="relative w-28 h-20 rounded-md overflow-hidden shrink-0">
                    <ResilientImage
                      src={clip.thumbnailUrl}
                      alt={`${clip.title} thumbnail`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-surface-dim/85 text-on-surface font-mono text-mono-sm tabular-nums">
                      {clip.duration}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <span className={`font-label text-label-sm ${badgeColor}`}>{clip.badgeLabel}</span>
                    <h3 className="font-title text-title-md text-on-surface truncate">{clip.title}</h3>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {clip.author} • {clip.timeAgo}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
};
