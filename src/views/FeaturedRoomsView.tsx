import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

type RoomCategoryFilter = 'All Rooms' | 'Momentum Gainers' | 'Biggest Losers' | 'Options Analysis' | 'Long-Term';

const CATEGORIES: Array<{ full: RoomCategoryFilter; short: string }> = [
  { full: 'All Rooms', short: 'All' },
  { full: 'Momentum Gainers', short: 'Gainers' },
  { full: 'Biggest Losers', short: 'Losers' },
  { full: 'Options Analysis', short: 'Options' },
  { full: 'Long-Term', short: 'Long-Term' },
];

export const FeaturedRoomsView: React.FC = () => {
  const { rooms, activeSymbol, selectRoom, navigate } = useApp();
  const [filter, setFilter] = useState<RoomCategoryFilter>('All Rooms');

  const filteredRooms = useMemo(() => {
    if (filter === 'All Rooms') return rooms;
    return rooms.filter((r) => r.category === filter);
  }, [rooms, filter]);

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col">
      {/* Header matching Featured_Market_Rooms_Directory & Mobile */}
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('theater')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              bubble_chart
            </span>
            <span className="font-label text-label-lg hidden sm:inline">Return to {activeSymbol}</span>
            <span className="font-label text-label-sm sm:hidden">Back</span>
          </button>
          <h1 className="font-headline text-title-md lg:text-headline-md text-on-surface">
            Featured Live Market Rooms
          </h1>
        </div>
        <span className="font-label text-label-sm text-primary whitespace-nowrap">
          <span className="hidden sm:inline">Rotating Live Directory</span>
          <span className="sm:hidden">Rotating</span>
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-gutter-lg p-gutter-md lg:p-gutter-lg max-w-6xl mx-auto w-full">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-gutter-xs lg:gap-gutter-sm overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = filter === cat.full;
            return (
              <button
                key={cat.full}
                type="button"
                onClick={() => setFilter(cat.full)}
                className={`px-gutter-md py-1 rounded-full font-label text-label-sm lg:text-label-lg shrink-0 transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                }`}
              >
                <span className="hidden sm:inline">{cat.full}</span>
                <span className="sm:hidden">{cat.short}</span>
              </button>
            );
          })}
        </div>

        {/* Rooms Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {filteredRooms.map((room) => {
            const positive = room.changePct >= 0;
            const isActive = room.symbol === activeSymbol;
            const badgeClass =
              room.badgeTone === 'primary'
                ? 'bg-primary text-on-primary'
                : room.badgeTone === 'tertiary'
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : room.badgeTone === 'secondary'
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-surface-container-high text-on-surface';

            return (
              <button
                key={room.symbol}
                type="button"
                onClick={() => selectRoom(room.symbol, true)}
                className={`text-left rounded-lg bg-surface-container border p-gutter-md flex flex-col gap-gutter-sm hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer ${
                  isActive ? 'border-primary/60' : 'border-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${badgeClass}`}>
                    {room.badgeLabel}
                  </span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      positive ? 'text-bullish' : 'text-tertiary'
                    }`}
                  >
                    {positive ? '+' : ''}
                    {room.changePct.toFixed(2)}%
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface tabular-nums">
                  {room.symbol} • ${room.price.toFixed(2)}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">{room.hostsSummary}</p>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/50 text-label-sm font-label">
                  <span className="text-on-surface-variant">
                    LVL {room.level} • Pivot ${room.pivotPrice.toFixed(2)}
                  </span>
                  <span className="text-primary inline-flex items-center gap-0.5">
                    <span>Enter Room</span>
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </main>
    </div>
  );
};
