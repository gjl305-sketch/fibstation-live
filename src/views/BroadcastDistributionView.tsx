import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const BroadcastDistributionView: React.FC = () => {
  const {
    activeRoom,
    channels,
    toggleChannelStatus,
    simulcastActive,
    toggleSimulcast,
    navigate,
  } = useApp();

  const [scheduledSlot, setScheduledSlot] = useState('16:00 EST');
  const connectedCount = channels.filter((c) => c.status === 'Connected').length;

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col">
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">Back to Studio</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">
            Broadcast Distribution Control
          </h1>
        </div>
        <span className="px-gutter-md py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm">
          Provider-Agnostic Simulcast Routing
        </span>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg p-gutter-md lg:p-gutter-lg max-w-6xl mx-auto w-full">
        {/* Left: Fib Station Ticker Room vs External Channels */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-surface-container border border-primary/50 p-gutter-md flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-primary">
                FIB STATION TICKER ROOM (PRIMARY)
              </span>
              <h2 className="font-title text-title-md text-on-surface">
                {activeRoom.symbol} Level Four • Living Chart Room
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Interactive candlesticks, AI debate, and community polls.
              </p>
            </div>
            <span className="px-gutter-md py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0">
              LIVE
            </span>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              External Broadcasting Channels
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant">
              Click any channel to toggle routing
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {channels.map((ch) => {
              const isConnected = ch.status === 'Connected';
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => toggleChannelStatus(ch.id)}
                  className={`text-left rounded-lg bg-surface-container-low border p-gutter-md flex flex-col gap-gutter-sm hover:bg-surface-container transition-colors cursor-pointer ${
                    isConnected ? 'border-primary/40' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-on-surface">{ch.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                        isConnected
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {simulcastActive && isConnected ? 'Streaming' : ch.status}
                    </span>
                  </div>
                  <span className="font-body text-body-md text-on-surface-variant">{ch.handle}</span>
                  <span className="font-mono text-mono-sm text-on-surface-variant/80">
                    {ch.ingestProtocol}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Schedule & Simulcast Status */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Multi-Destination Simulcast</h2>
              {simulcastActive && (
                <span className="px-2 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm">
                  ON AIR
                </span>
              )}
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              One {activeRoom.symbol} Level Four show routes to Fib Station + {connectedCount} active
              external channel{connectedCount === 1 ? '' : 's'} at 1080p60.
            </p>
            <div className="flex items-center justify-between py-2 border-t border-outline-variant/50">
              <span className="font-label text-label-lg text-on-surface">Next Scheduled Show</span>
              <select
                aria-label="Next Scheduled Show Time"
                value={scheduledSlot}
                onChange={(e) => setScheduledSlot(e.target.value)}
                className="rounded-full bg-surface-container-high border border-outline-variant px-gutter-sm py-0.5 font-mono text-mono-sm text-secondary tabular-nums"
              >
                <option value="16:00 EST">16:00 EST</option>
                <option value="16:30 EST">16:30 EST</option>
                <option value="09:30 EST">09:30 EST</option>
              </select>
            </div>
            <button
              type="button"
              onClick={toggleSimulcast}
              className={`w-full py-gutter-sm rounded-full font-label text-label-lg transition-opacity hover:opacity-90 cursor-pointer ${
                simulcastActive
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-primary text-on-primary'
              }`}
            >
              {simulcastActive ? 'Stop Simulcast' : 'Start Simulcast'}
            </button>
          </section>
        </aside>
      </main>
    </div>
  );
};
