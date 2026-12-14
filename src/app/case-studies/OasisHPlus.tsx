import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { LocalizedContent } from '../i18n/LocalizedContent';
import { useLanguage } from '../context/LanguageContext';
import { oasisTranslations } from '../i18n/caseStudyTranslations';
import { CaseStudyThread, MainLineTag } from '../components/CaseStudyThread';

import { SensingPipeline } from './SensingPipeline';
import { SensingTrials } from './SensingTrials';
import { OasisRecoveryCurve } from './OasisRecoveryCurve';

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
  '--oh-muted': '#bdb4ab',
  '--oh-faint': '#a59b92',
  '--oh-line': '#2a2623',
  '--oh-line-strong': '#3d3833',
  '--oh-accent': '#f2994a',
  '--oh-teal': '#5fc3c4',
  '--project-accent': '#f2994a',
  '--project-muted': '#bdb4ab',
  '--project-nav-surface': 'rgba(26, 24, 22, 0.92)',
  '--project-thread-surface': '#1a1816',
  '--project-thread-dot': '#121110',
} as CSSProperties;

const metadata = [
  { label: 'Type', value: 'Research prototype · CMS6001 and COMP6710, PolyU Doctor of AI' },
  { label: 'Duration', value: 'Sep - Nov 2026' },
  { label: 'Role', value: 'Product design, wearable data collection, ML experiments and app development' },
  { label: 'Stack', value: 'Python, FastAPI, qwen3.7-plus, Flutter Web and Figma' },
];

const layers = [
  {
    id: 'oh-rule-1',
    layer: 'Sensing',
    question: 'What activity did I do, and when did it start and end?',
    copy: 'Identify the activity from wrist movement and mark its start and end times.',
  },
  {
    id: 'oh-rule-2',
    layer: 'Understanding',
    question: 'How did I perform compared with past sessions, and what was different this time?',
    copy: 'From the moment exercise stops, measure the heart rate response and recovery rate. Compare both with the personal baseline already established from past sessions of the same activity to see how recovery differs from usual.',
  },
  {
    id: 'oh-rule-3',
    layer: 'Caring',
    question: 'When should the agent offer advice, and what advice fits the user’s current situation?',
    copy: 'The agent considers how this workout differs from the personal baseline, recent changes in the user’s life and how they felt to decide whether to reach out. If it needs more context, it asks about the user’s experience first. When the evidence supports a change, it explains why and suggests what to adjust next time.',
  },
];

type StoryCard = { title: string; caption: string; image?: string; clip?: string };

const baselineCards: StoryCard[] = [
  {
    title: 'A new user’s first week',
    caption: 'Day 3 of 7: the Recovery card says “No comparison yet”.',
    image: `${IMG}/screens/today-learning.webp`,
  },
  {
    title: 'The timeline shows when you weren’t wearing your device',
    caption: 'The timeline marks the gap as “Not worn”.',
    clip: `${IMG}/clips/u1.mp4`,
  },
  {
    title: 'Check a reading',
    caption: 'Why this reading: what it was compared with, the data quality and the method.',
    image: `${IMG}/screens/journey-why.webp`,
  },
];

const thresholds = [
  { value: '5', copy: 'similar walks before a walk is compared with your usual' },
  { value: '7', copy: 'nights before sleep is compared with your usual' },
  { value: '3', copy: 'similar events before it reports a pattern' },
];

const memoryCards: StoryCard[] = [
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

const walkSteps = [
  {
    title: 'The reading',
    copy: 'At the same cadence, heart rate was 9 bpm higher than usual during the walk.',
    screen: 'journey-session',
  },
  {
    title: 'The comparison',
    copy: 'The app shows the 12 walks behind the comparison. Heart rate was available for 98% of this walk.',
    screen: 'journey-why',
  },
  {
    title: 'The conversation',
    copy: 'Advisor suggests two possibilities: a short night and the heat. This reading alone cannot tell us the cause.',
    screen: 'journey-advisor',
  },
];

const liveRuns = [
  { time: '16.4 s', question: 'Sleep compared with usual' },
  { time: '9.1 s', question: 'Step count, asked in Chinese' },
  { time: '34.1 s', question: 'Why did today’s walk feel harder?', note: '4 tools, 3 requests, about US$0.0038' },
];

const deployment = ['Flutter Web on Vercel', 'FastAPI on Render', 'qwen3.7-plus', 'Offline fallback engine'];

const v1Problems = [
  { area: 'Product and design', title: 'Remove placeholder scores.', copy: 'Energy, Vitality and Defense on Today are demo numbers with no algorithm.' },
  { area: 'Understanding', title: 'Recovery still uses bpm.', copy: 'I estimated τ offline. The prototype does not compare it with a personal baseline.' },
  { area: 'Sensing', title: 'Add the calibration walk.', copy: 'Nothing in the app asks for the 60-second walk.' },
  { area: 'Caring', title: "Feedback goes nowhere.", copy: '“Does this match how you feel?” shows a thank-you and saves nothing, so it cannot change the next reading.' },
];

const claims = [
  { claim: 'Activity recognition for new participants', verdict: 'Pilot result', tone: 'yes', evidence: 'New participants: macro-F1 0.645 without calibration, 0.825 after a 60-second walk, 0.853 with five extra labelled windows per class.' },
  { claim: 'τ reflects the person and is stable across days', verdict: 'Partly', tone: 'part', evidence: 'ICC 0.79, four people, wide interval' },
  { claim: 'Motion features make two-minute forecasts better', verdict: 'No clear gain', tone: 'no', evidence: 'The rolling test included 12 walks from four people.' },
  { claim: 'The agent answers from evidence and asks before saving', verdict: 'Holds in tests', tone: 'yes', evidence: '21 tests and live-model runs; user value not yet studied' },
  { claim: 'On-device processing', verdict: 'Partly', tone: 'part', evidence: 'The demo uses sample data. On-device processing is still a design goal.' },
  { claim: 'Asking first helps people read their own day', verdict: 'Not tested', tone: 'none', evidence: 'No user study yet. This is the v2 question.' },
];

const contributions = [
  {
    title: 'Product and design',
    items: ['Product concept and scope', 'Information architecture', 'Figma design and the Today redesign', 'Interaction rules for confirmation, correction and evidence', 'Demo script and video'],
  },
  {
    title: 'Research and data',
    items: ['Two rounds of data collection and three rounds of experiments', 'FIT preprocessing', 'Recognition experiments, leakage audit and calibration walk', 'Recovery analysis with τ, and forecasting'],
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

const section = 'border-t border-[var(--oh-line)] py-14 md:py-20';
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

function SectionHeading({ id, children, intro }: { id: string; children: ReactNode; intro?: string }) {
  return (
    <div className="mb-7 space-y-4 md:mb-10">
      <h2
        id={id}
        data-chapter
        className="scroll-mt-24 text-balance text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-[1.16] tracking-[-0.03em] text-[var(--oh-text)]"
      >
        {children}
      </h2>
      {intro && <p className={body}>{intro}</p>}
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
  const learning = src.endsWith('/today-learning.webp');
  return <img src={src} alt={alt} width={learning ? 716 : 502} height={learning ? 1450 : 1073} loading="lazy" decoding="async" className={`block w-full ${className}`} />;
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

function WalkThrough() {
  const tr = useTr();
  const [selected, select] = useState(0);
  return (
    <div className="grid items-center gap-5 md:grid-cols-[5fr_7fr] md:gap-12 lg:gap-20">
      <div className="order-last flex justify-center overflow-hidden rounded-2xl bg-[var(--oh-surface)] pt-6 md:order-first md:pt-9" aria-live="polite" id="walk-screen">
        <PhoneShot
          src={`${IMG}/screens/${walkSteps[selected].screen}.webp`}
          alt={tr(walkSteps[selected].copy)}
          className="max-w-[14rem] md:max-w-[16rem]"
        />
      </div>
      <div>
        <p className="mb-4 text-sm tabular-nums text-[var(--oh-faint)]">{tr('Demo data · 12:35 pm')}</p>
        <p className="text-[clamp(3rem,6vw,5.25rem)] font-semibold leading-none tracking-[-0.05em] text-[var(--oh-accent)]">
          +9 <span className="text-[0.42em] font-medium tracking-normal">bpm</span>
        </p>
        <div className="mt-7 border-y border-[var(--oh-line-strong)]">
          {walkSteps.map((step, i) => (
            <button
              key={step.screen}
              type="button"
              aria-pressed={i === selected}
              aria-controls="walk-screen"
              onClick={() => select(i)}
              className="block w-full cursor-pointer border-t border-[var(--oh-line)] py-4 text-left first:border-t-0 focus-visible:outline-2 focus-visible:outline-[var(--oh-accent)] md:py-5"
            >
              <span className={`flex items-center gap-3 text-lg font-medium ${i === selected ? 'text-[var(--oh-accent)]' : 'text-[var(--oh-text)]'}`}>
                <span className="text-xs tabular-nums">0{i + 1}</span>
                {tr(step.title)}
                <ArrowDown className={`ml-auto md:rotate-90 ${i === selected ? 'opacity-100' : 'opacity-40'}`} size={17} aria-hidden="true" />
              </span>
              <span className={`mt-2 block ${small}`}>{tr(step.copy)}</span>
            </button>
          ))}
        </div>
        <p className={`mt-3 ${caption}`}>{tr('Select a step to see the corresponding screen.')}</p>
      </div>
    </div>
  );
}

/** A question passing through the agent. */
function AgentFlow() {
  const tr = useTr();
  const steps = [
    { title: 'You ask', copy: '“Why did today’s walk feel harder?”' },
    { title: 'Safety check', copy: 'Chest pain or dizziness pauses the analysis and shows a seek-care card.' },
    { title: 'Router', copy: 'Fixed rules hand the question to one of six agents.' },
    { title: 'Tools', copy: 'Each agent may use only its own list, drawn from eleven tools.' },
    { title: 'Evidence check', copy: 'A filter removes sentences with numbers missing from both the message and tool results.' },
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
    { title: 'Excluded from the model request', items: ['Raw sensor signals', 'Beat-to-beat intervals', 'Full history'] },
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
    <div className="grid gap-x-5 gap-y-9 md:grid-cols-3">
      {cards.map((item) => (
        <figure key={item.title}>
          <div className={`flex justify-center overflow-hidden px-5 py-6 ${well}`}>
            <div className="w-full max-w-[12rem] md:max-w-[13rem]">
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

/** Two proposed responses to the same low recovery score. */
function TwoReplies() {
  const tr = useTr();
  const replies = [
    { label: 'Directs', text: 'Cut back on training today.' },
    { label: 'Asks', text: 'Your recovery looks different today. How do you feel?' },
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
  const { isCN } = useLanguage();
  return (
    <LocalizedContent translations={oasisTranslations}>
      <article className="relative min-h-[100dvh] bg-[var(--oh-bg)] text-[var(--oh-text)] antialiased" style={theme}>
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-12 pt-1 sm:px-8 md:pb-20 md:pt-3 lg:px-12">
          <Link
            to="/work"
            className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-[var(--oh-muted)] transition-colors hover:text-[var(--oh-text)]"
          >
            <ArrowLeft size={16} strokeWidth={1.7} />
            All projects
          </Link>

          {/* Header */}
          <header className="pb-10 md:pb-14">
            <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--oh-muted)]">
              <MainLineTag slug={SLUG} />
              <span aria-hidden="true">·</span>
              <span>PolyU Doctor of AI</span>
            </p>
            <h1 className="text-[clamp(3.5rem,7vw,6rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--oh-text)]">Oasis H+</h1>
            <div className="mx-auto mt-4 w-full space-y-2.5 text-pretty text-[0.9375rem] font-normal tracking-[-0.01em] text-[var(--oh-muted)] sm:text-base lg:mt-5 [&_p]:!leading-[1.58]">
              <p>My wearable already tracks my steps, heart rate and sleep. What I’d like AI to do is make sense of those records, spot patterns I’ve missed and offer advice without waiting for me to ask.</p>
              <p>Take my usual 15-minute walk after lunch. I’m walking at about the same cadence, but today it feels harder. Is this walk putting more strain on my body than usual? Should I adjust my next workout?</p>
              <p>I wanted to research those questions and build an app myself. I wanted it to use data synced from my wearable to identify each activity, work out when it started and ended, and compare my performance and exertion with my own baseline. If something changed enough to warrant attention, the AI could suggest what to adjust.</p>
              <p>That’s why I designed and built Oasis H+.</p>
              <p>I started with a small dataset and a question: could a pretrained model recognise a brisk walk from wrist motion with only a few labelled examples? To compare how quickly my heart rate recovered after each walk, I also needed to pinpoint the moment I stopped.</p>
              <p>
                That led me to design the app in three layers. <strong>Sensing</strong> identifies the activity and when it starts and stops. <strong>Understanding</strong> compares my heart rate during exercise and recovery afterwards with my personal baseline. It looks for recurring patterns alongside factors such as how much I slept the night before and the temperature that day. <strong>Caring</strong> is where the AI assistant uses those clues to decide when to offer advice and when to ask how I feel first.
              </p>
              <p>I collected smartwatch data in two rounds and ran three rounds of experiments to test activity recognition and heart rate recovery analysis in the first two layers. I then designed and built an interactive prototype using sample data to show how the assistant could help me explore why one lunchtime walk felt harder and what I might change next time.</p>
            </div>

            <div className="mt-7 grid gap-5 md:mt-9 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-8">
                <IntroVideo />
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6 text-[var(--oh-faint)]">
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
                <p className={`mt-2.5 ${caption}`}>Uses sample data. The first AI reply may take a minute.</p>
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

          <section className={section}>
            <SectionHeading id="oh-question">The core question</SectionHeading>
            <div className={`space-y-5 md:space-y-6 ${body}`}>
              <p>While researching health apps, I noticed a contradiction. Many apps with AI were quick to offer advice based on my health data. But to find out how a workout compared with my usual routine, I often had to know what to ask first. And before I had a chance to say how I felt, the AI might already have drawn its own conclusions.</p>
              <p>
                I saw a similar tension in a study of WHOOP Coach. Over two weeks, researchers followed 36 participants through diaries, interviews and chat logs. Some were willing to share details of their lives and expected specific answers grounded in their own records. When the first reply offered generic advice or repeated numbers they had already seen, some stopped there. The researchers also found that the Coach sometimes assumed people were following training or recovery plans they had never chosen.
                <a
                  href="https://research.chalmers.se/publication/548305/file/548305_Fulltext.pdf#page=21"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-fit items-center gap-1 text-sm text-[var(--oh-accent)] underline underline-offset-4 hover:text-[var(--oh-text)] focus-visible:outline-[var(--oh-accent)]"
                >
                  Give and Take, sections 4.3 and 5.1
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </p>
              <p className="text-lg font-medium leading-relaxed text-[var(--oh-text)] md:text-[1.1875rem]">
                That made me reconsider a question: Where should an AI health assistant take the initiative, and which judgments should it leave to the user?
              </p>
              <p>If my watch already knows when I started exercising, how long I exercised and how my heart rate changed, I want the assistant to use that information. It could find comparable workouts and point out patterns I might have missed. I want to be able to say how tired I felt that day, what was going on in my life and what I think mattered. I also want room to disagree with the assistant.</p>
              <p>Drawing on Carl Rogers’ humanistic approach to psychology, I wanted to put understanding, acceptance and honesty into practice in these conversations. My hypothesis is that an assistant could help people recognize their own patterns more accurately by pointing out changes supported by the data, being open about its uncertainties and listening to their accounts. Could they then decide together when advice would help and what would fit the situation?</p>
            </div>
          </section>

          <section className={section}>
            <SectionHeading id="oh-architecture">Research approach and three-layer architecture</SectionHeading>
            <div className={`space-y-4 ${body}`}>
              <p>I worked backwards from the moment the agent was about to speak. Before deciding what to tell someone, what changes could it spot in the data it already had? Could it look for connections with recent events in their life? For example, on days when their heart rate took longer than usual to recover after exercise, had they also slept less the night before?</p>
              <p>To assess how someone performed and how demanding the workout was, the system first needs to identify the activity and its start and end times from the watch data. From the moment the person stops, it can track how their heart rate recovers and compare that pattern with past sessions of the same activity under similar conditions. I wanted the agent to check its interpretation against how easy or hard the workout actually felt to the person and adjust it accordingly. That led me to divide the app into three layers.</p>
            </div>

            <ol className="mt-14 grid auto-rows-fr gap-y-14 md:mt-20 md:gap-y-20">
              {layers.map(({ id, layer, question, copy }, index) => (
                <li key={id} className="relative text-[1.625rem] md:text-[clamp(1.875rem,2.5vw,2.25rem)]">
                  {index < layers.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[1.5em] top-full mt-3 h-8 w-px bg-[var(--oh-accent)]/50 md:mt-4 md:h-12 lg:-bottom-16 lg:top-[1.75em] lg:mt-0 lg:h-auto"
                    />
                  )}
                  <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-3 lg:grid-cols-[auto_1fr_auto] lg:gap-x-8">
                    <h3 className={`text-[length:inherit] font-medium leading-[1.25] tracking-[-0.025em] text-[var(--oh-accent)] ${isCN ? 'lg:w-36' : 'lg:w-[7.5em]'}`}>
                      {layer}
                    </h3>
                    <div className="col-span-full row-start-2 space-y-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:pt-1">
                      <p className="text-balance text-lg font-medium !leading-[1.5] md:text-[1.3125rem]">{question}</p>
                      <p className="text-pretty text-base leading-relaxed text-[var(--oh-muted)]">{copy}</p>
                    </div>
                    <a
                      href={`#${id}`}
                      className="col-start-2 row-start-1 mt-1 justify-self-end whitespace-nowrap text-sm text-[var(--oh-muted)] underline decoration-[var(--oh-line-strong)] underline-offset-4 outline-offset-4 transition-colors hover:text-[var(--oh-accent)] hover:decoration-current focus-visible:text-[var(--oh-accent)] focus-visible:outline-[var(--oh-accent)] md:mt-2 lg:col-start-3"
                    >
                      {isCN ? `查看第 ${index + 3} 章` : `Chapter ${index + 3}`}
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={section}>
            <SectionHeading id="oh-rule-1">Sensing: activity recognition and timing</SectionHeading>
            <div className={`mb-7 space-y-4 md:mb-10 ${body}`}>
              <p>To analyse heart rate recovery after exercise, I first needed to pinpoint when the person stopped. My goal was to use six axes of motion data from the watch’s accelerometer and gyroscope to identify the activity and determine as precisely as possible when it started and ended.</p>
              <p>I designed the data collection protocol and built a dataset by labelling each activity and marking its start and end times. I then built and tested the full pipeline, from reading and preprocessing the signals to extracting features and classifying each activity.</p>
            </div>
            <div className="space-y-14 md:space-y-20">
              <div>
                <h3 className={h3}>Data pipeline for activity recognition</h3>
                <SensingPipeline />
              </div>

              <div>
                <h3 className={h3}>How I collected and labelled the data</h3>
                <p className={`mt-4 ${body}`}>I recorded wrist motion and heart rate with a Garmin watch. Two rounds of data collection supported three experiments.</p>
                <SensingTrials />
              </div>

              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
                <div className="md:col-span-6">
                  <p className="text-sm text-[var(--oh-faint)]">In the app</p>
                  <h3 className={`mt-2 ${h3}`}>The event chart in workout details</h3>
                  <p className={`mt-3 ${body}`}>
                    The proposed sensing layer combines a random forest and a classifier using HART features to identify the activity. It estimates the start time from consecutive predictions and detects the stop by finding a shift in mean wrist motion.
                  </p>
                  <p className={`mt-4 ${body}`}>
                    In the demo, the brisk walk starts at 12:35. The chart shows the switch from walking to rest at 12:50. That is where the understanding layer begins its analysis of heart rate recovery.
                  </p>
                  <p className={`mt-4 ${body}`}>
                    Users can tap a segment to confirm or correct the activity type. The next step is to let them add missing activities and edit start and end times. Confirmed records could then help check predictions and train future models.
                  </p>
                </div>
                <div className={`flex justify-center px-8 py-8 md:col-span-5 md:col-start-8 ${well}`}>
                  <PhoneClip src={`${IMG}/clips/brisk-walk.mp4`} label="Brisk Walk details showing the transition from walking to rest at 12:50" className="w-full max-w-[13rem]" />
                </div>
              </div>
            </div>
          </section>

          <section className={section}>
            <SectionHeading
              id="oh-rule-2"
              intro="I used the start and end of each walk to separate heart rate during exercise from recovery after stopping. To assess the effort, I needed a reference from the same person doing similar activities."
            >
              Understanding: heart rate response and personal baselines
            </SectionHeading>
            <div className="mb-14 grid items-center gap-9 lg:grid-cols-[1.55fr_1fr] lg:gap-16">
              <OasisRecoveryCurve isCN={isCN} />
              <div className="space-y-4">
                <h3 className={h3}>When the walk ends, a second clock starts</h3>
                <p className={body}>I could fit a recovery curve to 20 of the 24 walks. The time constant, τ, tells me how quickly the heart rate falls. The median was 38 seconds.</p>
                <p className={body}>In this small sample, differences between people accounted for 78% of the variation in τ. Before asking if a walk was too much for someone, I needed to know how quickly they usually recover.</p>
              </div>
            </div>
            <details className="group mt-8 rounded-xl border border-[var(--oh-line-strong)] md:mt-10">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-sm font-medium text-[var(--oh-text)] [&::-webkit-details-marker]:hidden">
                View the heart rate prediction and recovery experiments
                <ArrowDown size={16} strokeWidth={1.8} className="shrink-0 text-[var(--oh-muted)] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="space-y-6 border-t border-[var(--oh-line)] p-4 md:p-8">
                <h3 className={h3}>Could I predict heart rate two minutes after a walk?</h3>
                <dl className="mt-7 grid gap-6 sm:grid-cols-2 md:gap-10">
                  {[
                    { value: '6.36', name: 'Personal history alone' },
                    { value: '7.50', name: 'Ridge regression with watch-derived activity data' },
                  ].map(({ value, name }) => (
                    <div key={name} className="border-t border-[var(--oh-line-strong)] pt-4">
                      <dt className={small}>{name}</dt>
                      <dd className="mt-2 text-4xl font-medium tabular-nums tracking-tight">{value} <span className="text-lg">bpm</span></dd>
                    </div>
                  ))}
                </dl>
                <p className={`mt-4 ${caption}`}>Mean absolute error at two minutes. Lower is better. The sample was too small to establish a reliable difference.</p>
                <p className={small}>I ran 37 comparisons across three test setups. The reference was personal history for later sessions and seated heart rate for a new person. No model clearly beat its reference at two minutes.</p>
                <figure className="overflow-hidden rounded-lg bg-white">
                  <img
                    src={`${IMG}/fig5-2.webp`}
                    width={2000}
                    height={792}
                    alt="Cross-day reliability of recovery measures, τ and HRR60 against the heart-rate rise, and τ from automatic against logged stop points"
                    loading="lazy"
                    decoding="async"
                    className="block w-full"
                  />
                  <figcaption className="bg-[var(--oh-surface)] px-5 py-3 text-pretty text-[0.8125rem] leading-5 text-[var(--oh-muted)]">
                    For daily mean τ, the cross-day ICC was 0.79 in four people (95% CI: 0.18 to 0.98).
                  </figcaption>
                </figure>
                <p className={small}>Panel D compares recovery estimates for 17 brisk walks using two starting points. In the first brisk walk of participant 04’s third session, the automatic stop came 4.5 seconds late. That shifted the estimated recovery time constant (τ) from 34.4 to 63.6 seconds for the same heart rate recording.</p>
              </div>
            </details>
            <div className="mt-16 grid items-center gap-8 md:mt-20 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-6">
                <p className="text-sm text-[var(--oh-faint)]">In the app</p>
                <h3 className={`mt-2 ${h3}`}>Why I kept the +9 bpm reading</h3>
                <p className={`mt-3 ${body}`}>
                  I tried predicting heart rate two minutes after a walk. In 12 walks from four people, adding movement data didn’t reliably improve on personal history.
                </p>
                <p className={`mt-4 ${body}`}>So I went back to the question at lunchtime. At the same cadence, how much higher was my heart rate today? The app shows +9 bpm and lets me check the 12 walks behind it. Whether I pushed too hard is still an open question.</p>
              </div>
              <div className={`flex justify-center px-8 py-8 md:col-span-5 md:col-start-8 ${well}`}>
                <PhoneClip src={`${IMG}/clips/u3.mp4`} label="Walk Effort against your usual, then a rating after the walk" className="w-full max-w-[13rem]" />
              </div>
            </div>
            <p className={`mt-6 ${body}`}>In the demo, the assistant considers sleep and temperature alongside the walk. A single reading can’t tell me whether a short night or the heat made the walk feel harder.</p>
            <div className="mb-7 mt-12 space-y-3 md:mt-14">
              <h3 className={h3}>Which records count towards a baseline?</h3>
              <p className={body}>I set a minimum history for each comparison. If a reading looks surprising, you can check which records the app used.</p>
            </div>
            <StoryCards cards={baselineCards} />

            <div className="mt-12 md:mt-14">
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
          </section>

          <section className={section}>
            <SectionHeading
              id="oh-rule-3"
              intro="I designed the agent to use the comparison from the previous layer. Its harness controls which tools it can call, checks the numbers in its reply and asks for confirmation before saving a memory."
            >
              Caring: how the AI assistant offers advice
            </SectionHeading>
            <div>
              <h3 className={`mb-6 ${h3}`}>How Advisor handles the question</h3>
              <AgentFlow />
              <p className={`mt-8 max-w-[52rem] ${small}`}>
                I adapted the run log and versioned memory from an agent framework I designed for an earlier industry project. The number check catches invented figures, but it can’t tell if the explanation is right.
              </p>
            </div>
            <div className="mb-7 mt-12 space-y-3 md:mt-14">
              <h3 className={h3}>What the assistant remembers</h3>
              <p className={body}>When you mention a short night, Advisor drafts a note. You can change it or dismiss it before it becomes a memory.</p>
            </div>
            <StoryCards cards={memoryCards} />
            <p className={`mt-10 max-w-[52rem] ${body}`}>
              You can correct a walk logged as a run. The app keeps the original and marks the new version “You reported”. It does not recalculate the reading yet.
            </p>

            <div className="mt-12 md:mt-14">
              <h3 className={`mb-6 ${h3}`}>What the AI model receives</h3>
              <PrivacySplit />
              <p className={`mt-6 max-w-[52rem] ${small}`}>
                In cloud mode, the text you type goes to the model. The prototype runs calculations in a Core service, not on the phone.
              </p>
            </div>
          </section>

          <section className={section}>
            <SectionHeading
              id="oh-prototype"
              intro="I designed the Today screen in Figma, built the interface in Flutter Web and connected it to the assistant through FastAPI. The demo uses sample records in the same format as the experiment output."
            >
              Product design and prototype development
            </SectionHeading>
            <h3 className={h3}>Same cadence. Why was my heart rate higher?</h3>
            <p className={`mb-7 mt-3 ${body}`}>In this demo, you slept for 5 hours and 10 minutes. At noon you went for a 15-minute walk in 31 °C heat.</p>
            <WalkThrough />
            <div className={`mt-12 grid gap-8 overflow-hidden p-7 md:grid-cols-12 md:items-center md:gap-10 md:p-10 ${well}`}>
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
                <PhoneShot src={`${IMG}/screens/journey-today.webp`} alt="Today screen with the demo walk and a short night of sleep" />
              </div>
            </div>

            <details className="mt-8 border-y border-[var(--oh-line-strong)] py-5">
              <summary className="cursor-pointer text-base">How I built and tested the demo</summary>
              <p className="mt-6 text-sm text-[var(--oh-faint)]">Live-model runs on seeded demo data</p>
              <ul className="mt-4 grid gap-6 md:grid-cols-3 md:gap-10">
                {liveRuns.map((run) => (
                  <li key={run.time} className="border-t border-[var(--oh-line-strong)] pt-4">
                    <p className="text-3xl font-semibold tabular-nums tracking-[-0.03em] text-[var(--oh-text)]">{run.time}</p>
                    <p className="mt-2 text-pretty text-sm leading-6 text-[var(--oh-text)]">{run.question}</p>
                    {run.note && <p className={`mt-1 ${caption}`}>{run.note}</p>}
                  </li>
                ))}
              </ul>
              <p className={`mt-10 max-w-[52rem] ${small}`}>
                I fixed the recognition output as a JSON contract first, so mock data and real results share one interface. AI coding assistants wrote the preprocessing and Round 3 analysis code under my direction; I set the questions, splits and reliability criteria, and checked the runs against local results.
              </p>

              <div className="mt-12 md:mt-14">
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
            </details>
          </section>

          <section className={section}>
            <SectionHeading
              id="oh-findings"
              intro="A 60-second calibration walk improved activity recognition for new participants in this small sample. For heart rate two minutes after a walk, the models showed no clear improvement over personal history. I’d bring calibration and recovery analysis into the prototype before testing when the assistant should speak up."
            >
              Research findings and next steps
            </SectionHeading>
            <details className="mb-12 border-y border-[var(--oh-line-strong)]">
              <summary className="cursor-pointer py-5 text-base">How strong the evidence is</summary>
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
            </details>
            <h3 className={`mb-6 ${h3}`}>What I’d change before a user study</h3>
            <ul className="grid gap-x-10 md:grid-cols-2">
              {v1Problems.map((problem) => (
                <li key={problem.title} className="border-t border-[var(--oh-line)] py-6">
                  <p className="text-[0.8125rem] text-[var(--oh-accent)]">{problem.area}</p>
                  <p className="mt-2 text-pretty text-lg font-medium leading-snug tracking-[-0.01em] text-[var(--oh-text)]">{problem.title}</p>
                  <p className={`mt-1.5 ${small}`}>{problem.copy}</p>
                </li>
              ))}
            </ul>
            <h3 className={`mb-6 mt-12 ${h3}`}>Should the assistant ask first?</h3>
            <p className={`max-w-[44rem] ${body}`}>
              While looking at WHOOP, Oura and Garmin, I kept thinking about the moment a reading turns into advice. What if the assistant settles on an explanation before I’ve had a chance to say how I feel?
            </p>
            <p className={`mt-4 max-w-[48rem] ${body}`}>
              Carl Rogers’ writing on listening made me rethink the first sentence. Imagine waking up to a low recovery score. Which of these would you want to hear?
            </p>
            <div className="mt-8">
              <TwoReplies />
            </div>
            <p className={`mt-8 max-w-[44rem] ${body}`}>
              If I just want a quick answer, another question feels like work. I’d like to test both openings with the same reading, letting people ask for a direct answer or leave at any point. I’d look at what they understood, how much control they felt and how much effort it took.
            </p>
            <p className="mt-8 max-w-[52rem] text-pretty text-[clamp(1.3rem,2.2vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--oh-text)]">
              When should AI speak up, and when should it leave room for you to make sense of your own day?
            </p>

          </section>

          <div>
            <CaseStudyThread slug={SLUG} />
          </div>
        </div>
      </article>
    </LocalizedContent>
  );
}
