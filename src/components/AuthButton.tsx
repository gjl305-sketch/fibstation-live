import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ResilientImage } from './ResilientImage';

/**
 * Sign-on control rendered in the app shell's top-right corner.
 * Signed out: one button per configured OAuth provider (Google today).
 * Signed in: avatar + name + sign-out.
 */
export const AuthButton: React.FC = () => {
  const { user, loading, providers, signIn, signOut } = useAuth();

  if (loading) return null;

  const shellCls =
    'pointer-events-auto flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container/85 backdrop-blur-xl px-3 py-1.5 shadow-lg';

  if (user) {
    return (
      <div className={shellCls} aria-label="Signed in">
        <ResilientImage
          src={user.picture || ''}
          alt={user.name || user.email || 'Account'}
          fallbackLabel={user.name || user.email || 'FS'}
          className="w-7 h-7 rounded-full object-cover shrink-0"
        />
        <span className="font-label text-label-sm text-on-surface max-w-[10rem] truncate">
          {user.name || user.email || 'Signed in'}
        </span>
        <button
          type="button"
          onClick={() => void signOut()}
          className="font-label text-label-sm text-primary cursor-pointer hover:underline"
        >
          Sign out
        </button>
      </div>
    );
  }

  const configured = providers.filter((p) => p.configured);
  if (configured.length === 0) {
    return (
      <div className={shellCls} title="Set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET on the server to enable sign-on">
        <span className="font-label text-label-sm text-on-surface-variant">Sign-on not configured</span>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto flex items-center gap-2">
      {configured.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => signIn(p.id)}
          className={`${shellCls} cursor-pointer font-label text-label-sm text-on-surface hover:bg-surface-container-high`}
        >
          <span className="material-symbols-outlined text-[18px]">account_circle</span>
          Sign in with {p.name}
        </button>
      ))}
    </div>
  );
};
