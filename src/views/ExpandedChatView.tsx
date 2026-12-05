import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_ASSETS } from '../data/assets';
import { MobileBottomNav, MobileTopHud } from '../components/OrbitalNav';
import { ResilientImage } from '../components/ResilientImage';

export const ExpandedChatView: React.FC = () => {
  const {
    activeRoom,
    chatMessages,
    sendChatMessage,
    pinnedQuestion,
    askAiPresenter,
    askLoading,
    aiHostProgress,
    sponsorAiHost,
    navigate,
  } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);

  const progressPct = Math.min(100, Math.round((aiHostProgress.current / aiHostProgress.target) * 100));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || sending) return;
    setSending(true);
    const text = messageInput;
    setMessageInput('');
    await sendChatMessage(text);
    setSending(false);
  };

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col justify-between pb-24 lg:pb-8">
      {/* Mobile Header */}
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
            Expanded Chat &amp; Community • {activeRoom.symbol}
          </h1>
        </div>
        <span className="font-label text-label-sm text-primary">
          {340 + chatMessages.length} active analysts
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg pt-gutter-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg">
        {/* Left Column: Community-Funded AI Host + Pinned Q&A */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Community-Funded AI Host Card */}
          <section className="rounded-lg bg-surface-container/90 backdrop-blur-xl border border-secondary/40 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <ResilientImage
                  src={STITCH_ASSETS.aiAria}
                  alt="Aria-4 AI"
                  className="w-10 h-10 rounded-full object-cover border border-secondary shrink-0"
                />
                <div className="flex flex-col">
                  <div className="flex items-center gap-gutter-xs flex-wrap">
                    <h2 className="font-title text-title-md text-on-surface">
                      Request AI Host: Aria-4
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                      {aiHostProgress.activated ? 'ACTIVE' : 'AI HOST'}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Est. 45m Options Flow Session • 128 interested
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-secondary">Activation Progress</span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {aiHostProgress.current.toLocaleString()} / {aiHostProgress.target.toLocaleString()} Fib Coins
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-secondary transition-all duration-surface-enter"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Sponsored by @VanceQuant + {aiHostProgress.sponsors - 1} viewers
              </span>
              <button
                type="button"
                disabled={aiHostProgress.activated}
                onClick={() => sponsorAiHost(50)}
                className="self-start px-gutter-md py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-lg shrink-0 hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {aiHostProgress.activated ? 'Aria-4 Activated!' : 'Sponsor AI Host (+50 FC)'}
              </button>
            </div>
          </section>

          {/* Highlighted Viewer Question */}
          <section className="rounded-lg bg-surface-container-low border border-fib-gold/40 p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-fib-gold">
                Pinned Viewer Question • Answered by AI
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {pinnedQuestion.timestamp}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface">
              <span className="font-label text-primary">{pinnedQuestion.handle}:</span>{' '}
              {pinnedQuestion.question}
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              {pinnedQuestion.answeredBy}: &ldquo;{pinnedQuestion.answer}&rdquo;
            </p>
            <div className="pt-2 flex flex-wrap gap-gutter-xs">
              <button
                type="button"
                disabled={askLoading}
                onClick={() =>
                  askAiPresenter(
                    `Where is the next liquidity pocket on ${activeRoom.symbol} above $${activeRoom.price.toFixed(2)}?`,
                    'Aria-4'
                  )
                }
                className="px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant text-secondary font-label text-label-sm hover:bg-surface-bright cursor-pointer disabled:opacity-60"
              >
                {askLoading ? 'Aria-4 analyzing...' : 'Ask Aria-4: Next Liquidity Pocket?'}
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Live Chat Stream with Replies & Mentions */}
        <section
          aria-label="Live Community Chat"
          className="lg:col-span-7 flex flex-col gap-gutter-sm lg:rounded-lg lg:bg-surface-container-low lg:border lg:border-outline-variant lg:p-gutter-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">Live Discussion</h2>
            <span className="font-label text-label-sm text-primary">
              {340 + chatMessages.length} active
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm flex-1 max-h-[460px] overflow-y-auto pr-1">
            {chatMessages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-md bg-surface-container p-gutter-sm flex items-start gap-gutter-sm"
              >
                <ResilientImage
                  src={msg.avatarUrl}
                  alt={msg.author}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="font-label text-label-lg text-on-surface">{msg.author}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-label text-label-sm ${
                          msg.badge === 'HUMAN'
                            ? 'bg-primary text-on-primary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {msg.badge}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                      {msg.timestamp}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {msg.mention && <span className="text-secondary">{msg.mention} </span>}
                    {msg.text}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSubmit} className="flex items-center gap-gutter-xs pt-gutter-xs">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Reply to @ElenaVance or ask @Aria-4..."
              className="flex-1 rounded-full bg-surface-container-high border border-outline-variant px-gutter-md py-gutter-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </section>
      </main>

      <MobileBottomNav />
    </div>
  );
};
