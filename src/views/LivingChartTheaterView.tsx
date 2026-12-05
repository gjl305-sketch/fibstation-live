import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { type Timeframe } from '../types';
import { STITCH_ASSETS } from '../data/assets';
import { LivingCandlestickChart } from '../components/LivingCandlestickChart';
import { MobileBottomNav, MobileTopHud } from '../components/OrbitalNav';
import { ResilientImage } from '../components/ResilientImage';

const DESKTOP_TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1H', '4H'];
const MOBILE_TIMEFRAMES: Timeframe[] = ['1m', '5m', '15m', '1H'];

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LivingChartTheaterView: React.FC = () => {
  const {
    activeRoom,
    timeframe,
    setTimeframe,
    candles,
    fibLevels,
    cleanChart,
    setCleanChart,
    characters,
    debateLines,
    debateLoading,
    debateError,
    refreshLiveDebate,
    polls,
    voteOnPoll,
    pollCountdown,
    chatMessages,
    sendChatMessage,
    pinnedQuestion,
    reactions,
    reactionCounts,
    triggerReaction,
    settings,
    updateSettings,
    userProfile,
    toggleFollowTicker,
    navigate,
    setBubbleUniverseOpen,
  } = useApp();

  const [chatDraft, setChatDraft] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const primaryPoll = polls[0];
  const totalVotes = primaryPoll.options.reduce((acc, o) => acc + o.votes, 0);
  const bullPct = Math.round((primaryPoll.options[0].votes / Math.max(totalVotes, 1)) * 100);
  const bearPct = 100 - bullPct;
  const isPositive = activeRoom.changePct >= 0;
  const isFollowing = userProfile.followedTickers.includes(activeRoom.symbol);

  // Choose top 3 active stage characters for the candle floor
  const stagePresenters = (() => {
    const active = characters.filter(
      (c) => c.role === 'Presenter' || c.role === 'Debate' || c.role === 'Custom'
    );
    const list = active.length >= 3 ? active.slice(0, 3) : characters.slice(0, 3);
    return list;
  })();

  const castChips = characters.slice(0, 5);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim() || sendingChat) return;
    setSendingChat(true);
    const msg = chatDraft;
    setChatDraft('');
    await sendChatMessage(msg);
    setSendingChat(false);
  };

  return (
    <>
      {/* ==================== DESKTOP STUDIO (lg+) ==================== */}
      <div className="hidden lg:flex min-h-screen w-full bg-surface flex-col">
        {/* Top Studio Orbital Header */}
        <header className="sticky top-0 z-30 px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setBubbleUniverseOpen(true)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bubble_chart
              </span>
              <span className="font-label text-label-lg">Bubble Universe</span>
            </button>
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-headline text-headline-md text-on-surface whitespace-nowrap truncate">
                {activeRoom.symbol} • {activeRoom.name}
              </span>
              <span className="px-gutter-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap shrink-0">
                LEVEL {activeRoom.level} LIVE
              </span>
              <span className="font-mono text-mono-lg text-primary tabular-nums whitespace-nowrap shrink-0">
                ${activeRoom.price.toFixed(2)}
              </span>
              <span
                className={`font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0 ${
                  isPositive ? 'text-bullish' : 'text-bearish'
                }`}
              >
                {isPositive ? '+' : ''}
                {activeRoom.changePct.toFixed(2)}%
              </span>
            </div>
          </div>

          <nav aria-label="Studio Destinations" className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={() => navigate('rooms')}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-lg hover:bg-surface-bright transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              Rooms
            </button>
            <button
              type="button"
              onClick={() => navigate('roster')}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-lg hover:bg-surface-bright transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              AI Roster
            </button>
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-lg inline-flex items-center gap-1 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                sensors
              </span>
              <span>Creator Studio</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('distribution')}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-lg hover:bg-surface-bright transition-colors duration-state-change whitespace-nowrap cursor-pointer"
            >
              Distribution
            </button>
            <button
              type="button"
              onClick={() => setCleanChart((prev) => !prev)}
              aria-pressed={cleanChart}
              className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-lg inline-flex items-center gap-1 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                cleanChart
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-high border-outline-variant text-on-surface hover:bg-surface-bright'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {cleanChart ? 'visibility_off' : 'visibility'}
              </span>
              <span>Clean Chart</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-label="User Profile"
              className="w-9 h-9 rounded-full overflow-hidden border border-primary shrink-0 cursor-pointer"
            >
              <ResilientImage
                src={userProfile.avatarUrl}
                alt={userProfile.name}
                className="w-full h-full object-cover"
              />
            </button>
          </nav>
        </header>

        {/* Main Studio Grid */}
        <main className="flex-1 grid grid-cols-12 gap-gutter-md p-gutter-lg">
          {/* Dominant Living Candlestick Stage */}
          <section className={`${cleanChart ? 'col-span-12' : 'col-span-8'} flex flex-col gap-gutter-md transition-all`}>
            {/* Timeframe + 5 AI Agent Cast Bar */}
            <div className="flex items-center justify-between gap-gutter-md flex-wrap">
              <div className="flex items-center gap-gutter-xs">
                {DESKTOP_TIMEFRAMES.map((tf) => {
                  const active = tf === timeframe;
                  return (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-gutter-md py-1 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tf}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => refreshLiveDebate()}
                  disabled={debateLoading}
                  className="ml-2 inline-flex items-center gap-1 px-gutter-md py-1 rounded-full bg-secondary-container/80 text-on-secondary-container font-label text-label-sm hover:bg-secondary-container transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span
                    className={`material-symbols-outlined text-[14px] ${debateLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  >
                    {debateLoading ? 'progress_activity' : 'auto_awesome'}
                  </span>
                  <span>{debateLoading ? 'Debating...' : 'Trigger AI Debate'}</span>
                </button>
              </div>

              <div className="flex items-center gap-gutter-xs flex-wrap">
                <span className="font-label text-label-sm text-on-surface-variant">Stage Cast:</span>
                {castChips.map((agent, idx) => {
                  const chipStyle =
                    idx === 0
                      ? 'bg-primary text-on-primary'
                      : idx === 1
                        ? 'bg-secondary-container text-on-secondary-container'
                        : idx === 2
                          ? 'bg-tertiary-container text-on-tertiary-container'
                          : 'bg-surface-container-high text-on-surface hover:bg-surface-bright';
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => navigate('character', agent.id)}
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm transition-opacity hover:opacity-90 cursor-pointer ${chipStyle}`}
                    >
                      {agent.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Living Candlestick Theater Canvas */}
            <div className="relative rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden min-h-[540px] flex flex-col justify-between p-gutter-md">
              <LivingCandlestickChart
                symbol={activeRoom.symbol}
                candles={candles}
                fibLevels={fibLevels}
                variant="desktop"
                showRay={!cleanChart && settings.showAiAvatar}
              />

              {/* Full-Body AI Presenters Physically Positioned Among the Candlesticks */}
              {!cleanChart && settings.showAiAvatar && (
                <div className="absolute right-6 top-20 flex items-end gap-gutter-sm pointer-events-auto">
                  {stagePresenters.map((agent, idx) => {
                    const badgeCls =
                      idx === 0
                        ? 'bg-primary text-on-primary'
                        : idx === 1
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-tertiary-container text-on-tertiary-container';
                    return (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => navigate('character', agent.id)}
                        className={`group flex flex-col items-center cursor-pointer transition-transform duration-state-change hover:-translate-y-1 ${
                          idx === 0 ? 'w-28' : 'w-24'
                        }`}
                      >
                        <ResilientImage
                          src={agent.avatarUrl}
                          alt={`${agent.name} AI`}
                          className={`${
                            idx === 0 ? 'w-28 h-44' : 'w-24 h-40'
                          } object-contain mix-blend-lighten`}
                        />
                        <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${badgeCls}`}>
                          {agent.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Live Multi-Agent Conversation Strip */}
              {!cleanChart && (
                <div className="flex flex-col gap-2 z-10">
                  {debateError && (
                    <div className="rounded-sm bg-error-container/50 border border-error/40 px-gutter-sm py-1 text-label-sm text-on-error-container flex items-center justify-between">
                      <span>AI Provider Notice: {debateError}</span>
                      <button
                        type="button"
                        onClick={() => navigate('settings')}
                        className="underline font-label cursor-pointer"
                      >
                        Switch Provider
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-gutter-sm">
                    {debateLines.slice(0, 3).map((line, idx) => {
                      const borderCls =
                        idx === 0
                          ? 'border-primary/40'
                          : idx === 1
                            ? 'border-secondary/40'
                            : 'border-tertiary/40';
                      const labelCls =
                        idx === 0 ? 'text-primary' : idx === 1 ? 'text-secondary' : 'text-tertiary';
                      return (
                        <div
                          key={`${line.agentId}-${idx}`}
                          className={`rounded-md bg-surface-container/90 backdrop-blur-xl border ${borderCls} p-gutter-sm`}
                        >
                          <span className={`font-label text-label-sm ${labelCls}`}>
                            {line.agentName} ({line.focus})
                          </span>
                          <p className="font-body text-body-md text-on-surface mt-0.5">
                            &ldquo;{line.quote}&rdquo;
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Swipeable Media Carousel Strip */}
            {!cleanChart && (
              <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <ResilientImage
                    src={STITCH_ASSETS.videoThumbFib}
                    alt={`${activeRoom.symbol} Forecast`}
                    className="w-28 h-16 rounded-md object-cover shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-primary">
                      TICKER MEDIA CAROUSEL • {activeRoom.symbol}
                    </span>
                    <h2 className="font-title text-title-md text-on-surface truncate">
                      0.786 Pivot Breakdown &amp; Creator Replays
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('broadcast')}
                    className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-bright transition-colors cursor-pointer"
                  >
                    Live Feed
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('media')}
                    className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-bright transition-colors cursor-pointer"
                  >
                    Open Media Stage
                  </button>
                </div>
              </section>
            )}
          </section>

          {/* Right: Expandable Social, Poll & Sentiment Rail */}
          {!cleanChart && (
            <aside className="col-span-4 flex flex-col gap-gutter-md">
              {/* Community Poll */}
              <section className="rounded-lg bg-surface-container border border-secondary/40 p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-secondary">Live Chart Poll</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mono-sm text-primary tabular-nums">
                      {formatCountdown(pollCountdown)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('poll')}
                      className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      All Quizzes
                    </button>
                  </div>
                </div>
                <h2 className="font-title text-title-md text-on-surface">
                  Breakout or fakeout at ${(fibLevels[1]?.price ?? activeRoom.pivotPrice).toFixed(2)}?
                </h2>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => voteOnPoll(primaryPoll.id, primaryPoll.options[0].id)}
                      className="font-label text-label-sm text-bullish hover:underline cursor-pointer tabular-nums"
                    >
                      {bullPct}% Breakout
                    </button>
                    <button
                      type="button"
                      onClick={() => voteOnPoll(primaryPoll.id, primaryPoll.options[1].id)}
                      className="font-label text-label-sm text-tertiary hover:underline cursor-pointer tabular-nums"
                    >
                      {bearPct}% Fakeout
                    </button>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden flex">
                    <div className="h-full bg-bullish transition-all duration-surface-enter" style={{ width: `${bullPct}%` }} />
                    <div className="h-full bg-bearish transition-all duration-surface-enter" style={{ width: `${bearPct}%` }} />
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-xs pt-1">
                    <button
                      type="button"
                      onClick={() => voteOnPoll(primaryPoll.id, primaryPoll.options[0].id)}
                      className={`py-1.5 rounded-full font-label text-label-sm border transition-colors cursor-pointer ${
                        primaryPoll.votedOptionId === primaryPoll.options[0].id
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-high border-outline-variant text-on-surface hover:border-bullish'
                      }`}
                    >
                      Vote Breakout
                    </button>
                    <button
                      type="button"
                      onClick={() => voteOnPoll(primaryPoll.id, primaryPoll.options[1].id)}
                      className={`py-1.5 rounded-full font-label text-label-sm border transition-colors cursor-pointer ${
                        primaryPoll.votedOptionId === primaryPoll.options[1].id
                          ? 'bg-tertiary-container text-on-tertiary-container border-tertiary'
                          : 'bg-surface-container-high border-outline-variant text-on-surface hover:border-bearish'
                      }`}
                    >
                      Vote Fakeout
                    </button>
                  </div>
                </div>
              </section>

              {/* Live Community Chat */}
              <section className="flex-1 rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title text-title-md text-on-surface">
                      Live Community ({(activeRoom.viewers / 1000).toFixed(1)}K)
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('chat')}
                      className="font-label text-label-sm text-fib-gold hover:underline cursor-pointer"
                    >
                      Expand Chat
                    </button>
                  </div>

                  <div className="rounded-md bg-surface-container p-gutter-sm border border-fib-gold/40">
                    <p className="font-body text-body-md text-on-surface">
                      <span className="font-label text-fib-gold">{pinnedQuestion.handle}:</span>{' '}
                      {pinnedQuestion.question}
                    </p>
                    <p className="font-body text-label-sm text-on-surface-variant mt-1">
                      <span className="text-secondary font-label">{pinnedQuestion.answeredBy}:</span>{' '}
                      {pinnedQuestion.answer}
                    </p>
                  </div>

                  <div className="flex flex-col gap-gutter-sm max-h-[260px] overflow-y-auto pr-1">
                    {chatMessages.map((msg) => (
                      <div key={msg.id} className="flex items-start gap-gutter-xs">
                        <ResilientImage
                          src={msg.avatarUrl}
                          alt={msg.author}
                          className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                        />
                        <p className="font-body text-body-md text-on-surface-variant">
                          <span className="font-label text-on-surface">{msg.author}:</span>{' '}
                          {msg.mention && <span className="text-secondary">{msg.mention} </span>}
                          {msg.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleChatSubmit} className="flex items-center gap-gutter-xs">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={`Join the ${activeRoom.symbol} debate (ask with ? for Aria-4)...`}
                    className="flex-1 rounded-full bg-surface-container-high border border-outline-variant px-gutter-md py-gutter-xs text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat}
                    aria-label="Send message"
                    className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90 cursor-pointer disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      send
                    </span>
                  </button>
                </form>
              </section>
            </aside>
          )}
        </main>
      </div>

      {/* ==================== MOBILE LIVING CHART THEATER (< lg) ==================== */}
      <div className="flex lg:hidden min-h-screen w-full max-w-[430px] mx-auto bg-surface relative flex-col justify-between pb-24">
        <MobileTopHud
          rightSlot={
            <div className="flex items-center gap-gutter-xs">
              <span className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-live-red" />
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {(activeRoom.viewers / 1000).toFixed(1)}K
                </span>
              </span>
              <button
                type="button"
                onClick={() => setCleanChart((prev) => !prev)}
                aria-label="Toggle Clean Chart Mode"
                aria-pressed={cleanChart}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-state-change cursor-pointer ${
                  cleanChart
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-high border-outline-variant text-on-surface hover:bg-surface-bright'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {cleanChart ? 'visibility_off' : 'visibility'}
                </span>
              </button>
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
          }
        />

        <main className="flex-1 flex flex-col gap-gutter-sm px-gutter-md pt-gutter-sm">
          {/* Timeframe & Follow Bar */}
          <div className="flex items-center justify-between gap-gutter-xs">
            <div className="flex items-center gap-1">
              {MOBILE_TIMEFRAMES.map((tf) => {
                const active = tf === timeframe;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`px-gutter-sm py-1 rounded-full font-label text-label-sm cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => toggleFollowTicker(activeRoom.symbol)}
                className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-[14px] ${
                    isFollowing ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  star
                </span>
                <span>{isFollowing ? 'Following' : 'Follow'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('broadcast')}
                className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  sensors
                </span>
                <span>Go Live</span>
              </button>
            </div>
          </div>

          {/* Interactive Living Candlestick Stage */}
          <section
            aria-label="Living Chart Stage"
            className="relative rounded-lg bg-surface-container-lowest border border-outline-variant/80 overflow-hidden min-h-[380px] flex flex-col justify-between p-gutter-sm"
          >
            <LivingCandlestickChart
              symbol={activeRoom.symbol}
              candles={candles}
              fibLevels={fibLevels}
              variant="mobile"
              showRay={!cleanChart && settings.showAiAvatar}
            />

            {/* AI Presenter Integrated Directly on the Chart Stage */}
            {!cleanChart && settings.showAiAvatar && (
              <div className="absolute right-2 top-16 flex flex-col items-end gap-gutter-xs pointer-events-auto">
                <button
                  type="button"
                  onClick={() => navigate('roster')}
                  className="relative w-24 h-32 rounded-xl overflow-hidden border border-secondary/60 bg-surface-dim/40 backdrop-blur-sm cursor-pointer"
                >
                  <ResilientImage
                    src={STITCH_ASSETS.aiAria}
                    alt="Aria-4 AI Presenter pointing at breakout candle"
                    className="w-full h-full object-cover object-top"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-full bg-secondary-container/90 text-on-secondary-container font-label text-label-sm">
                    Aria-4 AI
                  </span>
                </button>
              </div>
            )}

            {/* Floating Reactions Stream */}
            {!cleanChart && settings.floatingReactions && (
              <div className="absolute right-3 bottom-28 flex flex-col items-end gap-gutter-xs pointer-events-none">
                {reactions.map((r) => (
                  <span
                    key={r.id}
                    className={`animate-float-reaction px-2 py-0.5 rounded-full border font-label text-label-sm ${
                      r.tone === 'primary'
                        ? 'bg-primary/20 border-primary/40 text-primary'
                        : r.tone === 'bearish'
                          ? 'bg-bearish/20 border-bearish/40 text-tertiary'
                          : 'bg-fib-gold/20 border-fib-gold/40 text-fib-gold'
                    }`}
                  >
                    {r.label}
                  </span>
                ))}
              </div>
            )}

            {/* Live Multi-Agent Debate + Presenter Controls */}
            {!cleanChart && (
              <div className="flex flex-col gap-gutter-xs z-10">
                <div className="rounded-md bg-surface-container/90 backdrop-blur-xl border border-secondary/40 p-gutter-sm flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-secondary">
                      Live AI Debate • {debateLines.length} Active
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => refreshLiveDebate()}
                        disabled={debateLoading}
                        aria-label="Generate new AI debate"
                        className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`material-symbols-outlined text-[15px] ${
                            debateLoading ? 'animate-spin' : ''
                          }`}
                          aria-hidden="true"
                        >
                          {debateLoading ? 'progress_activity' : 'auto_awesome'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ voiceCommentary: !settings.voiceCommentary })}
                        aria-label="Toggle AI Voice"
                        className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {settings.voiceCommentary ? 'volume_up' : 'volume_off'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showAiAvatar: !settings.showAiAvatar })}
                        aria-label="Toggle AI Characters"
                        className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          groups
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('roster')}
                        aria-label="Open AI Roster"
                        className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          person_add
                        </span>
                      </button>
                    </div>
                  </div>
                  {debateLines.slice(0, 3).map((line, idx) => (
                    <p
                      key={`${line.agentId}-${idx}`}
                      className={`font-body text-body-md ${
                        idx === 0 ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      <span
                        className={`font-label ${
                          idx === 0 ? 'text-primary' : idx === 1 ? 'text-secondary' : 'text-tertiary'
                        }`}
                      >
                        {line.agentName}:
                      </span>{' '}
                      &ldquo;{line.quote}&rdquo;
                    </p>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Live Sentiment + Overlaid Poll Quick Card */}
          {!cleanChart && (
            <section className="grid grid-cols-1 gap-gutter-sm">
              <div className="rounded-lg bg-surface-container/85 backdrop-blur-xl border border-outline-variant p-gutter-sm flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-bullish tabular-nums">
                      {bullPct}% Bullish
                    </span>
                    <span className="font-label text-label-sm text-bearish tabular-nums">
                      {bearPct}% Bearish
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden flex">
                    <div className="h-full bg-bullish" style={{ width: `${bullPct}%` }} />
                    <div className="h-full bg-bearish" style={{ width: `${bearPct}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('poll')}
                  className="px-gutter-md py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0 cursor-pointer"
                >
                  Vote Poll
                </button>
              </div>

              {/* Highlighted Viewer Question & Mini Chat */}
              <div className="rounded-lg bg-surface-container-low/90 border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => navigate('rooms')}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-secondary hover:underline cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      explore
                    </span>
                    <span>Featured Rooms</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('chat')}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Open Chat ({340 + chatMessages.length})
                  </button>
                </div>
                <p className="font-body text-body-md text-on-surface">
                  <span className="font-label text-secondary">{pinnedQuestion.handle}:</span>{' '}
                  {pinnedQuestion.question}
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-outline-variant/50">
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => triggerReaction('like')}
                      aria-label="Like"
                      className="px-2 py-1 rounded-full bg-surface-container-high text-on-surface flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <span className="material-symbols-outlined text-[14px] text-bullish" aria-hidden="true">
                        thumb_up
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">
                        {reactionCounts.likes >= 1000
                          ? `${(reactionCounts.likes / 1000).toFixed(1)}K`
                          : reactionCounts.likes}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerReaction('dislike')}
                      aria-label="Dislike"
                      className="px-2 py-1 rounded-full bg-surface-container-high text-on-surface flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <span className="material-symbols-outlined text-[14px] text-bearish" aria-hidden="true">
                        thumb_down
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">{reactionCounts.dislikes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerReaction('fire')}
                      aria-label="Boost Fire"
                      className="px-2 py-1 rounded-full bg-surface-container-high text-fib-gold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        local_fire_department
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">{reactionCounts.fires}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('media')}
                    className="inline-flex items-center gap-1 text-on-surface-variant hover:text-on-surface font-label text-label-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      play_circle
                    </span>
                    <span>12 Clips</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>

        <MobileBottomNav />
      </div>
    </>
  );
};
