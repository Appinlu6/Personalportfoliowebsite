import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { LocalizedContent } from '../i18n/LocalizedContent';
import { useLanguage } from '../context/LanguageContext';
import { oasisTranslations } from '../i18n/caseStudyTranslations';
import { CaseStudyThread, MainLineTag } from '../components/CaseStudyThread';

const SLUG = 'oasis-hplus';
const DEMO_URL = 'https://oasishplus.vercel.app';
const VIDEO_ID = 'ihqNcJHgmMU';
const VIDEO_URL = `https://youtu.be/${VIDEO_ID}`;
const IMG = '/oasis-hplus';

/*
 * Design read: a research-prototype case study for AI product and design interviewers and doctoral reviewers.
 * The page is dark because the app's screens, the film and the τ chart are all on black; on a light page they read as holes.
 * One accent (the app's orange). Teal appears only as a data colour in the calibration chart and the verdict column.
 */
const theme = {
  '--oh-bg': '#121110',
  '--oh-surface': '#1a1816',
  '--oh-raise': '#24211e',
  '--oh-text': '#f0ebe4',
  '--oh-muted': '#a89e93',
  '--oh-faint': '#8a8076',
  '--oh-line': '#2a2623',
  '--oh-line-strong': '#3d3833',
  '--oh-accent': '#f2994a',
  '--oh-teal': '#5fc3c4',
  '--project-accent': '#f2994a',
  '--project-muted': '#a89e93',
  '--project-nav-surface': 'rgba(26, 24, 22, 0.92)',
  '--project-thread-surface': '#1a1816',
  '--project-thread-dot': '#121110',
} as CSSProperties;

const metadata = [
  { label: 'Type', value: 'Research prototype · CMS6001 and COMP6710, PolyU Doctor of AI' },
  { label: 'Duration', value: 'Sep – Nov 2026' },
  { label: 'Role', value: 'Product concept, UX/UI, data collection, ML experiments, agent service, Flutter front end, deployment' },
  { label: 'Stack', value: 'Python · scikit-learn · PyTorch · FastAPI · SQLite FTS5 · qwen3.7-plus · Flutter Web · Figma · Vercel · Render' },
];

const rules = [
  {
    id: 'oh-rule-1',
    rule: 'Learn your normal first',
    copy: 'A reading means something only next to your own history.',
    proof: '78% of the variation in recovery speed is between people',
    layer: 'Sensing and understanding layers',
  },
  {
    id: 'oh-rule-2',
    rule: 'Say only what the data supports',
    copy: 'No comparison until there is enough history. Every claim links to its data.',
    proof: 'A walk is compared only after 5 similar walks',
    layer: 'Understanding layer and agent',
  },
  {
    id: 'oh-rule-3',
    rule: 'Leave the last word to you',
    copy: "It asks how things felt, and saves nothing you haven't confirmed.",
    proof: 'Memories, corrections and plans arrive as drafts',
    layer: 'Agent and memory',
  },
];

type StoryCard = { title: string; caption: string; image?: string; clip?: string };

const rule2Cards: StoryCard[] = [
  {
    title: 'The first 7 days are for learning',
    caption: 'Day 3 of 7: the Recovery card says “No comparison yet”.',
    image: `${IMG}/screens/today-learning.webp`,
  },
  {
    title: 'Time without the watch stays on the timeline',
    caption: 'The timeline marks the gap as “Not worn”.',
    clip: `${IMG}/clips/u1.mp4`,
  },
  {
    title: 'Each reading shows how it was worked out',
    caption: 'Why this reading: what it was compared with, the data quality and the method.',
    image: `${IMG}/screens/journey-why.webp`,
  },
];

const thresholds = [
  { value: '5', copy: 'similar walks before a walk is compared with your usual' },
  { value: '7', copy: 'nights before sleep is compared with your usual' },
  { value: '3', copy: 'similar events before it reports a pattern' },
];

const rule3Cards: StoryCard[] = [
  {
    title: 'It asks whether a pattern matches how you feel',
    caption: 'Heat makes walks harder: Yes, Not really, or Not sure.',
    image: `${IMG}/screens/memory-pattern.webp`,
  },
  {
    title: 'A short night is saved only after you confirm it',
    caption: 'Advisor proposes the memory. You confirm, edit or cancel.',
    clip: `${IMG}/clips/u4b.mp4`,
  },
  {
    title: 'A lighter trip week to accept, edit or decline',
    caption: 'Review asks “Trip next week. Want an easier plan?” The draft waits for Accept, Edit or Decline.',
    clip: `${IMG}/clips/u6.mp4`,
  },
];

const journey = [
  { title: 'Today', copy: 'Heart rate on this walk is 9 bpm above usual.', image: `${IMG}/screens/journey-today.webp` },
  { title: 'Session', copy: 'The recovery curve sits on top of the usual one.', image: `${IMG}/screens/journey-session.webp` },
  { title: 'Why this reading', copy: 'How the reading was computed, and how good the data was.', image: `${IMG}/screens/journey-why.webp` },
  { title: 'Advisor', copy: 'Links the harder walk to short sleep and 31 °C heat, then proposes saving the short night.', image: `${IMG}/screens/journey-advisor.webp` },
  { title: 'Plan', copy: 'A lighter week for the trip, to accept, edit or reject.', image: `${IMG}/screens/journey-plan.webp` },
];

const methods = [
  { name: 'Statistical features + random forest', acc: '98.07%', f1: '97.96%' },
  { name: 'Gemini 2.5 Flash, zero-shot', acc: '74.03%', f1: '72.70%' },
  { name: 'Gemini 2.5 Flash, six examples', acc: '91.16%', f1: '90.68%' },
  { name: 'Frozen HART + classifier', acc: '93.37%', f1: '92.29%' },
  { name: 'HART + random forest', acc: '99.17%', f1: '99.03%' },
  { name: 'Frozen MOMENT + classifier', acc: '83.98%', f1: '83.38%' },
];

const liveRuns = [
  { time: '16.4 s', question: 'Sleep compared with usual' },
  { time: '9.1 s', question: 'Step count, asked in Chinese' },
  { time: '34.1 s', question: 'Why did today’s walk feel harder?', note: '4 tools, 3 requests, about US$0.0038' },
];

const deployment = ['Flutter Web on Vercel', 'FastAPI on Render', 'qwen3.7-plus', 'Offline fallback engine'];

const v1Problems = [
  { rule: 'Breaks rule 02', title: 'Three scores with nothing behind them.', copy: 'Energy, Vitality and Defense on Today are demo numbers with no algorithm.' },
  { rule: 'Breaks rule 01', title: 'Recovery shows bpm, not τ.', copy: 'The research found that τ describes the person and must change 1.75 times to count. The app uses neither yet.' },
  { rule: 'Breaks rule 01', title: 'The calibration walk never reached the app.', copy: 'Nothing in the app asks for the one-minute walk.' },
  { rule: 'Breaks rule 03', title: "Your answer isn't saved.", copy: '“Does this match how you feel?” shows a thank-you and saves nothing, so it cannot change the next reading.' },
];

const claims = [
  { claim: 'Wrist motion can recognise activity on new people', verdict: 'Holds', tone: 'yes', evidence: 'Five participants; 0.853 for new users with calibration' },
  { claim: 'τ reflects the person and is stable across days', verdict: 'Partly', tone: 'part', evidence: 'ICC 0.79, four people, wide interval' },
  { claim: 'Motion features make two-minute forecasts better', verdict: 'Does not hold', tone: 'no', evidence: 'None of 37 models was significantly better than personal history; the design changed' },
  { claim: 'The agent answers from evidence and asks before saving', verdict: 'Holds in tests', tone: 'yes', evidence: '21 tests and live-model runs; user value not yet studied' },
  { claim: 'Raw data stays on the phone', verdict: 'Partly', tone: 'part', evidence: 'Requests carry only summaries; on-phone computation is a plan' },
  { claim: 'Asking first helps people read their own day', verdict: 'Not tested', tone: 'none', evidence: 'No user study yet. This is the v2 question.' },
];

const contributions = [
  {
    title: 'Product and design',
    items: ['Product concept and scope', 'Information architecture', 'Figma design and the Today redesign', 'Interaction rules for confirmation, correction and evidence', 'Demo script and video'],
  },
  {
    title: 'Research and data',
    items: ['Collection protocol for three rounds', 'FIT preprocessing', 'Recognition experiments, leakage audit and calibration walk', 'Recovery analysis with τ, and forecasting'],
  },
  {
    title: 'Engineering',
    items: ['Agent service: router, agents, tools, evidence check, memory', 'Flutter web front end', 'Deployment on Vercel and Render', 'Integration with qwen3.7-plus'],
  },
];

const verdictTone: Record<string, string> = {
  yes: 'text-[var(--oh-teal)]',
  part: 'text-[var(--oh-accent)]',
  no: 'text-[var(--oh-text)]',
  none: 'text-[var(--oh-faint)]',
};

const th = 'pb-3 pr-5 text-left text-[0.8125rem] font-medium text-[var(--oh-faint)]';
const td = 'py-3 pr-5 align-top';
const section = 'border-t border-[var(--oh-line)] py-16 md:py-24';
const well = 'rounded-xl bg-[var(--oh-surface)]';
const body = 'text-pretty text-[1.0625rem] leading-[1.65] text-[var(--oh-muted)]';
const small = 'text-pretty text-sm leading-6 text-[var(--oh-muted)]';
const caption = 'text-pretty text-[0.8125rem] leading-5 text-[var(--oh-faint)]';
const h3 = 'text-pretty text-xl font-medium leading-snug tracking-[-0.015em] text-[var(--oh-text)] md:text-2xl';

/** Translates strings that are rendered inside helper components, which LocalizedContent cannot reach. */
function useTr() {
  const { isCN } = useLanguage();
  return (text: string) => (isCN ? oasisTranslations[text.replace(/\s+/g, ' ').trim()] ?? text : text);
}

function SectionHeading({ children, intro, label, group }: { children: ReactNode; intro?: string; label?: string; group?: string }) {
  const tr = useTr();

  return (
    <div className="mb-10 grid gap-5 md:mb-14 lg:grid-cols-12 lg:items-end lg:gap-10">
      <div className="lg:col-span-6">
        {label && <p className="mb-3 text-sm tabular-nums text-[var(--oh-faint)]">{label}</p>}
        <h2
          data-nav-group={group ? tr(group) : undefined}
          className="text-balance text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--oh-text)]"
        >
          {children}
        </h2>
      </div>
      {intro && <p className={`${body} lg:col-span-5 lg:col-start-8`}>{intro}</p>}
    </div>
  );
}

/** The introduction film. Shows a local poster first and only loads YouTube after a click. */
function IntroVideo() {
  const tr = useTr();
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
          title={tr('Oasis H+ introduction film')}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={tr('Play the Oasis H+ introduction film')}
          className="group absolute inset-0 block w-full cursor-pointer bg-cover bg-center"
          style={{ backgroundImage: `url(${IMG}/video-poster.webp)` }}
        >
          <span className="absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full bg-[var(--oh-text)] py-1 pl-1 pr-3.5 text-xs font-medium text-[var(--oh-bg)] transition-colors duration-200 group-hover:bg-[var(--oh-accent)] sm:bottom-5 sm:left-5 sm:gap-3 sm:py-1.5 sm:pl-1.5 sm:pr-5 sm:text-sm md:bottom-6 md:left-6">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--oh-bg)] text-[var(--oh-text)] sm:h-9 sm:w-9">
              <Play size={13} fill="currentColor" strokeWidth={0} className="translate-x-px" />
            </span>
            {tr('Watch the film')} · 3:03
          </span>
        </button>
      )}
    </div>
  );
}

/** A still screen. The source images already include the phone frame. */
function PhoneShot({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={`block w-full ${className}`} />;
}

/** A screen recording in a phone-shaped frame. Plays only while on screen. */
function PhoneClip({ src, label, className = '' }: { src: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <div className={`overflow-hidden rounded-[1.6rem] bg-black ring-1 ring-white/15 ${className}`}>
      <video
        ref={ref}
        className="block aspect-[1080/2340] w-full object-cover"
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        controls={!!reduceMotion}
        aria-label={label}
      />
    </div>
  );
}

/** Illustration: everything the watch records in a day, and the two questions it leaves open. */
function DayOnTheWrist() {
  const tr = useTr();
  const moments = [
    { title: 'Short night', note: 'Five hours of sleep' },
    { title: 'Watch not worn', note: 'A gap in the record' },
    { title: 'Brisk walk', note: 'Heart rate climbs, then falls', hot: true },
    { title: 'Evening', note: 'All of it is on record' },
  ];

  return (
    <figure className={`grid gap-10 p-6 md:p-9 lg:grid-cols-12 lg:items-center ${well}`}>
      <div className="lg:col-span-7">
        <p className="mb-5 text-sm text-[var(--oh-faint)]">{tr('One day on the wrist')}</p>
        <svg viewBox="0 0 800 200" className="block w-full" role="img" aria-label={tr('Heart rate across one day, with a gap while the watch was off and a peak at the brisk walk')}>
          <defs>
            <linearGradient id="oh-walk-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f2994a" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f2994a" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[200, 400, 600].map((x) => (
            <line key={x} x1={x} y1="8" x2={x} y2="192" stroke="#f0ebe4" strokeOpacity="0.07" />
          ))}
          <path d="M400,150 C415,150 425,60 450,52 C480,44 510,56 540,48 C560,110 580,135 600,142 L600,200 L400,200 Z" fill="url(#oh-walk-fill)" />
          <path d="M0,160 C30,150 50,170 80,160 S130,150 160,160 S190,165 200,160" fill="none" stroke="#a89e93" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M200,160 L400,160" fill="none" stroke="#f0ebe4" strokeOpacity="0.3" strokeWidth="2.5" strokeDasharray="4 10" strokeLinecap="round" />
          <path
            d="M400,150 C415,150 425,60 450,52 C480,44 510,56 540,48 C560,110 580,135 600,142 C640,150 680,150 720,152 S780,154 800,154"
            fill="none"
            stroke="#f2994a"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line x1="540" y1="48" x2="540" y2="192" stroke="#f0ebe4" strokeOpacity="0.3" strokeDasharray="3 6" />
          <circle cx="540" cy="48" r="5" fill="#1a1816" stroke="#f2994a" strokeWidth="2.5" />
        </svg>
        <ol className="mt-4 grid grid-cols-4 gap-3 border-t border-[var(--oh-line-strong)] pt-4 sm:gap-5">
          {moments.map((moment) => (
            <li key={moment.title}>
              <p className={`text-[0.8125rem] font-medium leading-5 sm:text-sm ${moment.hot ? 'text-[var(--oh-accent)]' : 'text-[var(--oh-text)]'}`}>{tr(moment.title)}</p>
              <p className={`mt-0.5 hidden sm:block ${caption}`}>{tr(moment.note)}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="lg:col-span-5">
        <p className="mb-4 text-sm text-[var(--oh-faint)]">{tr('Open the app, and two questions still have no answer')}</p>
        <div className="space-y-3">
          {['How does today compare with my normal?', 'What should I change next?'].map((question, index) => (
            <p
              key={question}
              className={`w-fit rounded-2xl rounded-br-md px-5 py-3.5 text-pretty text-[clamp(1.15rem,1.9vw,1.5rem)] font-medium leading-[1.25] tracking-[-0.015em] ${
                index === 0 ? 'bg-[var(--oh-text)] text-[var(--oh-bg)]' : 'ml-auto bg-[var(--oh-accent)] text-[#1a120a]'
              }`}
            >
              {tr(question)}
            </p>
          ))}
        </div>
      </div>
    </figure>
  );
}

function Bar({ value, height, tone }: { value: string; height: number; tone: 'base' | 'accent' | 'ghost' | 'teal' }) {
  const fill = {
    base: 'bg-[#5a524b]',
    accent: 'bg-[var(--oh-accent)]',
    teal: 'bg-[var(--oh-teal)]',
    ghost: 'border border-dashed border-[var(--oh-faint)]',
  }[tone];

  return (
    <div className="flex h-full flex-1 flex-col justify-end">
      <p className="mb-2 text-center text-base font-semibold tabular-nums tracking-[-0.02em] text-[var(--oh-text)] md:text-lg">{value}</p>
      <div className={`rounded-t-md ${fill}`} style={{ height: `${height}%` }} />
    </div>
  );
}

/** Chart: the recognition score as the test got harder, then with the calibration walk. */
function ScoreJourney() {
  const tr = useTr();
  const harder = [
    { value: '98%', height: 98, tone: 'base' as const, label: 'Round 1', note: 'Walk, run, daily activity' },
    { value: '79%', height: 79, tone: 'base' as const, label: 'Round 2', note: 'Normal walk against brisk walk' },
    { value: '65%', height: 65, tone: 'accent' as const, label: 'A later day', note: '27 of 29 normal-walk windows called brisk' },
  ];
  const fixes = [
    { label: 'A later day', before: '0.774', after: '0.830', hb: 77.4, ha: 83 },
    { label: 'A new person', before: '0.645', after: '0.825', hb: 64.5, ha: 82.5 },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <figure className={`flex flex-col p-6 md:p-7 ${well}`}>
        <p className="text-base font-medium text-[var(--oh-text)]">{tr('As the test got harder')}</p>
        <div className="mt-6 flex h-52 items-end gap-4 border-b border-[var(--oh-line-strong)] md:h-60 md:gap-6">
          {harder.map((bar) => (
            <Bar key={bar.label} value={bar.value} height={bar.height * 0.82} tone={bar.tone} />
          ))}
        </div>
        <div className="mt-3 flex gap-4 md:gap-6">
          {harder.map((bar) => (
            <div key={bar.label} className="flex-1 text-center">
              <p className="text-sm font-medium text-[var(--oh-text)]">{tr(bar.label)}</p>
              <p className={`mt-1 ${caption}`}>{tr(bar.note)}</p>
            </div>
          ))}
        </div>
        <figcaption className={`mt-auto pt-6 ${small}`}>
          {tr('Random forest, macro-F1. The 98% was real, but the test was easy: three people and three very different activities.')}
        </figcaption>
      </figure>

      <figure className={`flex flex-col p-6 md:p-7 ${well}`}>
        <p className="text-base font-medium text-[var(--oh-text)]">{tr('With a one-minute calibration walk')}</p>
        <div className="mt-6 flex h-52 items-end gap-8 border-b border-[var(--oh-line-strong)] md:h-60 md:gap-12">
          {fixes.map((pair) => (
            <div key={pair.label} className="flex h-full flex-1 items-end gap-2 md:gap-3">
              <Bar value={pair.before} height={pair.hb * 0.82} tone="ghost" />
              <Bar value={pair.after} height={pair.ha * 0.82} tone="teal" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-8 md:gap-12">
          {fixes.map((pair) => (
            <div key={pair.label} className="flex-1 text-center">
              <p className="text-sm font-medium text-[var(--oh-text)]">{tr(pair.label)}</p>
              <p className={`mt-1 ${caption}`}>{tr('Without, then with')}</p>
            </div>
          ))}
        </div>
        <figcaption className={`mt-auto pt-6 ${small}`}>
          {tr('The first minute of normal walking in each recording sets that session’s zero point.')}
        </figcaption>
      </figure>
    </div>
  );
}

/** One question passing through the agent, step by step. */
function AgentFlow() {
  const tr = useTr();
  const steps = [
    { title: 'You ask', copy: '“I only slept five hours. Should I still do a brisk walk today?”' },
    { title: 'Safety check', copy: 'Chest pain or dizziness pauses the analysis and shows a seek-care card.' },
    { title: 'Router', copy: 'Fixed rules hand the question to one of six agents.' },
    { title: 'Tools', copy: 'Each agent may use only its own list, drawn from eleven tools.' },
    { title: 'Evidence check', copy: 'A sentence with a number found in neither the tool results nor your message is removed.' },
    { title: 'You confirm', copy: 'Answers carry evidence tags. Anything to save arrives as a card.' },
  ];

  return (
    <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {steps.map((step, index) => (
        <li key={step.title} className={`border-t pt-4 ${index === steps.length - 1 ? 'border-[var(--oh-accent)]' : 'border-[var(--oh-line-strong)]'}`}>
          <p className="text-[0.8125rem] tabular-nums text-[var(--oh-faint)]">0{index + 1}</p>
          <p className="mt-2 text-base font-medium text-[var(--oh-text)]">{tr(step.title)}</p>
          <p className={`mt-1.5 ${small}`}>{tr(step.copy)}</p>
        </li>
      ))}
    </ol>
  );
}

/** What stays on the device and what a model request carries. */
function PrivacySplit() {
  const tr = useTr();
  const groups = [
    { title: 'Stays local', items: ['Raw sensor signals', 'Beat-to-beat intervals', 'Full history'] },
    { title: 'Goes to the model', items: ['System instructions', 'Your message', 'A context summary', 'This turn’s tool results'] },
  ];

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-10">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="border-b border-[var(--oh-line-strong)] pb-3 text-sm font-medium text-[var(--oh-text)]">{tr(group.title)}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item} className="border-b border-[var(--oh-line)] py-2.5 text-[0.9375rem] text-[var(--oh-muted)]">
                {tr(item)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Three phones in a row, each with the line it proves underneath. */
function StoryCards({ cards }: { cards: StoryCard[] }) {
  const tr = useTr();

  return (
    <div className="grid gap-x-5 gap-y-10 md:grid-cols-3">
      {cards.map((item) => (
        <figure key={item.title}>
          <div className={`flex justify-center overflow-hidden px-8 pt-8 ${well}`}>
            <div className="h-72 w-full max-w-[13rem] overflow-hidden md:h-80">
              {item.clip ? <PhoneClip src={item.clip} label={tr(item.caption)} /> : <PhoneShot src={item.image as string} alt={tr(item.caption)} />}
            </div>
          </div>
          <figcaption className="mt-5">
            <p className="text-pretty text-lg font-medium leading-snug tracking-[-0.01em] text-[var(--oh-text)]">{tr(item.title)}</p>
            <p className={`mt-1.5 ${small}`}>{tr(item.caption)}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The same low-recovery morning, answered two ways. */
function TwoReplies() {
  const tr = useTr();
  const replies = [
    { label: 'Directs', text: 'Take it easy today.' },
    { label: 'Asks', text: 'Your recovery is different from usual. How do you feel?' },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {replies.map((reply) => (
        <div key={reply.label}>
          <p className="mb-3 text-sm text-[var(--oh-faint)]">{tr(reply.label)}</p>
          <p className="w-fit rounded-2xl rounded-bl-md bg-[var(--oh-raise)] px-5 py-4 text-pretty text-[clamp(1.15rem,1.9vw,1.45rem)] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--oh-text)]">
            {tr(reply.text)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function OasisHPlus() {
  const tr = useTr();

  return (
    <LocalizedContent translations={oasisTranslations}>
      <article className="relative min-h-[100dvh] bg-[var(--oh-bg)] text-[var(--oh-text)] antialiased" style={theme}>
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-24 pt-10 sm:px-8 md:pb-32 md:pt-14 lg:px-12">
          <Link
            to="/work"
            className="mb-12 inline-flex min-h-11 items-center gap-2 text-sm text-[var(--oh-muted)] transition-colors hover:text-[var(--oh-text)]"
          >
            <ArrowLeft size={16} strokeWidth={1.7} />
            All projects
          </Link>

          {/* Header */}
          <header className="pb-16 md:pb-24">
            <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--oh-muted)]">
              <MainLineTag slug={SLUG} />
              <span aria-hidden="true">·</span>
              <span>PolyU Doctor of AI</span>
            </p>
            <h1 className="text-[clamp(3.5rem,7vw,6rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--oh-text)]">Oasis H+</h1>
            <div className="mt-6 grid lg:grid-cols-12">
              <p className="text-pretty text-lg leading-8 text-[var(--oh-muted)] md:text-xl md:leading-9 lg:col-span-9">
                Oasis H+ is a research prototype I designed and built: an AI health assistant that learns your normal from a smartwatch, says only what the data supports, and leaves the last word to you.
              </p>
            </div>

            <div className="mt-10 grid gap-8 md:mt-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-8">
                <IntroVideo />
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6 text-[var(--oh-faint)]">
                  <span>The introduction film, three minutes.</span>
                  <a
                    href={VIDEO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--oh-text)] underline decoration-[var(--oh-line-strong)] underline-offset-4 transition-colors hover:decoration-[var(--oh-accent)]"
                  >
                    Watch on YouTube <ArrowUpRight size={14} strokeWidth={1.8} />
                  </a>
                </p>
              </div>

              <aside className="lg:col-span-4">
                <a
                  href={DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-[var(--oh-text)] px-5 py-3.5 text-base font-medium text-[var(--oh-bg)] transition-colors duration-200 hover:bg-[var(--oh-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--oh-accent)] active:translate-y-px"
                >
                  Try the live demo
                  <ArrowUpRight size={18} strokeWidth={1.8} />
                </a>
                <p className={`mt-2.5 ${caption}`}>Runs in the browser on demo data. The first reply can take up to a minute.</p>
                <dl className="mt-8">
                  {metadata.map((item) => (
                    <div key={item.label} className="border-t border-[var(--oh-line)] py-3.5">
                      <dt className="text-[0.8125rem] text-[var(--oh-faint)]">{item.label}</dt>
                      <dd className="mt-1 text-sm leading-6 text-[var(--oh-text)]">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
          </header>

          {/* The problem */}
          <section className={section}>
            <SectionHeading group="The problem">Two questions a watch can't answer</SectionHeading>
            <DayOnTheWrist />
            <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-10">
              <p className={`${body} lg:col-span-6`}>
                Wearable apps have started answering these questions with AI coaches. Their answers can decide what your day meant before you have had a say.
              </p>
              <p className="text-pretty text-xl font-medium leading-[1.45] tracking-[-0.01em] text-[var(--oh-text)] lg:col-span-5 lg:col-start-8">
                I wanted an assistant that waits until it knows your normal, and asks before it decides what a day meant.
              </p>
            </div>
          </section>

          {/* Three rules */}
          <section className={section}>
            <SectionHeading group="The idea">Three rules I built it on</SectionHeading>
            <ol className="grid gap-x-10 gap-y-10 md:grid-cols-3">
              {rules.map((item, index) => (
                <li key={item.id} className="border-t border-[var(--oh-line-strong)] pt-5">
                  <a href={`#${item.id}`} className="group flex h-full flex-col">
                    <span className="text-sm tabular-nums text-[var(--oh-faint)]">0{index + 1}</span>
                    <span className="mt-3 text-pretty text-2xl font-medium leading-tight tracking-[-0.02em] text-[var(--oh-text)] decoration-[var(--oh-accent)] underline-offset-[6px] group-hover:underline">
                      {item.rule}
                    </span>
                    <span className={`mt-3 block ${body}`}>{item.copy}</span>
                    <span className="mt-5 block text-sm leading-6 text-[var(--oh-text)]">{item.proof}</span>
                    <span className="mt-auto flex items-center justify-between gap-3 pt-6 text-[0.8125rem] text-[var(--oh-faint)]">
                      <span>{item.layer}</span>
                      <ArrowDown size={15} strokeWidth={1.8} className="shrink-0 transition-transform duration-200 group-hover:translate-y-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </section>

          {/* Rule 01 */}
          <section id="oh-rule-1" className={`scroll-mt-24 ${section}`}>
            <SectionHeading
              label="Rule 01"
              group="Rule 01"
              intro="To judge a walk, the assistant needs two things: what you did, and how your heart usually recovers. I collected three rounds of data with a Garmin smartwatch: 5 people, 12 sessions, 24 brisk walks."
            >
              Learn your normal first
            </SectionHeading>

            <h3 className={`mb-5 ${h3}`}>What you did</h3>
            <ScoreJourney />

            <div className="mt-16 md:mt-20">
              <h3 className={h3}>How you recover</h3>
              <p className={`mt-3 max-w-[44rem] ${body}`}>
                After a brisk walk, heart rate falls along a curve. Its time constant, τ, depends mostly on the person and barely on how hard the walk was.
              </p>
              <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-10">
                <figure className="overflow-hidden rounded-xl bg-black ring-1 ring-white/10 lg:col-span-8">
                  <img
                    src={`${IMG}/tau-curve.webp`}
                    alt="Heart rate after the stop: about 4 percent of the walk's effect is left at two minutes"
                    loading="lazy"
                    decoding="async"
                    className="block w-full"
                  />
                </figure>
                <dl className="grid content-start gap-6 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                  <div className="border-t border-[var(--oh-line-strong)] pt-4">
                    <dt className="text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--oh-text)]">38 s</dt>
                    <dd className={`mt-2 ${small}`}>Median τ across 20 reliable fits</dd>
                  </div>
                  <div className="border-t border-[var(--oh-line-strong)] pt-4">
                    <dt className="text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--oh-text)]">78%</dt>
                    <dd className={`mt-2 ${small}`}>of the variation in τ is between people</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-16 grid gap-5 border-t border-[var(--oh-line)] pt-10 md:mt-20 md:grid-cols-12 md:gap-10">
              <p className="text-[clamp(3rem,6vw,5rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--oh-accent)] md:col-span-4">0 of 37</p>
              <div className="md:col-span-8">
                <p className="text-pretty text-[clamp(1.25rem,2vw,1.6rem)] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--oh-text)]">
                  No model was significantly better than the person's own history at predicting heart rate two minutes after a walk.
                </p>
                <p className={`mt-3 ${body}`}>By then about 4% of the walk's effect is left, so the app compares every reading with the person's own history.</p>
              </div>
            </div>

            <div className="mt-16 grid items-center gap-8 md:mt-20 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-6">
                <p className="text-sm text-[var(--oh-faint)]">In the app</p>
                <h3 className={`mt-2 ${h3}`}>Every walk is compared with your usual</h3>
                <p className={`mt-3 ${body}`}>
                  Walk Effort on Today reads +9 bpm against a dashed line at “0 = your usual”, drawn from your last 13 walks.
                </p>
              </div>
              <div className={`flex justify-center px-8 py-8 md:col-span-5 md:col-start-8 ${well}`}>
                <PhoneClip src={`${IMG}/clips/u3.mp4`} label="Walk Effort against your usual, then a rating after the walk" className="w-full max-w-[13rem]" />
              </div>
            </div>

            <details className="group mt-16 rounded-xl border border-[var(--oh-line-strong)] md:mt-20">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-medium text-[var(--oh-text)] [&::-webkit-details-marker]:hidden">
                See the numbers behind this
                <ArrowDown size={16} strokeWidth={1.8} className="shrink-0 text-[var(--oh-muted)] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="space-y-6 border-t border-[var(--oh-line)] p-6 md:p-8">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-sm">
                    <thead>
                      <tr className="border-b border-[var(--oh-line-strong)]">
                        <th className={th}>Round 1 method</th>
                        <th className={`${th} text-right`}>Accuracy</th>
                        <th className={`${th} !pr-0 text-right`}>Macro-F1</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--oh-line)]">
                      {methods.map((row) => (
                        <tr key={row.name}>
                          <td className={`${td} text-[var(--oh-text)]`}>{row.name}</td>
                          <td className={`${td} text-right tabular-nums text-[var(--oh-muted)]`}>{row.acc}</td>
                          <td className={`${td} !pr-0 text-right tabular-nums text-[var(--oh-muted)]`}>{row.f1}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <figure className="overflow-hidden rounded-lg bg-white">
                    <img
                      src={`${IMG}/fig4-3.webp`}
                      alt="Recognition results against the number of labelled windows per class, with and without the calibration walk"
                      loading="lazy"
                      decoding="async"
                      className="block w-full"
                    />
                    <figcaption className="bg-[var(--oh-surface)] px-5 py-3 text-pretty text-[0.8125rem] leading-5 text-[var(--oh-muted)]">
                      Recognition with (solid) and without (dashed) the calibration walk.
                    </figcaption>
                  </figure>
                  <figure className="overflow-hidden rounded-lg bg-white">
                    <img
                      src={`${IMG}/fig5-2.webp`}
                      alt="Cross-day reliability of recovery measures, τ and HRR60 against the heart-rate rise, and τ from automatic against logged stop points"
                      loading="lazy"
                      decoding="async"
                      className="block w-full"
                    />
                    <figcaption className="bg-[var(--oh-surface)] px-5 py-3 text-pretty text-[0.8125rem] leading-5 text-[var(--oh-muted)]">
                      Cross-day ICC: τ 0.79, from four people. τ barely moves with how hard the walk was.
                    </figcaption>
                  </figure>
                </div>
              </div>
            </details>
          </section>

          {/* Rule 02 */}
          <section id="oh-rule-2" className={`scroll-mt-24 ${section}`}>
            <SectionHeading
              label="Rule 02"
              group="Rule 02"
              intro="Until there is enough history, the assistant makes no comparison. When it does make a claim, it shows where the claim came from."
            >
              Say only what the data supports
            </SectionHeading>
            <StoryCards cards={rule2Cards} />

            <div className="mt-16 md:mt-20">
              <h3 className={h3}>When it holds back</h3>
              <dl className="mt-6 grid gap-6 md:grid-cols-3 md:gap-10">
                {thresholds.map((item) => (
                  <div key={item.value} className="border-t border-[var(--oh-line-strong)] pt-4">
                    <dt className="text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--oh-text)]">{item.value}</dt>
                    <dd className={`mt-2 ${small}`}>{item.copy}</dd>
                  </div>
                ))}
              </dl>
              <p className={`mt-6 ${body}`}>Below these numbers, the agent says in one sentence that there isn't enough data yet.</p>
            </div>

            <div className="mt-16 md:mt-20">
              <h3 className={`mb-6 ${h3}`}>How one question runs</h3>
              <AgentFlow />
              <p className={`mt-8 max-w-[52rem] ${small}`}>
                The run log, idempotency, audit trail and versioned memory are adapted from an agent runtime I designed in an earlier industry project.
              </p>
            </div>
          </section>

          {/* Rule 03 */}
          <section id="oh-rule-3" className={`scroll-mt-24 ${section}`}>
            <SectionHeading
              label="Rule 03"
              group="Rule 03"
              intro="The agent can only draft. What a walk meant, what to remember and what to do next stay your call."
            >
              Leave the last word to you
            </SectionHeading>
            <StoryCards cards={rule3Cards} />
            <p className={`mt-10 max-w-[52rem] ${body}`}>
              If a walk was logged as a run, you can correct it. The fix is saved as a new version marked “You reported”, and the original stays on record.
            </p>

            <div className="mt-16 md:mt-20">
              <h3 className={`mb-6 ${h3}`}>What leaves your phone</h3>
              <PrivacySplit />
              <p className={`mt-6 max-w-[52rem] ${small}`}>
                Two gaps stay open: free text typed in cloud mode still leaves the device, and computing on the phone is a design plan that currently runs in a local Core service.
              </p>
            </div>
          </section>

          {/* In use */}
          <section className={section}>
            <SectionHeading group="In use" intro="A day in the demo: after a five-hour night, a brisk walk at noon.">
              One day with Oasis H+
            </SectionHeading>
            <ol className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
              {journey.map((step, index) => (
                <li key={step.title} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-auto">
                  <PhoneShot src={step.image} alt={step.copy} />
                  <p className="mt-4 flex gap-2 text-sm font-medium text-[var(--oh-text)]">
                    <span className="tabular-nums text-[var(--oh-faint)]">0{index + 1}</span>
                    <span>{step.title}</span>
                  </p>
                  <p className={`mt-1.5 ${small}`}>{step.copy}</p>
                </li>
              ))}
            </ol>

            <div className={`mt-16 grid gap-8 overflow-hidden p-7 md:mt-20 md:grid-cols-12 md:items-center md:gap-10 md:p-10 ${well}`}>
              <div className="md:col-span-7">
                <p className="text-pretty text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--oh-text)]">
                  Ask Advisor why today's walk felt harder.
                </p>
                <p className={`mt-4 max-w-[34rem] ${body}`}>
                  The prototype runs on demo data and answers through a live model. If the model call fails, the same tools answer from an offline engine.
                </p>
                <a
                  href={DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--oh-text)] px-6 py-3 text-base font-medium text-[var(--oh-bg)] transition-colors duration-200 hover:bg-[var(--oh-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--oh-accent)] active:translate-y-px"
                >
                  Open the live demo
                  <ArrowUpRight size={18} strokeWidth={1.8} />
                </a>
                <p className={`mt-8 flex flex-wrap gap-x-2 gap-y-1 ${caption}`}>
                  {deployment.map((item, index) => (
                    <span key={item} className="flex gap-2">
                      {index > 0 && <span aria-hidden="true">·</span>}
                      <span>{item}</span>
                    </span>
                  ))}
                </p>
              </div>
              <div className="mx-auto h-72 w-full max-w-[15rem] overflow-hidden md:col-span-5 md:-mb-10 md:h-[26rem] md:max-w-[17rem]">
                <PhoneShot src={`${IMG}/screens/journey-advisor.webp`} alt="Advisor checks four sources, then answers" />
              </div>
            </div>

            <div className="mt-12">
              <p className="text-sm text-[var(--oh-faint)]">Live-model runs on seeded demo data</p>
              <ul className="mt-4 grid gap-6 md:grid-cols-3 md:gap-10">
                {liveRuns.map((run) => (
                  <li key={run.time} className="border-t border-[var(--oh-line-strong)] pt-4">
                    <p className="text-3xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--oh-text)]">{run.time}</p>
                    <p className="mt-2 text-pretty text-sm leading-6 text-[var(--oh-text)]">{run.question}</p>
                    {run.note && <p className={`mt-1 ${caption}`}>{run.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
            <p className={`mt-10 max-w-[52rem] ${small}`}>
              I fixed the recognition output as a JSON contract first, so mock data and real results share one interface. AI coding assistants wrote the preprocessing and Round 3 analysis code under my direction; I set the questions, splits and reliability criteria, and checked the runs against local results.
            </p>
          </section>

          {/* Reflection */}
          <section className={section}>
            <SectionHeading group="Reflection" intro="Measured against its own three rules, v1 falls short in four places. I'm rebuilding these in v2.">
              What v1 got wrong
            </SectionHeading>
            <ul className="grid gap-x-10 md:grid-cols-2">
              {v1Problems.map((problem) => (
                <li key={problem.title} className="border-t border-[var(--oh-line)] py-6">
                  <p className="text-[0.8125rem] text-[var(--oh-accent)]">{problem.rule}</p>
                  <p className="mt-2 text-pretty text-lg font-medium leading-snug tracking-[-0.01em] text-[var(--oh-text)]">{problem.title}</p>
                  <p className={`mt-1.5 ${small}`}>{problem.copy}</p>
                </li>
              ))}
            </ul>

            <div className="mt-16 md:mt-20">
              <h3 className={h3}>How strong the evidence is</h3>
              <ul className="mt-6 border-b border-[var(--oh-line)]">
                {claims.map((row) => (
                  <li key={row.claim} className="grid gap-x-6 gap-y-1.5 border-t border-[var(--oh-line)] py-4 md:grid-cols-12 md:items-baseline">
                    <p className="text-pretty text-base leading-6 text-[var(--oh-text)] md:col-span-5">{row.claim}</p>
                    <p className={`text-sm font-medium md:col-span-2 ${verdictTone[row.tone]}`}>{row.verdict}</p>
                    <p className={`md:col-span-5 ${small}`}>{row.evidence}</p>
                  </li>
                ))}
              </ul>
              <p className={`mt-5 max-w-[52rem] ${small}`}>
                Limits: five participants and 24 bouts, wrist optical heart rate with no chest-strap reference, and demo data in the interface.
              </p>
            </div>
          </section>

          {/* Next */}
          <section className={section}>
            <SectionHeading group="Next">The question v1 left me with</SectionHeading>
            <p className={`max-w-[44rem] ${body}`}>
              Rule 02 decides whether the assistant should speak. It does not decide how. On a low-recovery morning, these two replies start very different conversations.
            </p>
            <div className="mt-8">
              <TwoReplies />
            </div>
            <p className={`mt-8 max-w-[44rem] ${body}`}>
              The second leaves room for your own reading of the day. It could also feel like one more task to someone who only wants to know whether to train.
            </p>
            <p className="mt-8 max-w-[52rem] text-pretty text-[clamp(1.3rem,2.2vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--oh-text)]">
              When should an assistant answer, and when should it ask, while leaving you free to take the answer and go? That is the question I'm taking into v2.
            </p>

            <div className="mt-16 md:mt-20">
              <h3 className={h3}>My role</h3>
              <div className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
                {contributions.map((group) => (
                  <div key={group.title} className="border-t border-[var(--oh-line-strong)] pt-4">
                    <h4 className="text-sm font-medium text-[var(--oh-text)]">{group.title}</h4>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-[var(--oh-muted)]">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="border-t border-[var(--oh-line)] pt-16">
            <CaseStudyThread slug={SLUG} />
          </div>
        </div>
      </article>
    </LocalizedContent>
  );
}
