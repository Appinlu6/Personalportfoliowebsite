'use client';

import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';

const tau = 38;
const duration = 120;
const remaining = (t: number) => 100 * Math.exp(-t / tau);
const x = (t: number) => `${100 * t / duration}%`;
const y = (t: number) => `${100 - remaining(t)}%`;
const points = Array.from({ length: duration + 1 }, (_, t) => `${t},${(100 - remaining(t)).toFixed(4)}`).join(' ');
const accent = '#f2994a';
const ink = '#121110';

export function OasisRecoveryCurve({ isCN }: { isCN: boolean }) {
  const [second, setSecond] = useState(tau);
  const noteId = useId();
  const percent = Math.round(remaining(second));
  const unit = isCN ? ' 秒' : ' s';
  const label = isCN ? '停止步行后的时间' : 'Time since walking stopped';
  const value = isCN
    ? `${second} 秒，初始心率升幅剩余 ${percent}%`
    : `${second} seconds, ${percent}% of the initial heart rate rise remains`;

  function selectTime(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const t = Math.round(duration * (event.clientX - left) / width);
    setSecond(Math.max(0, Math.min(duration, t)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const times: Record<string, number> = {
      Home: 0, End: duration, PageDown: second - 10, PageUp: second + 10,
      ArrowLeft: second - 1, ArrowRight: second + 1, ArrowUp: second + 1, ArrowDown: second - 1,
    };
    if (typeof times[event.key] !== 'number') return;
    event.preventDefault();
    setSecond(Math.max(0, Math.min(duration, times[event.key])));
  }

  return (
    <figure className="m-0 w-full bg-[#121110] text-[#bdb4ab] tabular-nums">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 leading-snug">
        <span className="text-base font-medium text-[#f0ebe4] sm:text-lg">
          {isCN ? '停止步行后，心率升幅还剩多少？' : 'How much of the heart rate rise remains?'}
        </span>
        <span className="text-sm">τ = {tau}{unit}</span>
      </figcaption>
      <div
        role="slider" tabIndex={0} aria-label={label} aria-describedby={noteId}
        aria-valuemin={0} aria-valuemax={duration} aria-valuenow={second} aria-valuetext={value}
        className="relative mt-8 mr-5 mb-12 ml-12 h-[clamp(200px,26vw,330px)] cursor-ew-resize touch-pan-y select-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#f2994a]"
        onKeyDown={onKeyDown}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          selectTime(event);
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) selectTime(event);
        }}
      >
        <svg width="100%" height="100%" overflow="visible" aria-hidden="true" fill="currentColor" fontSize="12">
          {[0, 25, 50, 75, 100].map(p => (
            <g key={p}>
              <line x2="100%" y1={`${100 - p}%`} y2={`${100 - p}%`} stroke="currentColor" opacity={p ? .17 : .42} />
              <text x="-11" y={`${100 - p}%`} dy="4" textAnchor="end">{p}%</text>
            </g>
          ))}
          {[0, 30, 60, 90, 120].map(t => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y2="100%" stroke="currentColor" opacity=".12" />
              <text x={x(t)} y="100%" dy="24" textAnchor="middle">{t}{unit}</text>
            </g>
          ))}
          <svg width="100%" height="100%" viewBox="0 0 120 100" preserveAspectRatio="none" overflow="visible">
            <polyline points={points} fill="none" stroke={accent} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <line x1={x(second)} x2={x(second)} y1={y(second)} y2="100%" stroke={accent} strokeDasharray="3 4" />
          <line x2={x(second)} y1={y(second)} y2={y(second)} stroke={accent} strokeDasharray="3 4" opacity=".55" />
          {[0, tau, duration].map(t => (
            <circle key={t} cx={x(t)} cy={y(t)} r="3.5" fill={ink} stroke={accent} strokeWidth="1.75" />
          ))}
          <circle cx={x(second)} cy={y(second)} r="7" fill={accent} stroke={ink} strokeWidth="2.5" />
          <text x={x(tau)} y={y(tau)} dx="12" dy="-10" fill="#f0ebe4" fontSize="14">
            {tau}{unit} · 37%
          </text>
          <text x="100%" y={y(duration)} dy="-16" textAnchor="end" fill="#f0ebe4" fontSize="14">≈4%</text>
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute top-[7%] right-[3%] text-right leading-none">
          <div className="text-sm text-[#f0ebe4]">{isCN ? `停止后 ${second} 秒` : `After ${second} s`}</div>
          <div className="mt-1 text-[clamp(32px,4vw,54px)] font-medium tracking-[-0.04em] text-[#f2994a]">{percent}%</div>
        </div>
      </div>
      <div id={noteId} className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-[13px] leading-5">
        <span>{isCN ? '模型示意，非个人实测。停止步行时的心率升幅为 100%。' : 'Illustrative model, not a personal recording. The rise at the end of the walk is 100%.'}</span>
        <span>{isCN ? '点击、拖动或用方向键调整时间。' : 'Tap, drag or use the arrow keys to change time.'}</span>
      </div>
    </figure>
  );
}
