import React from 'react';
import { useApp } from '../context/AppContext';
import { type AppRoute } from '../types';
import { ResilientImage } from './ResilientImage';

export const MobileBottomNav: React.FC = () => {
  const { route, navigate } = useApp();

  const items: Array<{ id: AppRoute; icon: string; label: string }> = [
    { id: 'theater', icon: 'candlestick_chart', label: 'Chart' },
    { id: 'chat', icon: 'forum', label: 'Chat' },
    { id: 'media', icon: 'video_library', label: 'Media' },
    { id: 'broadcast', icon: 'sensors', label: 'Live' },
    { id: 'poll', icon: 'quiz', label: 'Quiz' },
  ];

  return (
    <nav
      aria-label="Level Four Navigation"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-40 rounded-full bg-surface-container-high/90 backdrop-blur-xl border border-outline-variant px-gutter-sm py-gutter-xs grid grid-cols-5 gap-1 lg:hidden"
    >
      {items.map((item) => {
        const active = route === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-1 rounded-full transition-colors duration-state-change cursor-pointer ${
              active
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {item.icon}
            </span>
            <span className="font-label text-label-sm leading-tight">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

interface MobileTopHudProps {
  rightSlot?: React.ReactNode;
  backToTheater?: boolean;
}

export const MobileTopHud: React.FC<MobileTopHudProps> = ({ rightSlot, backToTheater = false }) => {
  const { activeRoom, navigate, setBubbleUniverseOpen, userProfile } = useApp();
  const isPositive = activeRoom.changePct >= 0;

  return (
    <header className="sticky top-0 z-30 px-gutter-md pt-gutter-md pb-gutter-sm bg-surface/85 backdrop-blur-xl border-b border-outline-variant/50 flex items-center justify-between gap-gutter-sm">
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => (backToTheater ? navigate('theater') : setBubbleUniverseOpen(true))}
          aria-label={backToTheater ? 'Back to Living Chart' : 'Open Bubble Universe'}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            bubble_chart
          </span>
        </button>
        <div className="flex flex-col">
          <div className="flex items-center gap-gutter-xs">
            <span className="font-title text-title-md text-on-surface">{activeRoom.symbol}</span>
            <span className="px-gutter-xs py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
              LVL {activeRoom.level}
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              ${activeRoom.price.toFixed(2)}
            </span>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                isPositive ? 'text-bullish' : 'text-bearish'
              }`}
            >
              {isPositive ? '+' : ''}
              {activeRoom.changePct.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {rightSlot ?? (
        <div className="flex items-center gap-gutter-xs">
          <span className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant">
            <span className="w-2 h-2 rounded-full bg-live-red" />
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {(activeRoom.viewers / 1000).toFixed(1)}K
            </span>
          </span>
          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Open User Profile"
            className="w-9 h-9 rounded-full overflow-hidden border border-primary/60 cursor-pointer"
          >
            <ResilientImage
              src={userProfile.avatarUrl}
              alt={userProfile.name}
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      )}
    </header>
  );
};

export const BubbleUniverseModal: React.FC = () => {
  const { bubbleUniverseOpen, setBubbleUniverseOpen, rooms, activeSymbol, selectRoom, navigate } = useApp();

  if (!bubbleUniverseOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-surface-dim/85 backdrop-blur-xl flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-label="Bubble Universe Market Rooms"
      onClick={() => setBubbleUniverseOpen(false)}
    >
      <div
        className="w-full max-w-3xl rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">
              bubble_chart
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Bubble Universe</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Select any live market orb to warp directly into its Level 4 Living Chart Theater.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBubbleUniverseOpen(false)}
            aria-label="Close Bubble Universe"
            className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md py-gutter-sm">
          {rooms.map((room) => {
            const positive = room.changePct >= 0;
            const selected = room.symbol === activeSymbol;
            return (
              <button
                key={room.symbol}
                type="button"
                onClick={() => selectRoom(room.symbol, true)}
                className={`group rounded-xl p-gutter-md border transition-all duration-state-change text-left flex flex-col gap-2 cursor-pointer ${
                  selected
                    ? 'bg-primary/15 border-primary'
                    : positive
                      ? 'bg-surface-container-low border-outline-variant hover:border-bullish/60 hover:bg-surface-container-high'
                      : 'bg-surface-container-low border-outline-variant hover:border-bearish/60 hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-headline text-headline-md text-on-surface">{room.symbol}</span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      positive ? 'text-bullish' : 'text-bearish'
                    }`}
                  >
                    {positive ? '+' : ''}
                    {room.changePct.toFixed(2)}%
                  </span>
                </div>
                <span className="font-mono text-title-md text-primary tabular-nums">
                  ${room.price.toFixed(2)}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant truncate">
                  {room.name} • {(room.viewers / 1000).toFixed(1)}K live
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant/60">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => {
                setBubbleUniverseOpen(false);
                navigate('rooms');
              }}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer"
            >
              Featured Rooms Directory
            </button>
            <button
              type="button"
              onClick={() => {
                setBubbleUniverseOpen(false);
                navigate('roster');
              }}
              className="px-gutter-md py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
            >
              AI Character Roster
            </button>
            <button
              type="button"
              onClick={() => {
                setBubbleUniverseOpen(false);
                navigate('studio');
              }}
              className="px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
            >
              Creator Studio
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setBubbleUniverseOpen(false);
              navigate('settings');
            }}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label text-label-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              settings
            </span>
            <span>Settings &amp; Providers</span>
          </button>
        </div>
      </div>
    </div>
  );
};
