import React, { useMemo, useState } from 'react';
import { type Candle, type FibLevel } from '../types';

interface LivingCandlestickChartProps {
  symbol: string;
  candles: Candle[];
  fibLevels: FibLevel[];
  variant: 'desktop' | 'mobile';
  showRay?: boolean;
  highlightIndex?: number | null;
}

export const LivingCandlestickChart: React.FC<LivingCandlestickChartProps> = ({
  symbol,
  candles,
  fibLevels,
  variant,
  showRay = true,
  highlightIndex = null,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isDesktop = variant === 'desktop';
  const width = isDesktop ? 820 : 360;
  const height = isDesktop ? 400 : 280;
  const chartTop = isDesktop ? 44 : 36;
  const chartBottom = isDesktop ? 326 : 216;
  const volumeBottom = isDesktop ? 392 : 272;
  const volumeMaxH = isDesktop ? 50 : 40;

  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    const prices = [
      ...candles.flatMap((c) => [c.high, c.low]),
      ...fibLevels.map((f) => f.price),
    ];
    const lo = Math.min(...prices);
    const hi = Math.max(...prices);
    const pad = Math.max((hi - lo) * 0.14, 0.3);
    return {
      minPrice: lo - pad,
      maxPrice: hi + pad,
      maxVol: Math.max(...candles.map((c) => c.volume), 1),
    };
  }, [candles, fibLevels]);

  const priceToY = (price: number) => {
    const ratio = (price - minPrice) / Math.max(maxPrice - minPrice, 0.0001);
    return chartBottom - ratio * (chartBottom - chartTop);
  };

  // Keep right lane clear for full-body AI presenters just like the Stitch design
  const startX = isDesktop ? 60 : 30;
  const stepX = isDesktop ? 40 : 22;
  const bodyW = isDesktop ? 16 : 10;

  const activeIdx = hoveredIdx ?? highlightIndex;
  const inspectedCandle = activeIdx !== null ? candles[activeIdx] : null;

  const lastIdx = Math.max(candles.length - 1, 0);
  const breakoutX = startX + lastIdx * stepX;
  const breakoutCandle = candles[lastIdx];
  const breakoutY = breakoutCandle ? priceToY(breakoutCandle.close) : chartTop + 80;

  return (
    <div className="relative w-full">
      {inspectedCandle && (
        <div className="absolute top-1 right-2 z-20 px-gutter-sm py-1 rounded-md bg-surface-container/95 border border-outline-variant font-mono text-mono-sm text-on-surface flex items-center gap-gutter-sm pointer-events-none tabular-nums">
          <span className="text-on-surface-variant">{inspectedCandle.time}</span>
          <span>O:{inspectedCandle.open.toFixed(2)}</span>
          <span className="text-bullish">H:{inspectedCandle.high.toFixed(2)}</span>
          <span className="text-bearish">L:{inspectedCandle.low.toFixed(2)}</span>
          <span className="text-primary">C:{inspectedCandle.close.toFixed(2)}</span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`w-full ${isDesktop ? 'h-[380px]' : 'h-[270px]'} select-none`}
        role="img"
        aria-label={`${symbol} candlestick chart with Fibonacci levels`}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={`stageGlow-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0A0E17" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width={width} height={height} fill={`url(#stageGlow-${variant})`} />

        {/* Fibonacci Retracement Horizontal Levels */}
        {fibLevels.map((fib) => {
          const y = priceToY(fib.price);
          const isPivot = fib.ratio === '0.786';
          return (
            <g key={fib.ratio}>
              <line
                x1={isDesktop ? 20 : 12}
                y1={y}
                x2={width - (isDesktop ? 20 : 12)}
                y2={y}
                stroke={fib.color}
                strokeWidth={isPivot ? (isDesktop ? 1.5 : 1.2) : 1}
                strokeDasharray={isPivot ? '6 4' : '4 4'}
                opacity={isPivot ? 0.85 : 0.55}
              />
              <text
                x={isDesktop ? 24 : 16}
                y={Math.max(y - 6, 14)}
                fill={fib.color}
                fontFamily="Space Mono, monospace"
                fontSize={isDesktop ? 11 : 9}
              >
                {isDesktop
                  ? `${fib.ratio} • $${fib.price.toFixed(2)} (${fib.label})`
                  : `${fib.ratio} • $${fib.price.toFixed(2)}`}
              </text>
            </g>
          );
        })}

        {/* Candlesticks & Volume */}
        {candles.map((candle, idx) => {
          const x = startX + idx * stepX;
          const bullish = candle.close >= candle.open;
          const isBreakout = Boolean(candle.isBreakout || idx === lastIdx);
          const color = isBreakout && bullish ? '#4EDEA3' : bullish ? '#10B981' : '#F43F5E';
          const highY = priceToY(candle.high);
          const lowY = priceToY(candle.low);
          const openY = priceToY(candle.open);
          const closeY = priceToY(candle.close);
          const rectY = Math.min(openY, closeY);
          const rectH = Math.max(Math.abs(closeY - openY), 4);
          const w = isBreakout ? bodyW + 2 : bodyW;
          const volH = Math.max((candle.volume / maxVol) * volumeMaxH, 6);
          const isHovered = activeIdx === idx;

          return (
            <g
              key={`${candle.time}-${idx}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(idx === hoveredIdx ? null : idx)}
            >
              {isHovered && (
                <line
                  x1={x}
                  y1={chartTop - 10}
                  x2={x}
                  y2={volumeBottom}
                  stroke="#A8ABB7"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                  opacity="0.4"
                />
              )}
              <line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke={color}
                strokeWidth={isBreakout ? (isDesktop ? 2.5 : 2) : isDesktop ? 2 : 1.5}
              />
              <rect
                x={x - w / 2}
                y={rectY}
                width={w}
                height={rectH}
                rx="2"
                fill={color}
                opacity={isHovered ? 1 : 0.94}
              />
              {/* Volume Bar */}
              <rect
                x={x - w / 2}
                y={volumeBottom - volH}
                width={w}
                height={volH}
                rx="1"
                fill={color}
                opacity={isBreakout ? 0.7 : 0.38}
              />
            </g>
          );
        })}

        {/* Breakout Reticle & AI Presenter Annotation Ray */}
        {breakoutCandle && (
          <g>
            <circle
              cx={breakoutX}
              cy={breakoutY}
              r={isDesktop ? 14 : 10}
              fill="none"
              stroke={isDesktop ? '#4EDEA3' : '#CEBDFF'}
              strokeWidth={isDesktop ? 2 : 1.5}
              opacity="0.9"
            />
            {showRay &&
              (isDesktop ? (
                <path
                  d={`M ${breakoutX + 95} ${Math.min(breakoutY + 46, 220)} Q ${breakoutX + 46} ${
                    breakoutY + 18
                  } ${breakoutX + 14} ${breakoutY + 4}`}
                  fill="none"
                  stroke="#4EDEA3"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
              ) : (
                <line
                  x1={260}
                  y1={140}
                  x2={breakoutX + 12}
                  y2={breakoutY + 4}
                  stroke="#CEBDFF"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.85"
                />
              ))}
          </g>
        )}
      </svg>
    </div>
  );
};
