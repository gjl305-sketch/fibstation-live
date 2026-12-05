import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export const UserProfileView: React.FC = () => {
  const {
    activeRoom,
    rooms,
    userProfile,
    updateUserProfile,
    selectRoom,
    toggleFollowTicker,
    navigate,
    pushToast,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(userProfile.name);
  const [bioDraft, setBioDraft] = useState(userProfile.bio);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: nameDraft.trim() || userProfile.name,
      bio: bioDraft.trim() || userProfile.bio,
    });
    setEditing(false);
    pushToast('Profile updated', 'primary');
  };

  const handleCopyReferral = async () => {
    const link = `${window.location.origin}/?ref=${userProfile.handle.replace('@', '')}&room=${activeRoom.symbol}`;
    try {
      await navigator.clipboard.writeText(link);
      pushToast('Referral link copied to clipboard', 'secondary');
    } catch {
      pushToast(`Referral link ready: ${link}`, 'secondary');
    }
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
            <span className="font-title text-title-md text-on-surface">Social Identity</span>
            <span className="font-label text-label-sm text-primary">
              {activeRoom.symbol} Context Preserved
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('settings')}
          aria-label="Open Settings"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant text-on-surface hover:bg-surface-bright cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            settings
          </span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto flex flex-col gap-gutter-md px-gutter-md pt-gutter-md">
        {/* Public Profile Hero */}
        <section className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <ResilientImage
                src={userProfile.avatarUrl}
                alt={userProfile.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-primary shrink-0"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-gutter-xs flex-wrap">
                  <h1 className="font-headline text-headline-md text-on-surface">{userProfile.name}</h1>
                  <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
                    HUMAN
                  </span>
                </div>
                <span className="font-body text-body-md text-on-surface-variant">
                  {userProfile.handle} • {userProfile.bio}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="px-gutter-sm py-1 rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-bright cursor-pointer shrink-0"
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editing && (
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-2 border-t border-outline-variant/50">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                aria-label="Display Name"
                className="rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface"
              />
              <input
                type="text"
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                aria-label="Analyst Bio"
                className="rounded-md bg-surface-container-high border border-outline-variant px-gutter-sm py-gutter-xs text-body-md text-on-surface"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-sm cursor-pointer"
              >
                Save Identity
              </button>
            </form>
          )}

          <div className="grid grid-cols-3 gap-gutter-sm pt-2 border-t border-outline-variant/50">
            <div className="flex flex-col">
              <span className="font-mono text-mono-lg text-fib-gold tabular-nums">
                {userProfile.fibCoins.toLocaleString()}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Fib Coins</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                {userProfile.badges}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Badges</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-mono-lg text-primary tabular-nums">
                {userProfile.followers}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Followers</span>
            </div>
          </div>
        </section>

        {/* Free Social Account */}
        <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Free Social Account</h2>
            <span className="font-label text-label-sm text-on-surface-variant">Local Session Mode</span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                const next = !userProfile.googleConnected;
                updateUserProfile({ googleConnected: next });
                pushToast(
                  next ? 'Google profile link preview enabled (local session)' : 'Google link disabled',
                  'primary'
                );
              }}
              className={`py-gutter-sm px-gutter-md rounded-full bg-surface-container-high border font-label text-label-lg flex items-center justify-center gap-1 cursor-pointer ${
                userProfile.googleConnected
                  ? 'border-primary/60 text-on-surface'
                  : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  userProfile.googleConnected ? 'text-primary' : ''
                }`}
                aria-hidden="true"
              >
                {userProfile.googleConnected ? 'check_circle' : 'link'}
              </span>
              <span>Google</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !userProfile.facebookConnected;
                updateUserProfile({ facebookConnected: next });
                pushToast(
                  next ? 'Facebook profile link preview enabled (local session)' : 'Facebook link disabled',
                  'secondary'
                );
              }}
              className={`py-gutter-sm px-gutter-md rounded-full bg-surface-container-high border font-label text-label-lg flex items-center justify-center gap-1 cursor-pointer ${
                userProfile.facebookConnected
                  ? 'border-secondary/60 text-on-surface'
                  : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  userProfile.facebookConnected ? 'text-secondary' : ''
                }`}
                aria-hidden="true"
              >
                {userProfile.facebookConnected ? 'check_circle' : 'link'}
              </span>
              <span>Facebook</span>
            </button>
          </div>
        </section>

        {/* Followed Tickers */}
        <section className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Followed Tickers</h2>
            <span className="font-label text-label-sm text-on-surface-variant">Click to open room</span>
          </div>
          <div className="flex flex-wrap gap-gutter-xs">
            {rooms.map((room) => {
              const followed = userProfile.followedTickers.includes(room.symbol);
              const isCurrent = room.symbol === activeRoom.symbol;
              if (!followed) return null;
              return (
                <button
                  key={room.symbol}
                  type="button"
                  onClick={() => selectRoom(room.symbol, true)}
                  className={`px-gutter-md py-1 rounded-full font-label text-label-sm tabular-nums cursor-pointer ${
                    isCurrent
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary/60'
                  }`}
                >
                  {room.symbol} {room.changePct >= 0 ? '+' : ''}
                  {room.changePct.toFixed(1)}%
                </button>
              );
            })}
            {rooms
              .filter((r) => !userProfile.followedTickers.includes(r.symbol))
              .map((room) => (
                <button
                  key={room.symbol}
                  type="button"
                  onClick={() => toggleFollowTicker(room.symbol)}
                  className="px-gutter-sm py-1 rounded-full bg-surface-container border border-dashed border-outline text-on-surface-variant hover:text-on-surface font-label text-label-sm cursor-pointer"
                >
                  + {room.symbol}
                </button>
              ))}
          </div>
        </section>

        {/* Shareable Commentary & Referral / Trial */}
        <section className="rounded-lg bg-surface-container-low border border-secondary/40 p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Invite &amp; Pro Trial</h2>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
              14-Day Trial
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Share your {activeRoom.symbol} Level 4 chart snapshots and invite friends to unlock bonus demo Fib Coins.
          </p>
          <button
            type="button"
            onClick={handleCopyReferral}
            className="w-full py-gutter-sm rounded-full bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 cursor-pointer"
          >
            Copy Referral Link
          </button>
        </section>
      </main>
    </div>
  );
};
