import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  type AICharacter,
  type AgentRole,
  type AppRoute,
  type AppSettings,
  type BroadcastChannel,
  type Candle,
  type ChatMessage,
  type DebateLine,
  type FibLevel,
  type MarketRoom,
  type MediaClip,
  type ModerationItem,
  type PollChallenge,
  type ProviderInfo,
  type Timeframe,
  type ToastItem,
  type UserProfileState,
} from '../types';
import {
  INITIAL_BROADCAST_CHANNELS,
  INITIAL_CHARACTERS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_DEBATE,
  INITIAL_MEDIA_CLIPS,
  INITIAL_MODERATION_QUEUE,
  INITIAL_POLLS,
  INITIAL_ROOMS,
  INITIAL_USER_PROFILE,
} from '../data/initialData';
import { STITCH_ASSETS } from '../data/assets';

interface PinnedQuestion {
  handle: string;
  question: string;
  answer: string;
  answeredBy: string;
  timestamp: string;
}

interface FloatingReaction {
  id: string;
  label: string;
  tone: 'primary' | 'bearish' | 'gold';
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute, characterId?: string) => void;
  bubbleUniverseOpen: boolean;
  setBubbleUniverseOpen: (open: boolean) => void;

  // Market & Chart
  rooms: MarketRoom[];
  activeSymbol: string;
  activeRoom: MarketRoom;
  selectRoom: (symbol: string, goToTheater?: boolean) => void;
  timeframe: Timeframe;
  setTimeframe: (tf: Timeframe) => void;
  candles: Candle[];
  fibLevels: FibLevel[];
  chartLoading: boolean;
  marketProviderName: string;

  // Theater UI controls
  cleanChart: boolean;
  setCleanChart: React.Dispatch<React.SetStateAction<boolean>>;
  reactions: FloatingReaction[];
  reactionCounts: { likes: number; dislikes: number; fires: number };
  triggerReaction: (type: 'like' | 'dislike' | 'fire') => void;

  // AI Characters & Debate
  characters: AICharacter[];
  selectedCharacterId: string;
  setSelectedCharacterId: (id: string) => void;
  cycleCharacterRole: (id: string) => void;
  saveCustomCharacter: (char: Omit<AICharacter, 'id'> & { id?: string }) => AICharacter;
  summonCharacterToStage: (id: string) => void;
  awardCharacterXp: (id: string, delta: number) => void;
  debateLines: DebateLine[];
  debateLoading: boolean;
  debateError: string | null;
  activeAiMeta: { provider: string; model: string };
  refreshLiveDebate: (topic?: string) => Promise<void>;

  // Chat & Pinned Q&A & AI Host Sponsor
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => Promise<void>;
  pinnedQuestion: PinnedQuestion;
  askAiPresenter: (question: string, agentName?: string) => Promise<void>;
  askLoading: boolean;
  aiHostProgress: { current: number; target: number; sponsors: number; activated: boolean };
  sponsorAiHost: (coins?: number) => void;

  // Polls & Quizzes
  polls: PollChallenge[];
  activePollIndex: number;
  setActivePollIndex: (index: number) => void;
  voteOnPoll: (pollId: string, optionId: string) => void;
  pollCountdown: number;

  // Creator Studio & Distribution
  studioOnAir: boolean;
  setStudioOnAir: React.Dispatch<React.SetStateAction<boolean>>;
  studioMic: boolean;
  setStudioMic: React.Dispatch<React.SetStateAction<boolean>>;
  studioCamera: boolean;
  setStudioCamera: React.Dispatch<React.SetStateAction<boolean>>;
  studioShareChart: boolean;
  setStudioShareChart: React.Dispatch<React.SetStateAction<boolean>>;
  studioRecording: boolean;
  setStudioRecording: React.Dispatch<React.SetStateAction<boolean>>;
  studioRecSeconds: number;
  studioStageAgents: string[];
  toggleStudioStageAgent: (agentId: string) => void;
  moderationQueue: ModerationItem[];
  pinModerationItem: (id: string) => void;
  allowModerationItem: (id: string) => void;
  channels: BroadcastChannel[];
  toggleChannelStatus: (id: string) => void;
  simulcastActive: boolean;
  toggleSimulcast: () => void;

  // Media Clips
  mediaClips: MediaClip[];
  toggleClipLike: (id: string) => void;
  activeReplayClip: MediaClip | null;
  setActiveReplayClip: (clip: MediaClip | null) => void;

  // User Profile & Settings & Providers
  userProfile: UserProfileState;
  updateUserProfile: (patch: Partial<UserProfileState>) => void;
  toggleFollowTicker: (symbol: string) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  availableAiProviders: ProviderInfo[];
  availableMarketProviders: ProviderInfo[];

  // Toasts
  toasts: ToastItem[];
  pushToast: (message: string, tone?: 'primary' | 'secondary' | 'tertiary') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const FALLBACK_CANDLES: Candle[] = [
  { time: '13:45', open: 140.42, high: 141.18, low: 140.15, close: 140.98, volume: 420000 },
  { time: '13:50', open: 140.98, high: 141.25, low: 140.52, close: 140.72, volume: 310000 },
  { time: '13:55', open: 140.72, high: 141.58, low: 140.61, close: 141.44, volume: 510000 },
  { time: '14:00', open: 141.44, high: 141.95, low: 141.22, close: 141.84, volume: 480000 },
  { time: '14:05', open: 141.84, high: 141.92, low: 141.15, close: 141.42, volume: 340000 },
  { time: '14:10', open: 141.42, high: 142.26, low: 141.36, close: 142.14, volume: 590000 },
  { time: '14:15', open: 142.14, high: 142.28, low: 141.78, close: 141.92, volume: 320000 },
  { time: '14:20', open: 141.92, high: 142.58, low: 141.82, close: 142.45, volume: 640000 },
  { time: '14:25', open: 142.45, high: 143.32, low: 142.18, close: 142.84, volume: 1180000, isBreakout: true },
];

const FALLBACK_FIBS: FibLevel[] = [
  { ratio: '1.000', price: 144.9, label: 'Resistance', color: '#CEBDFF' },
  { ratio: '0.786', price: 142.8, label: 'Breakout Pivot', color: '#4EDEA3' },
  { ratio: '0.618', price: 141.2, label: 'Golden Support', color: '#A8ABB7' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>('theater');
  const [bubbleUniverseOpen, setBubbleUniverseOpen] = useState(false);

  const [rooms, setRooms] = useState<MarketRoom[]>(INITIAL_ROOMS);
  const [activeSymbol, setActiveSymbol] = useState<string>('NVDA');
  const [timeframe, setTimeframe] = useState<Timeframe>('5m');
  const [candles, setCandles] = useState<Candle[]>(FALLBACK_CANDLES);
  const [fibLevels, setFibLevels] = useState<FibLevel[]>(FALLBACK_FIBS);
  const [chartLoading, setChartLoading] = useState(false);
  const [marketProviderName, setMarketProviderName] = useState('Fib Station Realtime Feed');

  const [cleanChart, setCleanChart] = useState(false);
  const [reactions, setReactions] = useState<FloatingReaction[]>([
    { id: 'init-1', label: '+1 Bullish', tone: 'primary' },
  ]);
  const [reactionCounts, setReactionCounts] = useState({ likes: 1204, dislikes: 84, fires: 640 });

  const [characters, setCharacters] = useState<AICharacter[]>(INITIAL_CHARACTERS);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>('fibonacci');
  const [debateLines, setDebateLines] = useState<DebateLine[]>(INITIAL_DEBATE);
  const [debateLoading, setDebateLoading] = useState(false);
  const [debateError, setDebateError] = useState<string | null>(null);
  const [activeAiMeta, setActiveAiMeta] = useState({ provider: 'gemini', model: 'gemini-4-hydrogen' });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [pinnedQuestion, setPinnedQuestion] = useState<PinnedQuestion>({
    handle: '@SarahTrades',
    question: 'Are dark-pool prints clustering above $143.00?',
    answer: 'Yes—three blocks totaling 420K shares cleared at $143.15 in the last 8 minutes.',
    answeredBy: 'Aria-4',
    timestamp: '14:22',
  });
  const [askLoading, setAskLoading] = useState(false);
  const [aiHostProgress, setAiHostProgress] = useState({
    current: 820,
    target: 1000,
    sponsors: 15,
    activated: false,
  });

  const [polls, setPolls] = useState<PollChallenge[]>(INITIAL_POLLS);
  const [activePollIndex, setActivePollIndex] = useState(0);
  const [pollCountdown, setPollCountdown] = useState(134); // 02:14

  const [studioOnAir, setStudioOnAir] = useState(true);
  const [studioMic, setStudioMic] = useState(true);
  const [studioCamera, setStudioCamera] = useState(true);
  const [studioShareChart, setStudioShareChart] = useState(true);
  const [studioRecording, setStudioRecording] = useState(true);
  const [studioRecSeconds, setStudioRecSeconds] = useState(24 * 60 + 18); // 00:24:18
  const [studioStageAgents, setStudioStageAgents] = useState<string[]>(['fibonacci', 'oracle']);
  const [moderationQueue, setModerationQueue] = useState<ModerationItem[]>(INITIAL_MODERATION_QUEUE);
  const [channels, setChannels] = useState<BroadcastChannel[]>(INITIAL_BROADCAST_CHANNELS);
  const [simulcastActive, setSimulcastActive] = useState(false);

  const [mediaClips, setMediaClips] = useState<MediaClip[]>(INITIAL_MEDIA_CLIPS);
  const [activeReplayClip, setActiveReplayClip] = useState<MediaClip | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfileState>(INITIAL_USER_PROFILE);
  const [settings, setSettings] = useState<AppSettings>({
    showAiAvatar: true,
    voiceCommentary: true,
    floatingReactions: true,
    reducedMotion: false,
    streamQuality: 'Auto HD',
    aiProviderId: 'gemini',
    marketProviderId: 'fib-realtime-sim',
  });

  const [availableAiProviders, setAvailableAiProviders] = useState<ProviderInfo[]>([
    {
      id: 'gemini',
      name: 'Gemini 4 Flash (Server-Side)',
      description: 'Google GenAI server-side provider powering real-time multi-agent chart debates & Q&A.',
      configured: true,
    },
    {
      id: 'openai-compatible',
      name: 'OpenAI-Compatible Endpoint',
      description: 'Provider-agnostic adapter for OpenAI, Anthropic proxies, vLLM, or Ollama via server env.',
      configured: false,
    },
    {
      id: 'local-quant-engine',
      name: 'Local Quant Heuristic Engine',
      description: 'Zero-latency deterministic technical analysis engine (offline / no external LLM required).',
      configured: true,
    },
  ]);

  const [availableMarketProviders, setAvailableMarketProviders] = useState<ProviderInfo[]>([
    {
      id: 'fib-realtime-sim',
      name: 'Fib Station Realtime Feed',
      description: 'Low-latency OHLCV & Fibonacci level stream with multi-timeframe synthesis.',
      configured: true,
    },
    {
      id: 'custom-rest-adapter',
      name: 'Custom Market REST Adapter',
      description: 'Provider-agnostic external market feed configured via server environment variables.',
      configured: false,
    },
  ]);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, tone: 'primary' | 'secondary' | 'tertiary' = 'primary') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.symbol === activeSymbol) ?? rooms[0],
    [rooms, activeSymbol]
  );

  // Sync reduced motion class on document root
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
  }, [settings.reducedMotion]);

  // Discover backend providers on mount
  useEffect(() => {
    fetch('/api/providers')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.aiProviders)) setAvailableAiProviders(data.aiProviders);
        if (Array.isArray(data.marketProviders)) setAvailableMarketProviders(data.marketProviders);
      })
      .catch(() => {
        // Keep defaults if offline
      });
  }, []);

  // Load market rooms from active market provider
  useEffect(() => {
    fetch(`/api/market/rooms?provider=${encodeURIComponent(settings.marketProviderId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.rooms?.length) {
          setRooms(data.rooms);
          if (data.providerName) setMarketProviderName(data.providerName);
        }
      })
      .catch(() => {
        // Keep current rooms
      });
  }, [settings.marketProviderId]);

  // Load chart candles when symbol, timeframe, or market provider changes
  useEffect(() => {
    let cancelled = false;
    setChartLoading(true);
    fetch(
      `/api/market/candles/${encodeURIComponent(activeSymbol)}?timeframe=${encodeURIComponent(
        timeframe
      )}&provider=${encodeURIComponent(settings.marketProviderId)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.candles)) setCandles(data.candles);
        if (Array.isArray(data.fibLevels)) setFibLevels(data.fibLevels);
        if (data.providerName) setMarketProviderName(data.providerName);
      })
      .catch(() => {
        // Keep current chart
      })
      .finally(() => {
        if (!cancelled) setChartLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSymbol, timeframe, settings.marketProviderId]);

  // Subtle live market tick simulation on the active breakout candle
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCandles((prev) => {
        if (prev.length === 0) return prev;
        const copy = [...prev];
        const last = { ...copy[copy.length - 1] };
        const step = (Math.random() - 0.47) * (last.close * 0.0011);
        const nextClose = Number((last.close + step).toFixed(2));
        last.close = nextClose;
        last.high = Number(Math.max(last.high, nextClose).toFixed(2));
        last.low = Number(Math.min(last.low, nextClose).toFixed(2));
        last.volume += Math.round(Math.random() * 14000);
        copy[copy.length - 1] = last;
        return copy;
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  // Sync latest candle close back into activeRoom price display
  useEffect(() => {
    if (candles.length === 0) return;
    const latestClose = candles[candles.length - 1].close;
    setRooms((prev) =>
      prev.map((r) => (r.symbol === activeSymbol ? { ...r, price: latestClose } : r))
    );
  }, [candles, activeSymbol]);

  // Poll countdown timer + Studio REC timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      setPollCountdown((sec) => (sec > 0 ? sec - 1 : 180));
      setStudioRecSeconds((sec) => (studioRecording && studioOnAir ? sec + 1 : sec));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [studioRecording, studioOnAir]);

  const navigate = useCallback((next: AppRoute, characterId?: string) => {
    if (characterId) setSelectedCharacterId(characterId);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectRoom = useCallback(
    (symbol: string, goToTheater = true) => {
      const target = rooms.find((r) => r.symbol === symbol);
      if (!target) return;
      setActiveSymbol(symbol);
      setBubbleUniverseOpen(false);
      // Update debate lines contextually for newly entered room
      setDebateLines([
        {
          agentId: 'fibonacci',
          agentName: 'Fibonacci',
          focus: 'Breakout',
          quote: `0.786 Fib at $${target.pivotPrice.toFixed(2)} is the pivot for ${target.symbol}—watching $${target.resistancePrice.toFixed(2)}.`,
        },
        {
          agentId: 'oracle',
          agentName: 'Oracle',
          focus: 'Catalyst',
          quote: `Tape leads headlines on ${target.symbol}—watch if institutional flow confirms.`,
        },
        {
          agentId: 'vanguard',
          agentName: 'Vanguard',
          focus: 'Risk',
          quote: `Invalidation sits near $${target.supportPrice.toFixed(2)}; size positions for 1.8% ATR.`,
        },
      ]);
      if (goToTheater) {
        setRoute('theater');
      }
      pushToast(`Entered ${target.symbol} Level ${target.level} Living Chart`, 'primary');
    },
    [rooms, pushToast]
  );

  const speakCommentary = useCallback(
    (text: string) => {
      if (!settings.voiceCommentary || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore browser speech synthesis restrictions
      }
    },
    [settings.voiceCommentary]
  );

  const triggerReaction = useCallback(
    (type: 'like' | 'dislike' | 'fire') => {
      setReactionCounts((prev) => ({
        likes: prev.likes + (type === 'like' ? 1 : 0),
        dislikes: prev.dislikes + (type === 'dislike' ? 1 : 0),
        fires: prev.fires + (type === 'fire' ? 1 : 0),
      }));
      if (!settings.floatingReactions) return;
      const label = type === 'like' ? '+1 Bullish' : type === 'dislike' ? '+1 Bearish' : 'Momentum Surge';
      const tone = type === 'like' ? 'primary' : type === 'dislike' ? 'bearish' : 'gold';
      const id = `react-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setReactions((prev) => [...prev.slice(-3), { id, label, tone }]);
      window.setTimeout(() => {
        setReactions((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
      }, 1850);
    },
    [settings.floatingReactions]
  );

  const cycleCharacterRole = useCallback(
    (id: string) => {
      const order: AgentRole[] = ['Presenter', 'Debate', 'Guest', 'Standby'];
      setCharacters((prev) =>
        prev.map((ch) => {
          if (ch.id !== id) return ch;
          const idx = order.indexOf(ch.role);
          const nextRole = order[(idx + 1) % order.length];
          return { ...ch, role: nextRole };
        })
      );
    },
    []
  );

  const summonCharacterToStage = useCallback(
    (id: string) => {
      const target = characters.find((c) => c.id === id);
      if (!target) return;
      setCharacters((prev) =>
        prev.map((c) => (c.id === id ? { ...c, role: 'Presenter' } : c))
      );
      setStudioStageAgents((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setRoute('theater');
      pushToast(`${target.name} stepped onto the ${activeSymbol} candle stage`, 'primary');
    },
    [characters, activeSymbol, pushToast]
  );

  const saveCustomCharacter = useCallback(
    (input: Omit<AICharacter, 'id'> & { id?: string }): AICharacter => {
      const existingIndex = characters.findIndex(
        (c) => (input.id && c.id === input.id) || c.name.toLowerCase() === input.name.trim().toLowerCase()
      );
      const saved: AICharacter = {
        ...input,
        id:
          existingIndex >= 0
            ? characters[existingIndex].id
            : `custom-${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
        isCustom: true,
      };
      setCharacters((prev) => {
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = saved;
          return next;
        }
        return [...prev, saved];
      });
      setSelectedCharacterId(saved.id);
      setStudioStageAgents((prev) => (prev.includes(saved.id) ? prev : [...prev, saved.id]));
      pushToast(`${saved.name} deployed to the ${activeSymbol} stage`, 'secondary');
      return saved;
    },
    [characters, activeSymbol, pushToast]
  );

  const awardCharacterXp = useCallback(
    (id: string, delta: number) => {
      setCharacters((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const nextXp = Math.min(c.xpTarget, c.xpCurrent + delta);
          return { ...c, xpCurrent: nextXp };
        })
      );
      pushToast(`+${delta} XP logged from verified simulated call`, 'primary');
    },
    [pushToast]
  );

  const refreshLiveDebate = useCallback(
    async (topic?: string) => {
      setDebateLoading(true);
      setDebateError(null);
      try {
        const stageCast = characters
          .filter((c) => c.role === 'Presenter' || c.role === 'Debate' || c.role === 'Custom')
          .slice(0, 3);
        const selectedAgents = stageCast.length >= 2 ? stageCast : characters.slice(0, 3);

        const res = await fetch('/api/ai/debate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            providerId: settings.aiProviderId,
            symbol: activeRoom.symbol,
            price: activeRoom.price,
            changePct: activeRoom.changePct,
            timeframe,
            fibPivot: fibLevels[1]?.price ?? activeRoom.pivotPrice,
            fibResistance: fibLevels[0]?.price ?? activeRoom.resistancePrice,
            fibSupport: fibLevels[2]?.price ?? activeRoom.supportPrice,
            topic,
            agents: selectedAgents.map((a) => ({
              id: a.id,
              name: a.name,
              specialty: a.specialty,
              personality: a.personality,
              riskTolerance: a.riskTolerance,
              aggression: a.aggression,
            })),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `AI provider error (${res.status})`);
        }
        if (Array.isArray(data.lines) && data.lines.length > 0) {
          setDebateLines(data.lines);
          setActiveAiMeta({ provider: data.provider || settings.aiProviderId, model: data.model || 'live' });
          const first = data.lines[0];
          if (first) {
            speakCommentary(`${first.agentName} says: ${first.quote}`);
          }
          pushToast(`Live debate updated via ${data.provider || settings.aiProviderId}`, 'secondary');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to generate AI debate';
        setDebateError(msg);
        pushToast(msg, 'tertiary');
      } finally {
        setDebateLoading(false);
      }
    },
    [characters, settings.aiProviderId, activeRoom, timeframe, fibLevels, speakCommentary, pushToast]
  );

  const askAiPresenter = useCallback(
    async (question: string, agentName = 'Aria-4') => {
      const trimmed = question.trim();
      if (!trimmed) return;
      setAskLoading(true);
      try {
        const res = await fetch('/api/ai/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            providerId: settings.aiProviderId,
            symbol: activeRoom.symbol,
            price: activeRoom.price,
            changePct: activeRoom.changePct,
            timeframe,
            fibPivot: fibLevels[1]?.price ?? activeRoom.pivotPrice,
            question: trimmed,
            agentName,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `AI Q&A error (${res.status})`);
        }
        const now = new Date().toTimeString().slice(0, 5);
        setPinnedQuestion({
          handle: userProfile.handle,
          question: trimmed,
          answer: data.answer,
          answeredBy: data.agentName || agentName,
          timestamp: now,
        });
        setChatMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            author: data.agentName || agentName,
            handle: '@Aria4_AI',
            avatarUrl: STITCH_ASSETS.aiAria,
            badge: 'AI HOST',
            timestamp: now,
            mention: userProfile.handle,
            text: data.answer,
          },
        ]);
        speakCommentary(data.answer);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'AI presenter could not answer';
        pushToast(msg, 'tertiary');
      } finally {
        setAskLoading(false);
      }
    },
    [settings.aiProviderId, activeRoom, timeframe, fibLevels, userProfile.handle, speakCommentary, pushToast]
  );

  const sendChatMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const now = new Date().toTimeString().slice(0, 5);
      const mentionMatch = trimmed.match(/^(@\w+)/);
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        author: userProfile.name,
        handle: userProfile.handle,
        avatarUrl: userProfile.avatarUrl,
        badge: 'HUMAN',
        timestamp: now,
        mention: mentionMatch?.[1],
        text: mentionMatch ? trimmed.slice(mentionMatch[1].length).trim() : trimmed,
      };
      setChatMessages((prev) => [...prev, newMsg]);

      // If viewer addresses Aria-4 or asks a direct question with ?, trigger live AI presenter reply
      if (/@aria/i.test(trimmed) || /@fib/i.test(trimmed) || trimmed.endsWith('?')) {
        const targetAgent = /@fib/i.test(trimmed) ? 'Fibonacci' : 'Aria-4';
        await askAiPresenter(trimmed, targetAgent);
      }
    },
    [userProfile, askAiPresenter]
  );

  const sponsorAiHost = useCallback(
    (coins = 50) => {
      if (userProfile.fibCoins < coins) {
        pushToast('Not enough demo Fib Coins to sponsor', 'tertiary');
        return;
      }
      setUserProfile((prev) => ({ ...prev, fibCoins: prev.fibCoins - coins }));
      setAiHostProgress((prev) => {
        const nextCurrent = Math.min(prev.target, prev.current + coins);
        const activated = nextCurrent >= prev.target;
        return {
          ...prev,
          current: nextCurrent,
          sponsors: prev.sponsors + 1,
          activated,
        };
      });
      pushToast(`Sponsored Aria-4 with ${coins} demo Fib Coins`, 'secondary');
    },
    [userProfile.fibCoins, pushToast]
  );

  const voteOnPoll = useCallback(
    (pollId: string, optionId: string) => {
      let earned = 0;
      setPolls((prev) =>
        prev.map((poll) => {
          if (poll.id !== pollId) return poll;
          const alreadyVoted = poll.votedOptionId !== null;
          if (!alreadyVoted) earned = poll.rewardCoins;
          return {
            ...poll,
            votedOptionId: optionId,
            options: poll.options.map((opt) => {
              let delta = 0;
              if (opt.id === optionId && poll.votedOptionId !== optionId) delta += 15;
              if (poll.votedOptionId && opt.id === poll.votedOptionId && poll.votedOptionId !== optionId) {
                delta -= 15;
              }
              return { ...opt, votes: Math.max(1, opt.votes + delta) };
            }),
          };
        })
      );

      if (earned > 0) {
        setUserProfile((prev) => ({
          ...prev,
          fibCoins: prev.fibCoins + earned,
          accuracyPct: Math.min(99, prev.accuracyPct + 1),
        }));
        pushToast(`Vote recorded • +${earned} demo Fib Coins`, 'primary');
      } else {
        pushToast('Poll selection updated', 'secondary');
      }
    },
    [pushToast]
  );

  const toggleStudioStageAgent = useCallback((agentId: string) => {
    setStudioStageAgents((prev) =>
      prev.includes(agentId) ? prev.filter((id) => id !== agentId) : [...prev, agentId]
    );
  }, []);

  const pinModerationItem = useCallback(
    (id: string) => {
      const item = moderationQueue.find((m) => m.id === id);
      if (!item) return;
      setPinnedQuestion({
        handle: item.handle,
        question: item.text,
        answer: 'Pinned live from Creator Studio moderation queue for on-air Q&A.',
        answeredBy: 'Elena Vance',
        timestamp: new Date().toTimeString().slice(0, 5),
      });
      setModerationQueue((prev) => prev.filter((m) => m.id !== id));
      pushToast(`Pinned ${item.handle}'s question to stage`, 'primary');
    },
    [moderationQueue, pushToast]
  );

  const allowModerationItem = useCallback(
    (id: string) => {
      const item = moderationQueue.find((m) => m.id === id);
      if (!item) return;
      setChatMessages((prev) => [
        ...prev,
        {
          id: `mod-approved-${Date.now()}`,
          author: item.handle.replace('@', ''),
          handle: item.handle,
          avatarUrl: STITCH_ASSETS.userAlex,
          badge: 'HUMAN',
          timestamp: new Date().toTimeString().slice(0, 5),
          text: item.text,
        },
      ]);
      setModerationQueue((prev) => prev.filter((m) => m.id !== id));
      pushToast(`Approved ${item.handle} into live community chat`, 'secondary');
    },
    [moderationQueue, pushToast]
  );

  const toggleChannelStatus = useCallback(
    (id: string) => {
      setChannels((prev) =>
        prev.map((ch) => {
          if (ch.id !== id) return ch;
          const nextStatus =
            ch.status === 'Connected'
              ? 'Standby'
              : ch.status === 'Standby'
                ? 'Connected'
                : 'Connected';
          pushToast(`${ch.name} switched to ${nextStatus}`, nextStatus === 'Connected' ? 'primary' : 'secondary');
          return {
            ...ch,
            status: nextStatus,
            handle:
              ch.id === 'fb' && nextStatus === 'Connected'
                ? 'Page: Fib Station Community'
                : ch.handle,
          };
        })
      );
    },
    [pushToast]
  );

  const toggleSimulcast = useCallback(() => {
    setSimulcastActive((prev) => {
      const next = !prev;
      const connectedCount = channels.filter((c) => c.status === 'Connected').length;
      pushToast(
        next
          ? `Simulcast live across Fib Station + ${connectedCount} external channels`
          : 'External simulcast stopped (Fib Station room remains live)',
        next ? 'primary' : 'tertiary'
      );
      return next;
    });
  }, [channels, pushToast]);

  const toggleClipLike = useCallback((id: string) => {
    setMediaClips((prev) =>
      prev.map((clip) =>
        clip.id === id
          ? { ...clip, liked: !clip.liked, likes: clip.likes + (clip.liked ? -1 : 1) }
          : clip
      )
    );
  }, []);

  const updateUserProfile = useCallback((patch: Partial<UserProfileState>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleFollowTicker = useCallback(
    (symbol: string) => {
      setUserProfile((prev) => {
        const exists = prev.followedTickers.includes(symbol);
        const followedTickers = exists
          ? prev.followedTickers.filter((s) => s !== symbol)
          : [...prev.followedTickers, symbol];
        pushToast(exists ? `Unfollowed ${symbol}` : `Following ${symbol} Level 4 room`, 'primary');
        return { ...prev, followedTickers };
      });
    },
    [pushToast]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const value: AppContextValue = {
    route,
    navigate,
    bubbleUniverseOpen,
    setBubbleUniverseOpen,
    rooms,
    activeSymbol,
    activeRoom,
    selectRoom,
    timeframe,
    setTimeframe,
    candles,
    fibLevels,
    chartLoading,
    marketProviderName,
    cleanChart,
    setCleanChart,
    reactions,
    reactionCounts,
    triggerReaction,
    characters,
    selectedCharacterId,
    setSelectedCharacterId,
    cycleCharacterRole,
    saveCustomCharacter,
    summonCharacterToStage,
    awardCharacterXp,
    debateLines,
    debateLoading,
    debateError,
    activeAiMeta,
    refreshLiveDebate,
    chatMessages,
    sendChatMessage,
    pinnedQuestion,
    askAiPresenter,
    askLoading,
    aiHostProgress,
    sponsorAiHost,
    polls,
    activePollIndex,
    setActivePollIndex,
    voteOnPoll,
    pollCountdown,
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
    toggleChannelStatus,
    simulcastActive,
    toggleSimulcast,
    mediaClips,
    toggleClipLike,
    activeReplayClip,
    setActiveReplayClip,
    userProfile,
    updateUserProfile,
    toggleFollowTicker,
    settings,
    updateSettings,
    availableAiProviders,
    availableMarketProviders,
    toasts,
    pushToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
