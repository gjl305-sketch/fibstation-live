export type AppRoute =
  | 'theater'
  | 'rooms'
  | 'roster'
  | 'character'
  | 'studio'
  | 'distribution'
  | 'chat'
  | 'media'
  | 'broadcast'
  | 'poll'
  | 'profile'
  | 'settings';

export type Timeframe = '1m' | '5m' | '15m' | '1H' | '4H';

export type AgentRole = 'Presenter' | 'Debate' | 'Guest' | 'Standby' | 'Custom';

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isBreakout?: boolean;
}

export interface FibLevel {
  ratio: string;
  price: number;
  label: string;
  color: string;
}

export interface MarketRoom {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
  category: 'Momentum Gainers' | 'Biggest Losers' | 'Options Analysis' | 'Long-Term';
  badgeLabel: string;
  badgeTone: 'primary' | 'tertiary' | 'secondary' | 'neutral';
  viewers: number;
  level: number;
  hostsSummary: string;
  mobileHostsSummary: string;
  bullishPct: number;
  pivotPrice: number;
  resistancePrice: number;
  supportPrice: number;
}

export interface EvolutionStage {
  label: string;
  description: string;
  status: 'unlocked' | 'current' | 'next';
  accent: 'primary' | 'secondary' | 'outline';
}

export interface AICharacter {
  id: string;
  name: string;
  avatarUrl: string;
  role: AgentRole;
  tier: string;
  specialty: string;
  summaryStat: string;
  accent: 'primary' | 'secondary' | 'tertiary' | 'gold' | 'neutral';
  personality: string;
  voiceProfile: string;
  riskTolerance: number;
  aggression: number;
  focusLine: string;
  bio: string;
  reputation: string;
  xpCurrent: number;
  xpTarget: number;
  nextTierTitle: string;
  return90d: string;
  verifiedCallsPct: string;
  simSharpe: string;
  maxDrawdown: string;
  equityPoints: number[];
  achievements: Array<{ label: string; tone: 'primary' | 'secondary' | 'gold' }>;
  evolution: EvolutionStage[];
  portfolio: Array<{ ticker: string; pct: number }>;
  isCustom?: boolean;
}

export interface DebateLine {
  agentId: string;
  agentName: string;
  focus: string;
  quote: string;
}

export interface ChatMessage {
  id: string;
  author: string;
  handle: string;
  avatarUrl: string;
  badge: 'HUMAN' | 'AI HOST' | 'AI';
  timestamp: string;
  text: string;
  mention?: string;
}

export interface ModerationItem {
  id: string;
  handle: string;
  text: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  tone: 'bullish' | 'bearish';
}

export interface PollChallenge {
  id: string;
  title: string;
  context: string;
  rewardCoins: number;
  options: PollOption[];
  votedOptionId: string | null;
}

export interface MediaClip {
  id: string;
  title: string;
  description: string;
  category: 'Forecasts' | 'AI Analysis' | 'Education';
  badgeLabel: string;
  badgeTone: 'primary' | 'secondary' | 'gold';
  duration: string;
  author: string;
  authorAvatar: string;
  timeAgo: string;
  views: string;
  thumbnailUrl: string;
  featured?: boolean;
  likes: number;
  liked?: boolean;
  keyTimestampNote: string;
}

export interface BroadcastChannel {
  id: string;
  name: string;
  handle: string;
  status: 'Connected' | 'Standby' | 'Not Linked';
  ingestProtocol: string;
  viewers: number;
}

export interface ProviderInfo {
  id: string;
  name: string;
  description: string;
  configured: boolean;
}

export interface AuthUser {
  provider: string;
  id: string;
  email: string | null;
  name: string | null;
  picture: string | null;
}

export interface AppSettings {
  showAiAvatar: boolean;
  voiceCommentary: boolean;
  floatingReactions: boolean;
  reducedMotion: boolean;
  streamQuality: 'Auto HD' | '1080p60' | '720p30';
  aiProviderId: string;
  marketProviderId: string;
}

export interface UserProfileState {
  name: string;
  handle: string;
  bio: string;
  avatarUrl: string;
  fibCoins: number;
  badges: number;
  followers: string;
  accuracyPct: number;
  streakDays: number;
  rank: number;
  googleConnected: boolean;
  facebookConnected: boolean;
  followedTickers: string[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'primary' | 'secondary' | 'tertiary';
}
