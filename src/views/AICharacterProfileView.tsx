import React from 'react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export const AICharacterProfileView: React.FC = () => {
  const {
    activeSymbol,
    characters,
    selectedCharacterId,
    setSelectedCharacterId,
    summonCharacterToStage,
    awardCharacterXp,
    navigate,
  } = useApp();

  const character = characters.find((c) => c.id === selectedCharacterId) ?? characters[0];
  const xpPercent = Math.min(100, Math.round((character.xpCurrent / Math.max(character.xpTarget, 1)) * 100));

  // Build SVG polyline path from equityPoints
  const stepX = 570 / Math.max(character.equityPoints.length - 1, 1);
  const linePath = character.equityPoints
    .map((y, idx) => `${idx === 0 ? 'M' : 'L'} ${Math.round(10 + idx * stepX)} ${y}`)
    .join(' ');
  const areaPath = `${linePath} L 580 150 L 10 150 Z`;

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex items-center justify-between gap-gutter-sm flex-wrap">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('roster')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">Back to Roster</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">
            {character.name} • AI Profile &amp; Evolution
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <select
            aria-label="Switch AI Character"
            value={character.id}
            onChange={(e) => setSelectedCharacterId(e.target.value)}
            className="rounded-full bg-surface-container-high border border-outline-variant px-gutter-md py-gutter-xs text-label-sm font-label text-on-surface"
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.tier})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => summonCharacterToStage(character.id)}
            className="px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-lg shrink-0 hover:opacity-90 cursor-pointer"
          >
            Summon to {activeSymbol}
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg p-gutter-md lg:p-gutter-lg max-w-7xl mx-auto w-full">
        {/* Left Column: Character Identity & Evolution Tiers */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-surface-container border border-primary/50 p-gutter-md flex items-center gap-gutter-md">
            <ResilientImage
              src={character.avatarUrl}
              alt={`${character.name} AI ${character.tier}`}
              className="w-24 h-32 rounded-lg object-cover bg-surface-dim border border-primary shrink-0"
            />
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <div className="flex items-center gap-gutter-xs flex-wrap">
                <h2 className="font-headline text-headline-md text-on-surface">{character.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                  {character.tier}
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">{character.bio}</p>
              <span className="font-label text-label-sm text-fib-gold tabular-nums">
                {character.xpCurrent.toLocaleString()} / {character.xpTarget.toLocaleString()} XP to{' '}
                {character.nextTierTitle}
              </span>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden mt-1">
                <div className="h-full bg-fib-gold transition-all" style={{ width: `${xpPercent}%` }} />
              </div>
            </div>
          </div>

          {/* Evolution System Timeline */}
          <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-on-surface">Character Evolution Timeline</h3>
              <button
                type="button"
                onClick={() => awardCharacterXp(character.id, 150)}
                className="px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant text-primary font-label text-label-sm hover:bg-surface-bright cursor-pointer"
              >
                +150 Sim XP
              </button>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {character.evolution.map((stage) => {
                const borderAccent =
                  stage.accent === 'primary'
                    ? 'border-primary'
                    : stage.accent === 'secondary'
                      ? 'border-secondary'
                      : 'border-outline-variant';
                const textAccent =
                  stage.accent === 'primary'
                    ? 'text-primary'
                    : stage.accent === 'secondary'
                      ? 'text-secondary'
                      : 'text-on-surface-variant';
                return (
                  <div
                    key={stage.label}
                    className={`rounded-md bg-surface-container p-gutter-sm border-l-2 ${borderAccent}`}
                  >
                    <span className={`font-label text-label-sm ${textAccent}`}>{stage.label}</span>
                    <p
                      className={`font-body text-body-md mt-0.5 ${
                        stage.status === 'next' ? 'text-on-surface-variant' : 'text-on-surface'
                      }`}
                    >
                      {stage.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </section>

        {/* Right Column: Simulated Performance, Strategy Config & Achievements */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Simulated Performance Curve */}
          <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-title text-title-md text-on-surface">Simulated Performance History</h3>
              <span className="font-label text-label-sm text-fib-gold">
                Paper Simulation • Placeholder
              </span>
            </div>

            <svg viewBox="0 0 600 160" className="w-full h-40" role="img" aria-label="Simulated equity curve">
              <defs>
                <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4EDEA3" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0F131C" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#perfFill)" />
              <path d={linePath} fill="none" stroke="#4EDEA3" strokeWidth="2.5" />
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-2 border-t border-outline-variant/50">
              <div className="flex flex-col">
                <span className="font-mono text-mono-lg text-primary tabular-nums">
                  {character.return90d}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">90d Sim Return</span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {character.verifiedCallsPct}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Verified Calls</span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {character.simSharpe}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Sim Sharpe</span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-mono-lg text-tertiary tabular-nums">
                  {character.maxDrawdown}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Max Drawdown</span>
              </div>
            </div>
          </div>

          {/* Strategy Configuration & Achievements */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">Strategy Configuration</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Focus: {character.focusLine}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Risk Tolerance: {character.riskTolerance}% • Aggression: {character.aggression}%
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Voice: {character.voiceProfile}
              </p>
            </div>

            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface">Achievements &amp; Reputation</h3>
              <div className="flex flex-wrap gap-gutter-xs pt-1">
                {character.achievements.map((ach) => {
                  const cls =
                    ach.tone === 'primary'
                      ? 'bg-primary text-on-primary'
                      : ach.tone === 'secondary'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-high text-fib-gold';
                  return (
                    <span
                      key={ach.label}
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm ${cls}`}
                    >
                      {ach.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
