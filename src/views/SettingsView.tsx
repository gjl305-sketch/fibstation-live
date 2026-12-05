import React from 'react';
import { useApp } from '../context/AppContext';

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, description, checked, onChange }) => (
  <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
    <div className="flex flex-col">
      <span className="font-title text-title-md text-on-surface">{title}</span>
      <span className="font-body text-body-md text-on-surface-variant">{description}</span>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-state-change cursor-pointer ${
        checked ? 'bg-primary' : 'bg-surface-container-highest'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full transition-transform duration-state-change ${
          checked ? 'translate-x-5 bg-on-primary' : 'translate-x-0 bg-on-surface-variant'
        }`}
      />
    </button>
  </div>
);

export const SettingsView: React.FC = () => {
  const {
    activeRoom,
    settings,
    updateSettings,
    userProfile,
    availableAiProviders,
    availableMarketProviders,
    navigate,
    pushToast,
  } = useApp();

  const cycleQuality = () => {
    const order: Array<'Auto HD' | '1080p60' | '720p30'> = ['Auto HD', '1080p60', '720p30'];
    const next = order[(order.indexOf(settings.streamQuality) + 1) % order.length];
    updateSettings({ streamQuality: next });
    pushToast(`Stream quality set to ${next}`, 'primary');
  };

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col pb-12">
      {/* Contextual Header */}
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg pt-gutter-md pb-gutter-sm bg-surface/85 backdrop-blur-xl border-b border-outline-variant/50 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('theater')}
            aria-label={`Back to ${activeRoom.symbol} Living Chart`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col">
            <h1 className="font-title text-title-md text-on-surface">Settings &amp; Services</h1>
            <span className="font-label text-label-sm text-primary">
              {activeRoom.symbol} • Level {activeRoom.level}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto flex flex-col gap-gutter-md px-gutter-md pt-gutter-md">
        {/* AI Presenter Preferences */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-label text-label-lg text-secondary">AI Presenter Preferences</h2>
          <ToggleRow
            title="On-Chart AI Avatar"
            description="Show AI presenters beside active candles"
            checked={settings.showAiAvatar}
            onChange={() => updateSettings({ showAiAvatar: !settings.showAiAvatar })}
          />
          <ToggleRow
            title="Voice Commentary"
            description="Auto-narrate Fib level breaks"
            checked={settings.voiceCommentary}
            onChange={() => updateSettings({ voiceCommentary: !settings.voiceCommentary })}
          />
        </section>

        {/* Provider-Agnostic Adapters */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-label text-label-lg text-primary">Provider-Agnostic Engines</h2>
          <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <div className="flex flex-col">
                <label htmlFor="ai-provider-select" className="font-title text-title-md text-on-surface">
                  AI Commentary Provider
                </label>
                <span className="font-body text-body-md text-on-surface-variant">
                  Switch backend LLM adapter without changing stage workflows
                </span>
              </div>
              <select
                id="ai-provider-select"
                value={settings.aiProviderId}
                onChange={(e) => {
                  updateSettings({ aiProviderId: e.target.value });
                  pushToast(`AI engine switched to ${e.target.value}`, 'secondary');
                }}
                className="rounded-full bg-surface-container-high border border-outline-variant px-gutter-md py-1 font-label text-label-sm text-on-surface"
              >
                {availableAiProviders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm flex-wrap pt-2 border-t border-outline-variant/50">
              <div className="flex flex-col">
                <label htmlFor="market-provider-select" className="font-title text-title-md text-on-surface">
                  Market Data Feed Adapter
                </label>
                <span className="font-body text-body-md text-on-surface-variant">
                  Pluggable OHLCV &amp; Fibonacci calculation source
                </span>
              </div>
              <select
                id="market-provider-select"
                value={settings.marketProviderId}
                onChange={(e) => {
                  updateSettings({ marketProviderId: e.target.value });
                  pushToast(`Market feed switched to ${e.target.value}`, 'primary');
                }}
                className="rounded-full bg-surface-container-high border border-outline-variant px-gutter-md py-1 font-label text-label-sm text-on-surface"
              >
                {availableMarketProviders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Social, Chat & Streaming */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-label text-label-lg text-primary">Social &amp; Streaming</h2>
          <ToggleRow
            title="Floating Reactions"
            description="Display live community emoji stream"
            checked={settings.floatingReactions}
            onChange={() => updateSettings({ floatingReactions: !settings.floatingReactions })}
          />
          <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Video &amp; Audio Quality</span>
              <span className="font-body text-body-md text-on-surface-variant">
                1080p60 Low-Latency Stream
              </span>
            </div>
            <button
              type="button"
              onClick={cycleQuality}
              className="px-gutter-sm py-1 rounded-full bg-surface-container-high text-primary font-label text-label-sm hover:bg-surface-bright cursor-pointer"
            >
              {settings.streamQuality}
            </button>
          </div>
        </section>

        {/* Accessibility & Privacy */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-label text-label-lg text-on-surface-variant">Accessibility &amp; Privacy</h2>
          <ToggleRow
            title="Reduced Motion"
            description="Minimize floating overlays & transitions"
            checked={settings.reducedMotion}
            onChange={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
          />
        </section>

        {/* Connected Services & Future Brokerage */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-label text-label-lg text-on-surface-variant">Connected Services</h2>
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Google &amp; Facebook</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Google {userProfile.googleConnected ? 'connected (local)' : 'unlinked'} • Facebook{' '}
                {userProfile.facebookConnected ? 'connected (local)' : 'unlinked'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="px-gutter-md py-1 rounded-full bg-surface-container-high text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer"
            >
              Manage
            </button>
          </div>

          <div className="rounded-lg bg-surface-container-low border border-outline-variant/60 p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">Brokerage Connections</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Optional read-only sync (Coming Soon)
              </span>
            </div>
            <span className="px-gutter-sm py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm">
              Optional
            </span>
          </div>
        </section>
      </main>
    </div>
  );
};
