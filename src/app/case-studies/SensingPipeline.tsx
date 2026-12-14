'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import trace from './sensingTrace.json';

// Recording 01, unlabelled replay. Starts are seconds from the first FIT batch.
// Within each 5 s window the two sensors retain their own sample counts and order.
const steps = [
  ['读取信号', 'Input', '六轴运动信号', 'Six-axis motion signals',
    '我从第一次采集里选了由走转跑的 20 秒。加速度计记录手腕在三个方向上的加速度，陀螺仪记录绕三个轴转动的角速度。', 'I selected 20 seconds of the first study as the participant switched from walking to running. The watch recorded acceleration and angular velocity on three axes each.'],
  ['预处理', 'Windows', '按时间切分六轴数据', 'Split both streams into windows',
    '我先检查两组信号是否连续，再按相同的时间边界切成 4 个窗口。高亮的 5 秒内，加速度每轴有 125 个采样点，陀螺仪每轴有 160 个。', 'I checked both streams for gaps and split them at the same five-second boundaries. In the highlighted window, each accelerometer axis has 125 samples and each gyroscope axis has 160.'],
  ['提取特征', 'Features', '从波形中提取运动特征', 'Measuring how much a signal varies',
    '以加速度 Y 轴为例。对比相邻两个 5 秒窗口，后一段的波形起伏明显更大。用标准差衡量，波动约为前一段的 5.2 倍。', 'Compare the same acceleration axis in two consecutive five-second windows. The second signal varies much more: its standard deviation is about 5.2 times as large.'],
  ['活动识别', 'Classify', '识别每 5 秒内的活动类型', 'Classifying each five-second window',
    '每 5 秒，随机森林模型都会综合六个轴的 48 项特征，判断佩戴者是在静止、步行还是跑步。', 'Every five seconds, the random forest uses all 48 features from the six axes to choose between standing still, walking and running.'],
  ['结果输出', 'Output', '从四次判断到两段活动', 'Four predictions, two activities',
    '把连续判为步行的两个窗口合并，再合并后两个跑步窗口，就得到一条活动时间线。', 'Grouping consecutive windows with the same label reveals the sequence: first walking, then running.'],
];

const sensors = ['acc', 'gyro'] as const;
type Sensor = typeof sensors[number];
const windowSec = 5;
const focus = 2;
const accent = 'var(--oh-accent)';
const teal = 'var(--oh-teal)';
const time = (s: number) => [Math.floor(s / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':');
const ticks = [...trace.map(w => w.start), trace[trace.length - 1].start + windowSec];

// Separate axis ranges, fixed across all four windows. Preserve every sample;
// only window boundaries, not sample indices, align between the two sensors.
function pathFor(sensor: Sensor, axis: number, windowIndex?: number) {
  const rows = trace.map(w => w[sensor].axes[axis]);
  const values = rows.flat();
  const lo = Math.min(...values);
  const scale = 92 / (Math.max(...values) - lo);
  const visible = windowIndex === undefined ? rows : [rows[windowIndex]];
  return visible.map((row, i) => row.map((v, j) =>
    (i || j ? 'L' : 'M') + ((i + j / row.length) * 1000 / visible.length).toFixed(2) + ' ' + (96 - (v - lo) * scale).toFixed(2)
  ).join('')).join('');
}

const plots = sensors.map(sensor => ({
  sensor, color: sensor === 'acc' ? accent : teal,
  count: trace.reduce((sum, w) => sum + w[sensor].axes[0].length, 0),
  axes: [0, 1, 2].map(axis => pathFor(sensor, axis)),
}));

const timespan = (from: number, to: number) => time(from) + ' – ' + time(to);
const featureExample = trace.slice(focus - 1, focus + 1).map((w, i) => ({
  start: w.start, spread: w.acc.features[1][1], path: pathFor('acc', 1, focus - 1 + i),
}));
const maxSpread = Math.max(...featureExample.map(w => w.spread));

function FeatureExample({ animate }: { animate: boolean }) {
  const { isCN } = useLanguage();
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-10">
        {featureExample.map(({start, spread, path}, i) => (
          <div key={start}>
            <div className="flex flex-wrap items-baseline justify-between text-sm tabular-nums">
              <span>{timespan(start, start + windowSec)}</span>
              <span className="text-[var(--oh-muted)]">{isCN ? '加速度 Y 轴' : 'Y acceleration'}</span>
            </div>
            <div className="relative my-3 border-y border-white/10 bg-white/[.02]">
              <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="h-24 w-full sm:h-36" aria-hidden="true">
                <path d={path} fill="none" stroke={accent} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
              </svg>
              {animate && <motion.div className="absolute inset-0 origin-right bg-[var(--oh-surface)]"
                initial={{scaleX:1}} animate={{scaleX:0}} transition={{duration:.9,delay:i*.4,ease:'linear'}} />}
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[var(--oh-muted)]">{isCN ? '波动大小 · 标准差' : 'Standard deviation'}</span>
              <span className="text-lg tabular-nums sm:text-xl">{spread.toFixed(1)} <span className="text-xs">mG</span></span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full origin-left rounded-full bg-[var(--oh-accent)]" style={{width: spread / maxSpread * 100 + '%'}}
                initial={animate ? {scaleX:0} : false} animate={{scaleX:1}} transition={{duration:.75,delay:1+i*.4}} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm leading-relaxed text-[var(--oh-muted)]">
        {isCN ? '这只是 48 项特征中的一项。每个窗口还会计算其他方向的波动、平均值等，供模型一起判断。' : 'This is one of 48 features. The model also considers other measures, such as the average and variability along each axis.'}
      </p>
    </>
  );
}

function activityName(label: string, isCN: boolean) {
  return label === 'walk' ? (isCN ? '步行' : 'Walking') : (isCN ? '跑步' : 'Running');
}

function Predictions({ animate }: { animate: boolean }) {
  const { isCN } = useLanguage();
  return (
    <>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span style={{color: accent}}>{isCN ? '加速度 · 三轴' : 'Acceleration · XYZ'}</span>
        <span style={{color: teal}}>{isCN ? '陀螺仪 · 三轴' : 'Gyroscope · XYZ'}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5">
        {trace.map(({ start, prediction },i) => (
          <div key={start} className="min-w-0 text-center">
            <div className="text-xs tabular-nums text-[var(--oh-muted)] sm:text-sm">{timespan(start, start + windowSec)}</div>
            <div className="mt-2 grid gap-2 rounded-lg bg-white/[.03] p-2 sm:p-3">
              {plots.map(({ sensor, color }) => (
                <div key={sensor} className="grid gap-1">
                  {[0,1,2].map(j => (
                    <svg key={j} viewBox="0 0 1000 100" preserveAspectRatio="none" className="h-4 w-full sm:h-6" aria-hidden="true">
                      <path d={pathFor(sensor, j, i)} fill="none" stroke={color} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
                    </svg>
                  ))}
                </div>
              ))}
            </div>
            <motion.div initial={animate ? { opacity: 0, y: -6 } : false} animate={{opacity:1, y:0}} transition={{delay: i*.65, duration:.5}}>
              <div className="mx-auto h-4 w-px bg-white/25 sm:h-6" />
              <div className="flex items-center justify-center gap-2 text-lg font-medium sm:text-xl">
                <span aria-hidden="true" className="size-2 rounded-full" style={{backgroundColor:prediction === 'walk' ? 'var(--oh-muted)' : accent}} />
                {activityName(prediction, isCN)}
              </div>
            </motion.div>
          </div>
        ))}
      </div>
    </>
  );
}

// Adjacent predictions grouped for display only; this is not a stop-time estimate.
const intervals = trace.reduce<{ label: string; start: number; end: number }[]>((list,w) => {
  const last = list[list.length-1];
  if (last && last.label === w.prediction && last.end === w.start) last.end += windowSec;
  else list.push({label:w.prediction, start:w.start, end:w.start + windowSec});
  return list;
}, []);

function ActivityTimeline({ animate }: { animate: boolean }) {
  const { isCN } = useLanguage();
  return (
    <div className="pt-1">
      <div className="grid grid-cols-4 gap-1.5">
        {trace.map((w,i) => (
          <motion.div key={w.start} className="rounded bg-white/5 py-2.5 text-center text-xs sm:text-base"
            initial={animate ? { opacity:0 } : false} animate={{opacity:1}} transition={{delay: i*.15}}>
            {activityName(w.prediction,isCN)}
          </motion.div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {intervals.map(({label,start,end}, i) => (
          <motion.div key={start} style={{flex:end-start, color:label === 'walk' ? 'var(--oh-muted)' : accent}}
            initial={animate ? {opacity:0,y:-10} : false} animate={{opacity:1,y:0}} transition={{delay:.7+i*.4, duration:.55}}>
            <div className="h-2 rounded-b border-x border-b border-current opacity-70" />
            <div className="mx-auto h-4 w-px bg-current opacity-70" />
            <div className="flex flex-col items-center justify-center sm:flex-row sm:gap-5">
              <div aria-hidden="true" className="aspect-[.65] w-20 bg-no-repeat mix-blend-lighten sm:w-28 lg:w-36"
                style={{backgroundImage:'url(/oasis-hplus/sensing-trials.webp)', backgroundSize:'735% auto', backgroundPosition:label==='walk'?'3.6% 38%':'19.7% 38%'}} />
              <div className="text-center sm:text-left">
                <div className="text-lg font-medium sm:text-2xl">{activityName(label,isCN)}</div>
                <div className="mt-1 text-sm tabular-nums text-[var(--oh-muted)] sm:text-xl">{end-start}{isCN ? ' 秒' : ' s'}</div>
              </div>
            </div>
            <div className="mt-4 h-2 rounded-full bg-current" />
          </motion.div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-[var(--oh-muted)] sm:text-sm">
        {[intervals[0].start, ...intervals.map(r => r.end)].map(t => <span key={t}>{time(t)}</span>)}
      </div>
    </div>
  );
}

function SignalPlot({ step, animate }: { step: number; animate: boolean }) {
  const { isCN } = useLanguage();
  if (step === 2) return <FeatureExample animate={animate} />;
  if (step === 3) return <Predictions animate={animate} />;
  if (step === 4) return <ActivityTimeline animate={animate} />;
  return (
    <div className="grid items-start gap-7 md:grid-cols-2 md:gap-10">
      {plots.map(({sensor, color, axes, count}) => (
        <div key={sensor} className="min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <span style={{ color }} className="font-medium">
              {sensor === 'acc' ? (isCN ? '加速度' : 'Acceleration') + ' · mG' : (isCN ? '陀螺仪角速度' : 'Gyroscope') + ' · °/s'}
            </span>
            <span className="text-xs tabular-nums text-[var(--oh-muted)] sm:text-sm">
              {step === 0 ? (isCN ? '每轴 ' + count + ' 个采样点' : count + ' samples / axis') :
                (isCN ? '4 窗 × 5 秒' : '4 windows × 5 s')}
            </span>
          </div>
          <div className="relative ml-5 mr-1 mb-6 mt-4">
            {axes.map((path, axis) => (
              <div key={axis} className="relative h-12 sm:h-[4.5rem] lg:h-20">
                <span className="absolute top-1/2 -left-5 -translate-y-1/2 font-mono text-xs text-[var(--oh-muted)]">{'XYZ'[axis]}</span>
                <div className="absolute top-1/2 w-full border-t border-white/10" />
                <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute top-[6%] h-[88%] w-full" aria-hidden="true">
                  <path d={path} vectorEffect="non-scaling-stroke" fill="none" stroke={color} strokeWidth={1.25} strokeLinejoin="round" />
                </svg>
              </div>
            ))}
            {animate && step === 0 && <motion.div className="absolute inset-0 origin-right bg-[var(--oh-surface)]" initial={{scaleX:1}} animate={{scaleX:0}} transition={{duration:2,ease:'linear'}} />}
            {step === 1 && (
              <div className="absolute inset-0 grid grid-cols-4">
                {trace.map((w, i) => (
                  <motion.div key={w.start} initial={animate ? {opacity:0} : false} animate={{opacity:1}} transition={{delay:i*.18,duration:.4}}
                    className="relative border-l border-white/20 last:border-r"
                    style={i === focus ? { background: 'color-mix(in srgb, '+color+' 12%, transparent)', outline: '1px solid '+color } : {}} />
                ))}
              </div>
            )}
            {ticks.map((t,i) => (
              <span key={t} className="absolute top-full mt-2 text-[10px] tabular-nums text-[var(--oh-muted)] sm:text-xs"
                style={{left: i * 100 / (ticks.length-1) + '%', transform: 'translateX('+(i === 0 ? '-20%' : i === ticks.length-1 ? '-80%' : '-50%')+')'}}>{time(t)}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const duration = 6500;

export function SensingPipeline() {
  const { isCN } = useLanguage();
  const reduced = useReducedMotion();
  const container = useRef<HTMLElement>(null);
  const inView = useInView(container, { amount: 0.35 });
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const [visible, setVisible] = useState(!document.hidden);
  const active = playing && visible && inView;
  const [finished, setFinished] = useState(false);
  const lang = isCN ? 0 : 1;
  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      if (step === steps.length-1) { setPlaying(false); setFinished(true); }
      else setStep(step+1);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [step, active]);
  const Control = finished ? RotateCcw : playing ? Pause : Play;
  const action = finished ? ['重播','Replay'] : playing ? ['暂停','Pause'] : ['播放','Play'];
  return (
    <figure ref={container} aria-label={isCN ? '感知层五步演示' : 'Sensing in five steps'} className="mt-6 overflow-hidden rounded-xl bg-[var(--oh-surface)]">
      <div className="flex items-center gap-3 border-b border-[var(--oh-line-strong)] px-3 sm:gap-6 sm:px-7">
        <div className="grid min-w-0 flex-1 grid-cols-5">
          {steps.map((item,i) => (
            <button key={i} type="button" aria-pressed={step===i}
              className="relative min-h-16 cursor-pointer text-[12px] text-[var(--oh-muted)] hover:text-[var(--oh-text)] focus-visible:outline-[var(--oh-accent)] aria-pressed:text-[var(--oh-accent)] sm:min-h-20 sm:text-base"
              onClick={() => { setStep(i); setPlaying(false); setFinished(i===4); }}>
              <span className="mr-2 hidden font-mono text-xs lg:inline">0{i+1}</span>
              <span className="hidden sm:inline">{item[lang]}</span>
              <span className="sm:hidden">{(isCN ? ['输入','切窗','特征','识别','输出'] : ['Input','Split','Stats','Label','Output'])[i]}</span>
              {i===step && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-current" />}
            </button>
          ))}
        </div>
        <button type="button" className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--oh-raise)] text-sm hover:text-[var(--oh-accent)] focus-visible:outline-[var(--oh-accent)] sm:px-4"
          onClick={() => { if(finished){setStep(0);setFinished(false);} setPlaying(!playing); }} aria-label={action[lang]}>
          <Control size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{action[lang]}</span>
        </button>
      </div>
      <div className="px-4 py-6 sm:p-8 lg:p-10">
        <figcaption aria-live={playing ? 'off' : 'polite'} className="mb-7">
          <div className="mb-2 text-sm text-[var(--oh-muted)]">
            {isCN ? '实验 01 · 走跑切换实测片段' : 'Study 01 · Recorded walk-to-run transition'}
          </div>
          <h4 className="text-pretty text-xl font-medium leading-snug sm:text-2xl">{steps[step][2+lang]}</h4>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--oh-muted)] sm:text-base">{steps[step][4+lang]}</p>
        </figcaption>
        <SignalPlot key={step} step={step} animate={!reduced && active} />
        <p className="mt-7 border-t border-[var(--oh-line-strong)] pt-4 text-xs leading-relaxed text-[var(--oh-muted)] sm:text-sm">
          {step === 4 ? (isCN ? '时间条按模型的 5 秒窗口汇总，分界线表示预测发生变化，不代表实际起跑的精确时刻。' : 'The timeline groups five-second predictions. The boundary marks a label change, not an exact start time.') :
           step === 3 ? (isCN ? '中间两个窗口正好跨过走跑切换，图中保留了模型的判断，但计算分类准确率时没有计入这两窗。' : 'These are the recorded random forest predictions. The two transition windows in the middle were excluded from steady-state scoring.') :
           step === 2 ? (isCN ? '两段波形使用同一刻度，橙条长度表示标准差的大小。' : 'The two signals share one scale. Bar length represents standard deviation.') :
           isCN ? '时间从首个数据包起算。两组信号按同一时间窗展示，窗内保留各自的采样顺序，每轴独立缩放。' : 'Time starts at the first data packet. Both sensors share window boundaries. Each axis keeps its own sample order and scale.'}
        </p>
      </div>
    </figure>
  );
}
