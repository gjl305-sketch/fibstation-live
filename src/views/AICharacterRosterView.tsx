import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_ASSETS } from '../data/assets';
import { ResilientImage } from '../components/ResilientImage';

const AVATAR_PRESETS = [
  { label: 'Nova-X', url: STITCH_ASSETS.aiNovaX },
  { label: 'Fibonacci', url: STITCH_ASSETS.aiFibonacci },
  { label: 'Oracle', url: STITCH_ASSETS.aiOracle },
  { label: 'Vanguard', url: STITCH_ASSETS.aiVanguard },
  { label: 'Aura', url: STITCH_ASSETS.aiAura },
];

export const AICharacterRosterView: React.FC = () => {
  const {
    activeSymbol,
    characters,
    navigate,
    cycleCharacterRole,
    saveCustomCharacter,
    pushToast,
  } = useApp();

  const [creatorOpen, setCreatorOpen] = useState(true);
  const [agentName, setAgentName] = useState('Nova-X');
  const [personality, setPersonality] = useState('Sharp Quant');
  const [voiceProfile, setVoiceProfile] = useState('Studio Alto');
  const [riskTolerance, setRiskTolerance] = useState(65);
  const [aggression, setAggression] = useState(72);
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [allocPrimary, setAllocPrimary] = useState(45);
  const [allocSecondary, setAllocSecondary] = useState(30);

  const allocCash = Math.max(0, 100 - allocPrimary - allocSecondary);

  const handleSaveCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = agentName.trim();
    if (!trimmed) {
      pushToast('Enter an Agent Name first', 'tertiary');
      return;
    }

    saveCustomCharacter({
      name: trimmed,
      avatarUrl: AVATAR_PRESETS[avatarIdx].url,
      role: 'Presenter',
      tier: 'TIER IV',
      specialty: 'User Evolved',
      summaryStat: `Sim +${(16 + Math.round(riskTolerance / 10)).toFixed(1)}% • ${70 + Math.round(aggression / 10)}% Win`,
      accent: 'gold',
      personality,
      voiceProfile,
      riskTolerance,
      aggression,
      focusLine: `${personality} • ${activeSymbol} Retracements`,
      bio: `Custom user-evolved AI strategist tuned for ${personality.toLowerCase()} execution.`,
      reputation: '5.0 / 5.0',
      xpCurrent: 4120,
      xpTarget: 5000,
      nextTierTitle: 'Mythic Quant',
      return90d: `+${(16 + riskTolerance / 10).toFixed(1)}%`,
      verifiedCallsPct: `${Math.min(92, 68 + Math.round(aggression / 8))}%`,
      simSharpe: '2.48',
      maxDrawdown: `-${(2.4 + riskTolerance / 35).toFixed(1)}%`,
      equityPoints: [140, 122, 114, 92, 84, 56, 40, 20],
      achievements: [
        { label: 'User Evolved', tone: 'gold' },
        { label: personality, tone: 'primary' },
        { label: 'Stage Ready', tone: 'secondary' },
      ],
      evolution: [
        {
          label: 'TIER I → III (UNLOCKED)',
          description: 'Configured custom risk parameters and calibrated simulated paper portfolio.',
          status: 'unlocked',
          accent: 'primary',
        },
        {
          label: 'TIER IV • CURRENT',
          description: `Deployed with ${voiceProfile} voice profile and ${aggression}% debate aggression.`,
          status: 'current',
          accent: 'secondary',
        },
        {
          label: 'TIER V • MYTHIC QUANT (NEXT)',
          description: 'Unlocks autonomous cross-ticker debate moderation at 5,000 XP.',
          status: 'next',
          accent: 'outline',
        },
      ],
      portfolio: [
        { ticker: activeSymbol, pct: allocPrimary },
        { ticker: 'QQQ', pct: allocSecondary },
        { ticker: 'Cash', pct: allocCash },
      ],
    });

    navigate('theater');
  };

  return (
    <div className="min-h-screen w-full bg-surface flex flex-col">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 px-gutter-md lg:px-gutter-lg py-gutter-sm bg-surface/90 backdrop-blur-xl border-b border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('theater')}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">{activeSymbol} Theater</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">
            AI Character Roster &amp; Creator
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setCreatorOpen((prev) => !prev)}
            aria-expanded={creatorOpen}
            className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-lg shrink-0 hover:opacity-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Character Creator</span>
          </button>
          <button
            type="button"
            onClick={() => {
              pushToast(`Active stage roster deployed to ${activeSymbol} Theater`, 'primary');
              navigate('theater');
            }}
            className="px-gutter-md py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-lg shrink-0 hover:opacity-90 cursor-pointer"
          >
            Deploy to Stage
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg p-gutter-md lg:p-gutter-lg max-w-7xl mx-auto w-full">
        {/* Left/Main: Character Roster & Stage Entry Preview */}
        <section className={`${creatorOpen ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col gap-gutter-md`}>
          <div className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Active Roster ({characters.length} Agents)
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Click any role badge to cycle Presenter, Debate, Guest, or Standby on the {activeSymbol} chart.
              </p>
            </div>
          </div>

          {/* 8+ Character Roster Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {characters.map((agent) => {
              const borderCls =
                agent.accent === 'primary'
                  ? 'border-primary/60'
                  : agent.accent === 'secondary'
                    ? 'border-secondary/60'
                    : agent.accent === 'tertiary'
                      ? 'border-tertiary/60'
                      : agent.accent === 'gold'
                        ? 'border-fib-gold/60'
                        : 'border-outline-variant';

              const roleBadgeCls =
                agent.role === 'Presenter'
                  ? 'bg-primary text-on-primary'
                  : agent.role === 'Debate' && agent.accent === 'tertiary'
                    ? 'bg-tertiary-container text-on-tertiary-container'
                    : agent.role === 'Debate'
                      ? 'bg-secondary-container text-on-secondary-container'
                      : agent.role === 'Custom'
                        ? 'bg-surface-container-high text-fib-gold'
                        : 'bg-surface-container-high text-on-surface';

              const statColorCls =
                agent.accent === 'secondary'
                  ? 'text-secondary'
                  : agent.accent === 'tertiary'
                    ? 'text-tertiary'
                    : agent.accent === 'gold'
                      ? 'text-fib-gold'
                      : 'text-primary';

              return (
                <article
                  key={agent.id}
                  className={`rounded-lg bg-surface-container border ${borderCls} p-gutter-md flex items-center gap-gutter-md hover:bg-surface-container-high/70 transition-colors`}
                >
                  <button
                    type="button"
                    onClick={() => navigate('character', agent.id)}
                    className="w-16 h-20 rounded-md overflow-hidden bg-surface-dim shrink-0 cursor-pointer"
                  >
                    <ResilientImage
                      src={agent.avatarUrl}
                      alt={`${agent.name} AI`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => navigate('character', agent.id)}
                        className="font-title text-title-md text-on-surface hover:text-primary truncate cursor-pointer text-left"
                      >
                        {agent.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => cycleCharacterRole(agent.id)}
                        title="Click to cycle stage role"
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm shrink-0 cursor-pointer hover:opacity-85 ${roleBadgeCls}`}
                      >
                        {agent.role}
                      </button>
                    </div>
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      {agent.tier.replace('TIER', 'Tier')} • {agent.specialty}
                    </span>
                    <span className={`font-mono text-mono-sm tabular-nums ${statColorCls}`}>
                      {agent.summaryStat}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Seamless Stage Entry Preview */}
          <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-primary">NON-DISRUPTIVE STAGE ENTRY</span>
              <h3 className="font-title text-title-md text-on-surface">
                Characters step onto the {activeSymbol} candle floor
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Selected presenters walk into the right-side chart lane without resizing candles or blocking price action.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('character', 'fibonacci')}
              className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg shrink-0 hover:bg-surface-bright cursor-pointer"
            >
              View Evolution
            </button>
          </section>
        </section>

        {/* Right: Expandable AI Character Creator Panel */}
        {creatorOpen && (
          <aside className="lg:col-span-5 rounded-lg bg-surface-container border border-secondary/40 p-gutter-md flex flex-col gap-gutter-md h-fit">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label text-label-sm text-secondary">CUSTOM AGENT BUILDER</span>
                <h2 className="font-headline text-headline-md text-on-surface">Create AI Character</h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                Sim Only
              </span>
            </div>

            <form onSubmit={handleSaveCharacter} className="flex flex-col gap-gutter-md">
              {/* Avatar & Identity */}
              <div className="flex items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setAvatarIdx((i) => (i + 1) % AVATAR_PRESETS.length)}
                  title="Click to cycle character look"
                  className="relative w-16 h-20 rounded-md overflow-hidden border border-fib-gold shrink-0 cursor-pointer group"
                >
                  <ResilientImage
                    src={AVATAR_PRESETS[avatarIdx].url}
                    alt="Custom Avatar Preview"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-surface-dim/80 text-[10px] font-label text-on-surface text-center py-0.5">
                    Cycle
                  </span>
                </button>
                <div className="flex-1 flex flex-col gap-gutter-xs">
                  <label htmlFor="agent-name" className="font-label text-label-sm text-on-surface-variant">
                    Agent Name
                  </label>
                  <input
                    id="agent-name"
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
              </div>

              {/* Personality & Voice */}
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="agent-personality" className="font-label text-label-sm text-on-surface-variant">
                    Personality
                  </label>
                  <select
                    id="agent-personality"
                    value={personality}
                    onChange={(e) => setPersonality(e.target.value)}
                    className="rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface"
                  >
                    <option>Sharp Quant</option>
                    <option>Contrarian Skeptic</option>
                    <option>Calm Risk Guard</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="agent-voice" className="font-label text-label-sm text-on-surface-variant">
                    Voice Profile
                  </label>
                  <select
                    id="agent-voice"
                    value={voiceProfile}
                    onChange={(e) => setVoiceProfile(e.target.value)}
                    className="rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface"
                  >
                    <option>Studio Alto</option>
                    <option>Crisp Baritone</option>
                    <option>Synthetic Neutral</option>
                  </select>
                </div>
              </div>

              {/* Risk, Aggression Sliders */}
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-sm text-on-surface">Risk Tolerance</span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">{riskTolerance}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={riskTolerance}
                    onChange={(e) => setRiskTolerance(Number(e.target.value))}
                    aria-label="Risk Tolerance"
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-sm text-on-surface">Debate Aggression</span>
                    <span className="font-mono text-mono-sm text-secondary tabular-nums">{aggression}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={aggression}
                    onChange={(e) => setAggression(Number(e.target.value))}
                    aria-label="Debate Aggression"
                    className="w-full accent-secondary cursor-pointer"
                  />
                </div>
              </div>

              {/* Strategy & Simulated Portfolio */}
              <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-on-surface">
                    Simulated Portfolio ($100K Paper)
                  </span>
                  <span className="font-mono text-mono-sm text-fib-gold tabular-nums">Demo</span>
                </div>
                <div className="flex flex-wrap gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setAllocPrimary((v) => (v >= 60 ? 25 : v + 5))}
                    className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-mono text-mono-sm cursor-pointer tabular-nums"
                  >
                    {activeSymbol} {allocPrimary}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllocSecondary((v) => (v >= 40 ? 15 : v + 5))}
                    className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-mono text-mono-sm cursor-pointer tabular-nums"
                  >
                    QQQ {allocSecondary}%
                  </button>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-mono text-mono-sm tabular-nums">
                    Cash {allocCash}%
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
              >
                Save &amp; Enter Chart Stage
              </button>
            </form>
          </aside>
        )}
      </main>
    </div>
  );
};
