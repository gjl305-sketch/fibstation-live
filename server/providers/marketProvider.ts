export type Timeframe = '1m' | '5m' | '15m' | '1H' | '4H';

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

export interface MarketRoomSummary {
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

export interface ChartPayload {
  symbol: string;
  timeframe: Timeframe;
  providerId: string;
  providerName: string;
  price: number;
  changePct: number;
  candles: Candle[];
  fibLevels: FibLevel[];
  updatedAt: string;
}

export interface MarketDataProvider {
  id: string;
  name: string;
  description: string;
  configured: boolean;
  getRooms(): Promise<MarketRoomSummary[]>;
  getChart(symbol: string, timeframe: Timeframe): Promise<ChartPayload>;
}

const BASE_ROOMS: MarketRoomSummary[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corp',
    price: 142.84,
    changePct: 3.42,
    category: 'Momentum Gainers',
    badgeLabel: 'MOMENTUM GAINER',
    badgeTone: 'primary',
    viewers: 4820,
    level: 4,
    hostsSummary: 'Fibonacci, Oracle & Vanguard live debate • 4.8K viewers',
    mobileHostsSummary: 'Fibonacci, Oracle & Vanguard • 4.8K live',
    bullishPct: 68,
    pivotPrice: 142.8,
    resistancePrice: 144.9,
    supportPrice: 141.2,
  },
  {
    symbol: 'TSLA',
    name: 'Tesla Inc',
    price: 248.1,
    changePct: -4.18,
    category: 'Biggest Losers',
    badgeLabel: 'BIGGEST LOSER',
    badgeTone: 'tertiary',
    viewers: 3140,
    level: 4,
    hostsSummary: 'Vanguard risk desk + Aura sentiment • 3.1K viewers',
    mobileHostsSummary: 'Vanguard + Aura sentiment • 3.1K live',
    bullishPct: 39,
    pivotPrice: 249.5,
    resistancePrice: 256.4,
    supportPrice: 244.0,
  },
  {
    symbol: 'AMD',
    name: 'Advanced Micro Devices',
    price: 164.5,
    changePct: 2.85,
    category: 'Options Analysis',
    badgeLabel: 'OPTIONS ANALYSIS',
    badgeTone: 'secondary',
    viewers: 2210,
    level: 3,
    hostsSummary: 'Elena Vance + Jeremiah gamma flow • 2.2K viewers',
    mobileHostsSummary: 'Elena Vance + Jeremiah • 2.2K live',
    bullishPct: 64,
    pivotPrice: 164.2,
    resistancePrice: 168.4,
    supportPrice: 161.3,
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc',
    price: 234.62,
    changePct: 1.14,
    category: 'Long-Term',
    badgeLabel: 'LONG-TERM',
    badgeTone: 'neutral',
    viewers: 1940,
    level: 3,
    hostsSummary: 'Jeremiah macro desk + Fractal multi-TF • 1.9K viewers',
    mobileHostsSummary: 'Jeremiah + Fractal • 1.9K live',
    bullishPct: 71,
    pivotPrice: 234.0,
    resistancePrice: 237.8,
    supportPrice: 231.5,
  },
  {
    symbol: 'QQQ',
    name: 'Invesco QQQ Trust',
    price: 512.35,
    changePct: 1.62,
    category: 'Options Analysis',
    badgeLabel: 'OPTIONS ANALYSIS',
    badgeTone: 'secondary',
    viewers: 2790,
    level: 4,
    hostsSummary: 'Data order flow + Marcus Chen 0DTE • 2.8K viewers',
    mobileHostsSummary: 'Data + Marcus Chen • 2.8K live',
    bullishPct: 61,
    pivotPrice: 511.8,
    resistancePrice: 515.9,
    supportPrice: 508.6,
  },
  {
    symbol: 'META',
    name: 'Meta Platforms',
    price: 604.18,
    changePct: 2.31,
    category: 'Momentum Gainers',
    badgeLabel: 'MOMENTUM GAINER',
    badgeTone: 'primary',
    viewers: 1680,
    level: 3,
    hostsSummary: 'Fibonacci retracement + Nova-X custom quant • 1.7K viewers',
    mobileHostsSummary: 'Fibonacci + Nova-X • 1.7K live',
    bullishPct: 73,
    pivotPrice: 603.4,
    resistancePrice: 612.0,
    supportPrice: 597.5,
  },
];

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function generateCandlesForRoom(room: MarketRoomSummary, timeframe: Timeframe): Candle[] {
  const tfMultiplier: Record<Timeframe, number> = {
    '1m': 0.35,
    '5m': 1.0,
    '15m': 1.5,
    '1H': 2.2,
    '4H': 3.4,
  };
  const stepMinutes: Record<Timeframe, number> = {
    '1m': 1,
    '5m': 5,
    '15m': 15,
    '1H': 60,
    '4H': 240,
  };

  // Preserve the iconic Stitch NVDA 5m bullish breakout structure closely
  if (room.symbol === 'NVDA' && timeframe === '5m') {
    const baseTime = new Date();
    const minutes = stepMinutes[timeframe];
    const preset: Array<[number, number, number, number, number, boolean?]> = [
      [140.42, 141.18, 140.15, 140.98, 420000],
      [140.98, 141.25, 140.52, 140.72, 310000],
      [140.72, 141.58, 140.61, 141.44, 510000],
      [141.44, 141.95, 141.22, 141.84, 480000],
      [141.84, 141.92, 141.15, 141.42, 340000],
      [141.42, 142.26, 141.36, 142.14, 590000],
      [142.14, 142.28, 141.78, 141.92, 320000],
      [141.92, 142.58, 141.82, 142.45, 640000],
      [142.45, 143.32, 142.18, 142.84, 1180000, true],
    ];
    return preset.map(([o, h, l, c, v, isBreakout], idx) => {
      const t = new Date(baseTime.getTime() - (preset.length - 1 - idx) * minutes * 60000);
      return {
        time: t.toTimeString().slice(0, 5),
        open: o,
        high: h,
        low: l,
        close: c,
        volume: v,
        isBreakout,
      };
    });
  }

  const seed =
    room.symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 0) +
    timeframe.charCodeAt(0) * 17;
  const rng = seededRandom(seed);
  const volScale = (room.price * 0.0055) * tfMultiplier[timeframe];
  const count = 9;
  const candles: Candle[] = [];
  const bullishBias = room.changePct >= 0 ? 0.56 : 0.42;

  let cursor = room.price * (1 - (room.changePct / 100) * 0.45);
  const now = new Date();
  const minutes = stepMinutes[timeframe];

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const open = Number(cursor.toFixed(2));
    const dir = isLast ? (room.changePct >= 0 ? 1 : -1) : rng() < bullishBias ? 1 : -1;
    const body = volScale * (0.4 + rng() * 0.9) * (isLast ? 1.45 : 1);
    const close = isLast
      ? room.price
      : Number((open + dir * body).toFixed(2));
    const wickUp = volScale * (0.15 + rng() * 0.45);
    const wickDown = volScale * (0.15 + rng() * 0.45);
    const high = Number((Math.max(open, close) + wickUp).toFixed(2));
    const low = Number((Math.min(open, close) - wickDown).toFixed(2));
    const volume = Math.round((300000 + rng() * 450000) * (isLast ? 2.1 : 1));
    const t = new Date(now.getTime() - (count - 1 - i) * minutes * 60000);

    candles.push({
      time: t.toTimeString().slice(0, 5),
      open,
      high,
      low,
      close,
      volume,
      isBreakout: isLast,
    });
    cursor = close;
  }

  return candles;
}

function computeFibLevels(room: MarketRoomSummary, candles: Candle[]): FibLevel[] {
  if (room.symbol === 'NVDA') {
    return [
      { ratio: '1.000', price: room.resistancePrice, label: 'Resistance', color: '#CEBDFF' },
      { ratio: '0.786', price: room.pivotPrice, label: 'Breakout Pivot', color: '#4EDEA3' },
      { ratio: '0.618', price: room.supportPrice, label: 'Golden Support', color: '#A8ABB7' },
    ];
  }
  const highs = candles.map((c) => c.high);
  const lows = candles.map((c) => c.low);
  const hi = Math.max(...highs, room.resistancePrice);
  const lo = Math.min(...lows, room.supportPrice);
  const span = Math.max(hi - lo, room.price * 0.015);
  return [
    { ratio: '1.000', price: Number(hi.toFixed(2)), label: 'Resistance', color: '#CEBDFF' },
    { ratio: '0.786', price: Number((lo + span * 0.786).toFixed(2)), label: 'Breakout Pivot', color: '#4EDEA3' },
    { ratio: '0.618', price: Number((lo + span * 0.618).toFixed(2)), label: 'Golden Support', color: '#A8ABB7' },
  ];
}

class SimulatedRealtimeMarketProvider implements MarketDataProvider {
  id = 'fib-realtime-sim';
  name = 'Fib Station Realtime Feed';
  description = 'Low-latency OHLCV & Fibonacci level stream with multi-timeframe synthesis.';
  configured = true;

  async getRooms(): Promise<MarketRoomSummary[]> {
    return BASE_ROOMS.map((r) => ({ ...r }));
  }

  async getChart(symbol: string, timeframe: Timeframe): Promise<ChartPayload> {
    const room = BASE_ROOMS.find((r) => r.symbol.toUpperCase() === symbol.toUpperCase()) ?? BASE_ROOMS[0];
    const candles = generateCandlesForRoom(room, timeframe);
    const fibLevels = computeFibLevels(room, candles);
    return {
      symbol: room.symbol,
      timeframe,
      providerId: this.id,
      providerName: this.name,
      price: room.price,
      changePct: room.changePct,
      candles,
      fibLevels,
      updatedAt: new Date().toISOString(),
    };
  }
}

class CustomRestMarketProvider implements MarketDataProvider {
  id = 'custom-rest-adapter';
  name = 'Custom Market REST Adapter';
  description = 'Provider-agnostic external market feed configured via server environment variables.';
  get configured(): boolean {
    return Boolean(process.env.MARKET_DATA_BASE_URL);
  }

  async getRooms(): Promise<MarketRoomSummary[]> {
    const baseUrl = process.env.MARKET_DATA_BASE_URL;
    if (!baseUrl) {
      return new SimulatedRealtimeMarketProvider().getRooms();
    }
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (process.env.MARKET_DATA_API_KEY) {
      headers.Authorization = `Bearer ${process.env.MARKET_DATA_API_KEY}`;
    }
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/rooms`, { headers });
    if (!res.ok) {
      throw new Error(`Custom market feed error (${res.status})`);
    }
    return (await res.json()) as MarketRoomSummary[];
  }

  async getChart(symbol: string, timeframe: Timeframe): Promise<ChartPayload> {
    const baseUrl = process.env.MARKET_DATA_BASE_URL;
    if (!baseUrl) {
      const sim = await new SimulatedRealtimeMarketProvider().getChart(symbol, timeframe);
      return { ...sim, providerId: this.id, providerName: `${this.name} (Fallback Sim)` };
    }
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (process.env.MARKET_DATA_API_KEY) {
      headers.Authorization = `Bearer ${process.env.MARKET_DATA_API_KEY}`;
    }
    const res = await fetch(
      `${baseUrl.replace(/\/$/, '')}/candles?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`,
      { headers }
    );
    if (!res.ok) {
      throw new Error(`Custom market feed error (${res.status})`);
    }
    return (await res.json()) as ChartPayload;
  }
}

const providers: Record<string, MarketDataProvider> = {
  'fib-realtime-sim': new SimulatedRealtimeMarketProvider(),
  'custom-rest-adapter': new CustomRestMarketProvider(),
};

export function getMarketProvider(id?: string): MarketDataProvider {
  const target = id || process.env.MARKET_DATA_PROVIDER || 'fib-realtime-sim';
  return providers[target] ?? providers['fib-realtime-sim'];
}

export function listMarketProviders() {
  return Object.values(providers).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    configured: p.configured,
  }));
}
