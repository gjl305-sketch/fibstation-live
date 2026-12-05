import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { AuthButton } from './components/AuthButton';
import { BubbleUniverseModal } from './components/OrbitalNav';
import { LivingCandlestickChart } from './components/LivingCandlestickChart';
import { ResilientImage } from './components/ResilientImage';
import { LivingChartTheaterView } from './views/LivingChartTheaterView';
import { FeaturedRoomsView } from './views/FeaturedRoomsView';
import { AICharacterRosterView } from './views/AICharacterRosterView';
import { AICharacterProfileView } from './views/AICharacterProfileView';
import { CreatorStudioView } from './views/CreatorStudioView';
import { BroadcastDistributionView } from './views/BroadcastDistributionView';
import { ExpandedChatView } from './views/ExpandedChatView';
import { VideoCarouselView } from './views/VideoCarouselView';
import { LiveBroadcastView } from './views/LiveBroadcastView';
import { EducationalPollView } from './views/EducationalPollView';
import { UserProfileView } from './views/UserProfileView';
import { SettingsView } from './views/SettingsView';

const MediaReplayModal: React.FC = () => {
  const { activeReplayClip, setActiveReplayClip, activeRoom, candles, fibLevels } = useApp();
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(28);

  useEffect(() => {
    if (!activeReplayClip || !playing) return;
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 2));
    }, 350);
    return () => window.clearInterval(timer);
  }, [activeReplayClip, playing]);

  if (!activeReplayClip) return null;

  const highlightIdx = Math.min(
    candles.length - 1,
    Math.floor((progress / 100) * Math.max(candles.length, 1))
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-surface-dim/85 backdrop-blur-xl flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-label={activeReplayClip.title}
      onClick={() => setActiveReplayClip(null)}
    >
      <div
        className="w-full max-w-3xl rounded-xl bg-surface-container border border-outline-variant overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <ResilientImage
              src={activeReplayClip.authorAvatar}
              alt={activeReplayClip.author}
              className="w-8 h-8 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-title text-title-md text-on-surface truncate">
                {activeReplayClip.title}
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant">
                {activeReplayClip.author} • Synced to {activeRoom.symbol} candles
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveReplayClip(null)}
            aria-label="Close Replay"
            className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-gutter-md bg-surface-container-lowest">
          <LivingCandlestickChart
            symbol={activeRoom.symbol}
            candles={candles}
            fibLevels={fibLevels}
            variant="desktop"
            showRay={false}
            highlightIndex={highlightIdx}
          />
          <div className="mt-2 rounded-md bg-surface-container border border-secondary/40 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <span className="font-body text-body-md text-on-surface">
              {activeReplayClip.keyTimestampNote}
            </span>
            <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0">
              {activeReplayClip.duration}
            </span>
          </div>
        </div>

        <div className="px-gutter-md py-gutter-sm flex items-center gap-gutter-sm bg-surface-container">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause replay' : 'Play replay'}
            className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              {playing ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Replay scrub timeline"
            className="flex-1 accent-primary cursor-pointer"
          />
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums w-10 text-right">
            {progress}%
          </span>
        </div>
      </div>
    </div>
  );
};

const ToastStack: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-16 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      {toasts.map((t) => {
        const cls =
          t.tone === 'tertiary'
            ? 'bg-tertiary-container text-on-tertiary-container border-tertiary/40'
            : t.tone === 'secondary'
              ? 'bg-secondary-container text-on-secondary-container border-secondary/40'
              : 'bg-surface-container-high text-primary border-primary/40';
        return (
          <div
            key={t.id}
            className={`px-gutter-md py-gutter-sm rounded-full border backdrop-blur-xl font-label text-label-sm shadow-lg ${cls}`}
          >
            {t.message}
          </div>
        );
      })}
    </div>
  );
};

const AppShell: React.FC = () => {
  const { route } = useApp();

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface">
      {route === 'theater' && <LivingChartTheaterView />}
      {route === 'rooms' && <FeaturedRoomsView />}
      {route === 'roster' && <AICharacterRosterView />}
      {route === 'character' && <AICharacterProfileView />}
      {route === 'studio' && <CreatorStudioView />}
      {route === 'distribution' && <BroadcastDistributionView />}
      {route === 'chat' && <ExpandedChatView />}
      {route === 'media' && <VideoCarouselView />}
      {route === 'broadcast' && <LiveBroadcastView />}
      {route === 'poll' && <EducationalPollView />}
      {route === 'profile' && <UserProfileView />}
      {route === 'settings' && <SettingsView />}

      <div className="fixed top-4 right-4 z-50 pointer-events-none">
        <AuthButton />
      </div>
      <BubbleUniverseModal />
      <MediaReplayModal />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </AppProvider>
  );
}
