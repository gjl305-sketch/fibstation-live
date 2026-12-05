import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_ASSETS } from '../data/assets';
import { LivingCandlestickChart } from '../components/LivingCandlestickChart';
import { ResilientImage } from '../components/ResilientImage';

function formatRecTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CreatorStudioView: React.FC = () => {
  const {
    activeRoom,
    timeframe,
    candles,
    fibLevels,
    characters,
    studioOnAir,
    setStudioOnAir,
    studioMic,
    setStudioMic,
    studioCamera,
    setStudioCamera,
    studioShareChart,
    setStudioShareChart,
    studioRecording,
    setStudioRecording,
    studioRecSeconds,
    studioStageAgents,
    toggleStudioStageAgent,
    moderationQueue,
    pinModerationItem,
    allowModerationItem,
    channels,
    navigate,
    pushToast,
  } = useApp();

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [extraHumanGuests, setExtraHumanGuests] = useState<string[]>([]);

  const connectedCount = channels.filter((c) => c.status === 'Connected').length;
  const activeAiStage = characters.filter((c) => studioStageAgents.includes(c.id));

  const handleInviteGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestNameInput.trim();
    if (!trimmed) return;
    setExtraHumanGuests((prev) => [...prev, trimmed]);
    setGuestNameInput('');
    setInviteModalOpen(false);
    pushToast(`Invited ${trimmed} to the ${activeRoom.symbol} panel`, 'secondary');
  };

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col">
      {/* Studio Header */}
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('theater')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">Back to Theater</span>
          </button>
          <div className="flex items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-md text-on-surface">
              Creator Studio • {activeRoom.symbol} Show
            </h1>
            <span
              className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                studioOnAir
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : 'bg-surface-container-high text-on-surface-variant'
              }`}
            >
              {studioOnAir ? 'ON AIR' : 'STANDBY'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('distribution')}
            className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg inline-flex items-center gap-1 hover:bg-surface-bright cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              cast
            </span>
            <span>{connectedCount} External Destinations</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStudioOnAir((prev) => {
                const next = !prev;
                pushToast(next ? 'Broadcast is now ON AIR' : 'Broadcast ended cleanly', next ? 'primary' : 'tertiary');
                return next;
              });
            }}
            className={`px-gutter-lg py-gutter-xs rounded-full font-label text-label-lg cursor-pointer ${
              studioOnAir
                ? 'bg-tertiary-container text-on-tertiary-container'
                : 'bg-primary text-on-primary'
            }`}
          >
            {studioOnAir ? 'End Broadcast' : 'Go On Air'}
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-md p-gutter-md lg:p-gutter-lg">
        {/* Center Stage: Shared Chart + Mixed Human & AI Panel */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="relative rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md min-h-[460px] flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                {studioShareChart
                  ? `Screen Share: ${activeRoom.symbol} ${timeframe} Chart`
                  : 'Chart Share Paused'}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {studioRecording ? 'REC' : 'PAUSED'} {formatRecTime(studioRecSeconds)}
              </span>
            </div>

            {studioShareChart ? (
              <div className="w-full">
                <LivingCandlestickChart
                  symbol={activeRoom.symbol}
                  candles={candles}
                  fibLevels={fibLevels}
                  variant="desktop"
                  showRay={false}
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center gap-2">
                <span className="material-symbols-outlined text-[36px] text-on-surface-variant" aria-hidden="true">
                  present_to_all
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  Shared Living Chart is paused. Click &ldquo;Share Chart&rdquo; below to resume live candles.
                </p>
              </div>
            )}

            {/* Mixed Human + AI Panel on Stage */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm mt-auto">
              <div className="rounded-md bg-surface-container border border-primary p-gutter-sm flex flex-col items-center gap-1">
                <ResilientImage
                  src={STITCH_ASSETS.creatorElena}
                  alt="Host Elena Vance"
                  className={`w-16 h-16 rounded-full object-cover ${!studioCamera ? 'opacity-40 grayscale' : ''}`}
                />
                <span className="font-label text-label-lg text-on-surface">Elena Vance</span>
                <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                  HOST {!studioMic ? '• MUTED' : ''}
                </span>
              </div>

              <div className="rounded-md bg-surface-container border border-outline-variant p-gutter-sm flex flex-col items-center gap-1">
                <ResilientImage
                  src={STITCH_ASSETS.creatorMarcus}
                  alt="Guest Marcus Chen"
                  className="w-16 h-16 rounded-full object-cover"
                />
                <span className="font-label text-label-lg text-on-surface">Marcus Chen</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label text-label-sm">
                  GUEST
                </span>
              </div>

              {extraHumanGuests.map((guest) => (
                <div
                  key={guest}
                  className="rounded-md bg-surface-container border border-outline-variant p-gutter-sm flex flex-col items-center gap-1"
                >
                  <ResilientImage
                    src={STITCH_ASSETS.userAlex}
                    alt={guest}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <span className="font-label text-label-lg text-on-surface truncate max-w-full">
                    {guest}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label text-label-sm">
                    GUEST
                  </span>
                </div>
              ))}

              {activeAiStage.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-md bg-surface-container border border-secondary p-gutter-sm flex flex-col items-center gap-1"
                >
                  <ResilientImage
                    src={agent.avatarUrl}
                    alt={`${agent.name} AI`}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <span className="font-label text-label-lg text-on-surface">{agent.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                    AI GUEST
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Studio Hardware & Stage Controls */}
          <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setStudioMic((v) => !v)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-lg inline-flex items-center gap-1 cursor-pointer ${
                  studioMic
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high border border-outline-variant text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {studioMic ? 'mic' : 'mic_off'}
                </span>
                <span>{studioMic ? 'Mic On' : 'Mic Muted'}</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioCamera((v) => !v)}
                className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-lg inline-flex items-center gap-1 cursor-pointer ${
                  studioCamera
                    ? 'bg-surface-container-high border-outline-variant text-on-surface'
                    : 'bg-tertiary-container/40 border-tertiary/40 text-tertiary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {studioCamera ? 'videocam' : 'videocam_off'}
                </span>
                <span>{studioCamera ? 'Camera' : 'Cam Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioShareChart((v) => !v)}
                className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-lg inline-flex items-center gap-1 cursor-pointer ${
                  studioShareChart
                    ? 'bg-surface-container-high border-primary/50 text-primary'
                    : 'bg-surface-container-high border-outline-variant text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  present_to_all
                </span>
                <span>Share Chart</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioRecording((v) => !v)}
                className={`px-gutter-md py-gutter-xs rounded-full border font-label text-label-lg inline-flex items-center gap-1 cursor-pointer ${
                  studioRecording
                    ? 'bg-surface-container-high border-tertiary/50 text-tertiary'
                    : 'bg-surface-container-high border-outline-variant text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  radio_button_checked
                </span>
                <span>{studioRecording ? 'Recording' : 'Rec Paused'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setInviteModalOpen(true)}
              className="px-gutter-md py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 cursor-pointer"
            >
              Invite Guest
            </button>
          </div>
        </section>

        {/* Right Rail: Invite AI Presenters + Chat Moderation */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          <section className="rounded-lg bg-surface-container border border-secondary/40 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Invite AI Presenters to Stage</h2>
              <button
                type="button"
                onClick={() => navigate('roster')}
                className="font-label text-label-sm text-secondary hover:underline cursor-pointer"
              >
                Roster
              </button>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {characters.slice(0, 6).map((agent) => {
                const onStage = studioStageAgents.includes(agent.id);
                const activeCls =
                  agent.id === 'fibonacci'
                    ? 'bg-primary text-on-primary'
                    : 'bg-secondary-container text-on-secondary-container';
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => toggleStudioStageAgent(agent.id)}
                    className={`px-gutter-sm py-1 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                      onStage ? activeCls : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                    }`}
                  >
                    {onStage ? `${agent.name} (On)` : `+ ${agent.name}`}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex-1 rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Chat Moderation Queue</h2>
            {moderationQueue.length === 0 ? (
              <div className="rounded-md bg-surface-container p-gutter-md text-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  Moderation queue is clear. All viewer questions have been processed.
                </p>
              </div>
            ) : (
              moderationQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md bg-surface-container p-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <p className="font-body text-body-md text-on-surface">
                    <span className="font-label text-primary">{item.handle}:</span> {item.text}
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => pinModerationItem(item.id)}
                      className="px-2 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                    >
                      Pin
                    </button>
                    <button
                      type="button"
                      onClick={() => allowModerationItem(item.id)}
                      className="px-2 py-1 rounded-full bg-surface-container-high text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer"
                    >
                      Allow
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </aside>
      </main>

      {/* Invite Guest Modal */}
      {inviteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-surface-dim/80 backdrop-blur-md flex items-center justify-center p-gutter-md"
          onClick={() => setInviteModalOpen(false)}
        >
          <form
            onSubmit={handleInviteGuest}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Invite Panel Guest</h2>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="guest-name-input" className="font-label text-label-sm text-on-surface-variant">
                Creator Name or Handle
              </label>
              <input
                id="guest-name-input"
                type="text"
                value={guestNameInput}
                onChange={(e) => setGuestNameInput(e.target.value)}
                placeholder="e.g. Sarah Park (@SarahTrades)"
                className="rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex justify-end gap-gutter-xs">
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Add to Stage
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
