import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { ProjectSectionNavigator } from '../components/ProjectSectionNavigator';
import { useLanguage } from '../context/LanguageContext';
import { LocalizedContent } from '../i18n/LocalizedContent';
import { useLocalizedImage } from '../i18n/localizedImages';
import { bauhiniaMindTranslations } from '../i18n/caseStudyTranslations';
import { projects } from '../data/projects';

const BeforeEveningVR = lazy(() =>
  import('../case-studies/BeforeEveningVR').then((module) => ({ default: module.BeforeEveningVR })),
);
const SmartHospital = lazy(() =>
  import('../case-studies/SmartHospital').then((module) => ({ default: module.SmartHospital })),
);
const SmartMarathon = lazy(() =>
  import('../case-studies/SmartMarathon').then((module) => ({ default: module.SmartMarathon })),
);
const HealthcareServiceDesign = lazy(() =>
  import('../case-studies/HealthcareServiceDesign').then((module) => ({ default: module.HealthcareServiceDesign })),
);
const LarkGlobalMarketing = lazy(() =>
  import('../case-studies/LarkGlobalMarketing').then((module) => ({ default: module.LarkGlobalMarketing })),
);
const CBS5504Mandarin = lazy(() =>
  import('../case-studies/CBS5504Mandarin').then((module) => ({ default: module.CBS5504Mandarin })),
);
const OasisHPlus = lazy(() =>
  import('../case-studies/OasisHPlus').then((module) => ({ default: module.OasisHPlus })),
);

const caseStudies: Record<string, ReactNode> = {
  'bauhinia-mind': <BauhiniaMind />,
  'before-evening-vr': <BeforeEveningVR />,
  'tencent-micision-smart-hospital': <SmartHospital />,
  'tencent-micision-smart-marathon': <SmartMarathon />,
  'tencent-medical-cloud-o2o': <HealthcareServiceDesign />,
  'lark-global-marketing-website': <LarkGlobalMarketing />,
  'cbs5504-mandarin-cultural-evolution': <CBS5504Mandarin />,
  'oasis-hplus': <OasisHPlus />,
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.01,
    },
  },
};

const metadata = [
  { label: 'Type', value: 'MSc in Generative AI and the Humanities Capstone · Grade A+' },
  { label: 'Duration', value: 'Jan 2026 – Apr 2026' },
  { label: 'Role', value: 'Sole Researcher, Designer & Builder (UX Research, System Design, GraphRAG, Frontend)' },
  { label: 'Stack', value: 'Figma · React · Supabase Edge Functions · pgvector (3072d) · Neo4j · Gemini' },
  { label: 'Methods', value: 'IAM · Narrative Medicine · Know-Feel-Act · Research-through-Design' },
];

const coreProblems = [
  {
    title: 'Information Island',
    description:
      'Authoritative resources (Hospital Authority, university health services) are reliable but fragmented and non-conversational, making urgent decisions hard to execute.',
  },
  {
    title: 'Cultural Island',
    description:
      "Mainland-to-Hong Kong system mismatch—GP-first triage, public/private pathways, insurance differences, and language habits—creates persistent cross-cultural friction.",
  },
  {
    title: 'Emotional Island',
    description:
      'Students often receive either cold information without empathy or generic comfort without action, amplifying anxiety during moments of physical vulnerability.',
  },
];

const methodologyMapping = [
  {
    finding: 'Information Island',
    related: 'RAG / Grounded AI',
    principle: 'Reliable + actionable',
    translation: 'HK Sources + GraphRAG',
  },
  {
    finding: 'Cultural Island',
    related: 'IAM',
    principle: 'Bridge two systems',
    translation: 'Bilingual + pathway reasoning',
  },
  {
    finding: 'Emotional Island',
    related: 'Narrative Medicine + Know–Feel–Act',
    principle: 'Understand before acting',
    translation: 'A/B/C empathy policy',
  },
  {
    finding: 'Discontinuous Support',
    related: 'Bickmore / Generative Agents',
    principle: 'Continuity builds trust',
    translation: 'Cross-session memory',
  },
];

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isCN } = useLanguage();
  const externalUrl = projects.find((project) => project.slug === slug)?.externalUrl;
  const content = slug ? caseStudies[slug] : null;
  const isBeforeEvening = slug === 'before-evening-vr';
  const isSmartHospital = slug === 'tencent-micision-smart-hospital';
  const isSmartMarathon = slug === 'tencent-micision-smart-marathon';
  const isHealthcareServiceDesign = slug === 'tencent-medical-cloud-o2o';
  const isLarkGlobalMarketing = slug === 'lark-global-marketing-website';
  const isCBS5504Mandarin = slug === 'cbs5504-mandarin-cultural-evolution';
  const isOasisHPlus = slug === 'oasis-hplus';

  const projectTheme = isBeforeEvening
    ? ({
        '--project-accent': '#d2a934',
        '--project-muted': '#b8b09f',
        '--project-nav-surface': 'rgba(24, 22, 18, 0.88)',
      } as CSSProperties)
    : isSmartHospital
      ? ({
          '--project-accent': '#4c7399',
          '--project-muted': '#5e7185',
          '--project-nav-surface': 'rgba(247, 250, 253, 0.9)',
        } as CSSProperties)
      : isSmartMarathon
        ? ({
            '--project-accent': '#3f7c59',
            '--project-muted': '#5f746b',
            '--project-nav-surface': 'rgba(248, 252, 249, 0.9)',
          } as CSSProperties)
        : isHealthcareServiceDesign
          ? ({
              '--project-accent': '#6b78a0',
              '--project-muted': '#667187',
              '--project-nav-surface': 'rgba(248, 249, 253, 0.92)',
            } as CSSProperties)
          : isLarkGlobalMarketing
            ? ({
                '--project-accent': '#315be8',
                '--project-muted': '#5d6d89',
                '--project-nav-surface': 'rgba(247, 249, 255, 0.92)',
              } as CSSProperties)
            : isCBS5504Mandarin
              ? ({
                  '--project-accent': '#a94f20',
                  '--project-muted': '#6b584d',
                  '--project-nav-surface': 'rgba(247, 244, 239, 0.92)',
                } as CSSProperties)
              : isOasisHPlus
                ? ({
                    '--project-accent': '#f2994a',
                    '--project-muted': '#a89e93',
                    '--project-nav-surface': 'rgba(26, 24, 22, 0.92)',
                  } as CSSProperties)
        : undefined;

  if (externalUrl) return <ExternalProjectRedirect url={externalUrl} />;

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">{isCN ? '未找到该项目' : 'Project not found'}</p>
          <Link to="/work" className="underline" style={{ color: 'var(--warm-accent)' }}>
            {isCN ? '返回项目列表' : 'Back to Work'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[100dvh] pt-20 ${
        isBeforeEvening
          ? 'bg-[#11100e]'
          : isSmartHospital
            ? 'bg-[#f2f7fc]'
            : isSmartMarathon
              ? 'bg-[#f1f7f3]'
              : isHealthcareServiceDesign
                ? 'bg-[#f4f6fb]'
                : isLarkGlobalMarketing
                  ? 'bg-[#f3f6ff]'
                  : isCBS5504Mandarin
                    ? 'bg-[#f7f4ef]'
                    : isOasisHPlus
                      ? 'bg-[#121110]'
              : ''
      }`}
      style={projectTheme}
    >
      <Suspense fallback={<CaseStudyLoading />}>
        <ProjectSectionNavigator />
        <ImageZoomProvider>{content}</ImageZoomProvider>
      </Suspense>
    </div>
  );
}

function ExternalProjectRedirect({ url }: { url: string }) {
  useEffect(() => {
    window.location.replace(url);
  }, [url]);

  return (
    <div className="page-container min-h-[100dvh] pt-32">
      <a href={url} className="underline">Open project document on Feishu</a>
    </div>
  );
}

function CaseStudyLoading() {
  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12">
      <div className="h-11 w-40 rounded-2xl bg-black/5 motion-safe:animate-pulse" />
      <div className="mt-14 h-24 max-w-3xl rounded-2xl bg-black/5 motion-safe:animate-pulse" />
      <div className="mt-12 aspect-[16/7] rounded-2xl bg-black/5 motion-safe:animate-pulse" />
    </div>
  );
}

function BauhiniaMind() {
  return (
    <LocalizedContent translations={bauhiniaMindTranslations}>
      <article
      className="relative overflow-hidden py-20"
      style={{
        background:
          'radial-gradient(circle at 92% 8%, rgba(201, 43, 46, 0.18), transparent 24rem), radial-gradient(circle at 3% 72%, rgba(255, 255, 255, 0.55), transparent 22rem), linear-gradient(135deg, var(--bm-paper-soft) 0%, var(--bm-paper) 55%, #FBE5DE 100%)',
      }}
    >
      <div className="pointer-events-none absolute right-[-16rem] top-[-9rem] z-0 h-[24rem] w-[32rem] rotate-[-10deg] rounded-[6rem] bg-[var(--bm-red)] opacity-55 shadow-[0_28px_50px_rgba(122,16,35,0.16)]" />
      <div className="pointer-events-none absolute right-[-7rem] top-[11rem] z-0 hidden h-64 w-80 rounded-full bg-[#F1B996]/55 md:block" />

      <motion.div
        className="relative z-10 page-container"
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <motion.div variants={fadeUp}>
          <Link
            to="/work"
            className="mb-12 inline-flex items-center gap-2 text-sm text-[var(--bm-burgundy)] transition-opacity hover:opacity-70"
          >
            <ArrowLeft size={16} />
            All Projects
          </Link>
        </motion.div>

        <motion.div variants={fadeUp} className="mb-16">
          <h1 className="mb-4 text-[var(--bm-red)]" style={{ fontSize: '3rem', lineHeight: '1.1' }}>
            Bauhinia-Mind
          </h1>
          <p className="mb-8 text-xl text-[var(--bm-slate)]">
            An Empathic, Memory-Enabled AI Health Companion for Mainland Chinese Students in Hong Kong
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="not-prose mb-16 rounded-[1rem] border border-white/65 p-8 md:p-10"
          style={{ backgroundColor: '#fbfaf8' }}
        >
          <div className="flex flex-col gap-8 md:flex-row md:items-stretch md:gap-10">
            <div className="flex w-full flex-col md:w-[52%] md:flex-shrink-0">
              <div className="aspect-[16/9] overflow-hidden rounded-[0.625rem] border border-[var(--bm-slate)]/20 bg-black/5">
                <video
                  className="h-full w-full"
                  controls
                  preload="metadata"
                  poster="/videos/bauhinia-mind-intro-cover.jpg"
                >
                  <source src="/videos/bauhinia-mind-intro.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="mt-8 grid flex-1 grid-cols-2 content-start gap-x-10 gap-y-5">
                {metadata.map(({ label, value }) => (
                  <div key={label}>
                    <p
                      className="mb-0.5 text-[14px] uppercase tracking-widest text-black"
                      style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                    >
                      {label}
                    </p>
                    <p
                      className="text-[11px] leading-snug text-foreground"
                      style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                    >
                      {value}
                    </p>
                  </div>
                ))}
                <div>
                  <p
                    className="mb-0.5 text-[14px] uppercase tracking-widest text-black"
                    style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                  >
                    Links
                  </p>
                  <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-[var(--bm-burgundy)]">
                    <a
                      href="/docs/bauhinia-mind-final-report-2026.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-opacity hover:opacity-70"
                    >
                      Final report
                    </a>
                    <span className="text-[var(--bm-slate)]">·</span>
                    <a
                      href="/docs/bauhinia-mind-architecture-diagram.png"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-opacity hover:opacity-70"
                    >
                      Architecture diagram
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col md:pt-0">
              <h2
                className="mb-3 font-semibold text-[var(--bm-red)] font-['Work_Sans']"
                style={{ fontSize: '1.125rem' }}
              >
                Abstract
              </h2>
              <div
                className="space-y-4 text-[14px] leading-[1.8] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                <p>
                  Mainland Chinese students in Hong Kong often face a dual challenge: practical uncertainty in an
                  unfamiliar healthcare system and emotional stress during cross-cultural transition.
                </p>
                <p>
                  Bauhinia-Mind addresses this gap as a bilingual, memory-enabled, non-clinical AI companion that
                  integrates localized medical navigation and empathetic dialogue within one safety-aware
                  conversational pipeline.
                </p>
                <p>
                  Technically, the system combines hybrid GraphRAG retrieval (Supabase pgvector with
                  3072-dimensional embeddings + Neo4j structured reasoning), bilingual query enhancement, and a
                  structured Know-Feel-Act (A/B/C) empathy policy.
                </p>
                <p>
                  The current prototype has processed 30 localized Hong Kong medical documents, built a knowledge
                  graph with 1,188 nodes and 1,733 relations, and maintains average response latency under 2.5
                  seconds while preserving strict non-diagnostic boundaries.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="prose mb-16 max-w-none">
          <motion.div
            variants={fadeUp}
            className="mb-16"
          >
            <h2
              className="mb-6 text-[var(--bm-wine)]"
              style={{ fontSize: '1.5rem' }}
            >
              Overview
            </h2>
            <div className="mb-6">
              <h3
                className="mb-3 text-[14px] uppercase tracking-widest text-black"
                style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
              >
                Target problem
              </h3>
              <div
                className="space-y-3 text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                <p>
                  Mainland Chinese students in Hong Kong face a dual challenge: practical uncertainty in navigating
                  an unfamiliar healthcare system and emotional stress caused by cross-cultural transition.
                </p>
              </div>
            </div>
            <div className="mb-6 overflow-hidden rounded-[0.625rem] bg-white/70">
              <img
                src="/BG_AIMS_Target_Problem.webp"
                alt="Target problem overview diagram"
                className="h-full w-full object-cover"
              />
            </div>
            <h2
              className="mb-6 mt-12 text-[var(--bm-wine)]"
              style={{ fontSize: '1.5rem' }}
            >
              Research & Gap
            </h2>
            <div className="mb-10">
              <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
                User Research
              </p>
              <div className="mb-6">
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Research Approach
                </p>
                <div className="space-y-4">
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  A structured multi-dimensional questionnaire was designed around the complete healthcare-seeking
                  journey.
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  The framework examines each stage through five UX dimensions—Information, Decision, Culture,
                  Emotion, and Support—to identify where uncertainty, friction, and emotional stress emerge.
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  I ran it as an anonymous survey on Lark Forms in January 2026. Fifteen Mainland students in Hong
                  Kong responded: undergraduate, master's and PhD students aged 19 to 28, none of whom speak
                  Cantonese.
                </p>
                </div>
              </div>
              <div className="mb-8 grid gap-6 md:grid-cols-3">
                <FigPlaceholder
                  id="R1"
                  label="Student interview moment"
                  ratio="4:3"
                  imageSrc="/research-r1-student-interview.png"
                />
                <FigPlaceholder
                  id="R2"
                  label="Student context observation"
                  ratio="4:3"
                  imageSrc="/research-r2-student-context.png"
                />
                <FigPlaceholder
                  id="R3"
                  label="Group discussion / notes"
                  ratio="4:3"
                  imageSrc="/research-r3-group-discussion.png"
                />
              </div>
              <p
                className="mb-3 text-[14px] uppercase tracking-widest text-black"
                style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
              >
                Survey Results
              </p>
              <div className="mb-8 grid gap-6 md:grid-cols-3">
                <FigPlaceholder
                  id="S1"
                  label="Response overview: 15 valid answers"
                  caption="Response overview"
                  ratio="4:3"
                  imageSrc="/research-survey-overview-hd.png"
                  fit="contain"
                />
                <FigPlaceholder
                  id="S2"
                  label="Scale and multiple-choice results"
                  caption="Scale and multiple choice"
                  ratio="4:3"
                  imageSrc="/research-survey-stats-hd.png"
                  fit="contain"
                />
                <FigPlaceholder
                  id="S3"
                  label="Open-ended answers and recurring themes"
                  caption="Open-ended answers"
                  ratio="4:3"
                  imageSrc="/research-survey-open-ended-hd.png"
                  fit="contain"
                />
              </div>
              <FigPlaceholder
                id="R4"
                label="Pattern clustering of survey responses into information, cultural and emotional gaps"
                ratio="3:2"
                imageSrc="/research-pattern-clustering-hd.png"
                fit="contain"
                className="mb-4"
              />
              <p
                className="mb-8 text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                Clustering the survey responses folded the five dimensions into three. Information and Decision
                became Information. Culture stayed Culture. Emotion and Support became Emotion.
              </p>
              <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
                Market Research & Benchmark Matrix
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                <FigPlaceholder
                  id="M1"
                  label="Research positioning diagram of four services by documented capabilities"
                  ratio="4:3"
                  imageSrc="/research-positioning.webp"
                  fit="contain"
                />
                <FigPlaceholder
                  id="M2"
                  label="Service benchmark matrix of evidence-coded public features"
                  ratio="4:3"
                  imageSrc="/service-benchmark-matrix.webp"
                  fit="contain"
                />
              </div>
              <div className="mt-6 space-y-4">
                <p
                  className="text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Conclusion
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Across the four reviewed services, public documentation covers each dimension somewhere, but none
                  documents HK care navigation and ongoing conversational support together. Bauhinia-Mind is
                  designed for that combination; the positioning is a design target, not a validated result.
                </p>
                <div>
                  <p
                    className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                    style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                  >
                    Opportunity
                  </p>
                  <p
                    className="text-[15px] leading-[1.75] text-foreground"
                    style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                  >
                    The opportunity I am exploring is a non-clinical cultural host: reliable local information,
                    emotional understanding, and a clear next step, in one place.
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-text hidden not-prose rounded-[1rem] border border-white/65 bg-white/68 p-8 md:p-10">
              <div className="space-y-5">
              <div>
                <h3
                  className="mb-2 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Target problem
                </h3>
                <p
                  className="text-[14px] leading-[1.8] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Mainland Chinese students in Hong Kong face a dual challenge: practical uncertainty in navigating
                  an unfamiliar healthcare system and emotional stress caused by cross-cultural transition.
                </p>

                <div className="mt-4 flex flex-col gap-3">
                  {coreProblems.map((problem) => (
                    <div
                      key={problem.title}
                      className="rounded-xl border border-[var(--bm-orange)]/20 bg-[#FBE5DE]/55 px-4 py-3 shadow-sm"
                    >
                      <p
                        className="mb-1 text-[13px] font-semibold text-[var(--bm-burgundy)]"
                        style={{ fontFamily: "'Work Sans', sans-serif" }}
                      >
                        {problem.title}
                      </p>
                      <p
                        className="text-[12px] leading-relaxed text-[var(--bm-slate)]"
                        style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                      >
                        {problem.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3
                  className="mb-2 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  What this project aims
                </h3>
                <p
                  className="text-[14px] leading-[1.8] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Bauhinia-Mind translates cross-cultural healthcare barriers and acculturative stress among
                  mainland Chinese students in Hong Kong into a concrete system objective: combining
                  conversational emotional support with automated action cards for medical navigation to form a
                  closed-loop, real-time support workflow.
                  <br />
                  <br />
                  The system operates strictly within non-clinical boundaries and is positioned as a
                  &ldquo;cultural host&rdquo; that supports cross-cultural healthcare access and local adaptation, rather
                  than providing diagnosis or treatment.
                </p>
              </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mb-16"
          >
            <h2
              className="mb-6 text-[var(--bm-wine)]"
              style={{ fontSize: '1.5rem' }}
            >
              Related work
            </h2>
            <div className="not-prose rounded-[1rem] border border-white/65 p-8 md:p-10" style={{ backgroundColor: '#fbfaf8' }}>
              <div className="grid gap-5 md:grid-cols-2">
              <div>
              <div className="rounded-xl p-5">
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Reference
                </p>
                <p
                  className="mb-3 text-[13px] italic leading-relaxed text-[var(--bm-slate)]"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Bourhis, R. Y., Moise, L. C., Perreault, S., &amp; Senecal, S. (1997). Towards an
                  Interactive Acculturation Model: A social psychological approach. <em>International Journal
                  of Psychology</em>, 32(6), 369-386.
                </p>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Implication for design
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Mainland students in Hong Kong face both system unfamiliarity and identity stress.
                  Bauhinia-Mind models this as a dual challenge: practical pathway uncertainty and emotional
                  vulnerability.
                </p>
                <img
                  src="/related-iam.webp"
                  alt="Interactive Acculturation Model visual"
                  width={2501}
                  height={1383}
                  className="mt-4 block w-full"
                  style={{ height: 'auto' }}
                />
              </div>
              </div>

              <div className="rounded-xl p-5">
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Reference
                </p>
                <p
                  className="mb-3 text-[13px] italic leading-relaxed text-[var(--bm-slate)]"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Charon, R. (2006). <em>Narrative Medicine</em>. Oxford University Press. <br />
                  Krznaric, R. (2014). <em>Empathy: Why It Matters, and How to Get It</em>. Random House.
                </p>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Implication for design
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  The system operationalizes empathy into a structured Know-Feel-Act policy: acknowledge
                  emotion, gently follow up, then offer low-pressure executable next steps.
                </p>
                <img
                  src="/related-narrative.png"
                  alt="Narrative Medicine visual"
                  width={1024}
                  height={566}
                  className="mt-4 block w-full"
                  style={{ height: 'auto' }}
                />
              </div>

              <div className="rounded-xl p-5">
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Reference
                </p>
                <p
                  className="mb-3 text-[13px] italic leading-relaxed text-[var(--bm-slate)]"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Bickmore, T. W., &amp; Picard, R. W. (2005). Establishing and maintaining long-term
                  human-computer relationships. <em>TOCHI</em>, 12(2), 293-327. <br />
                  Park, J. S., et al. (2023). Generative agents: Interactive simulacra of human behavior.
                </p>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Implication for design
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Healthcare support benefits from continuity, not one-off answers. Bauhinia-Mind uses
                  cross-session memory to provide context-aware follow-up and build relational trust.
                </p>
                <img
                  src="/related-know-feel-act.png"
                  alt="Know Feel Act visual"
                  width={1024}
                  height={566}
                  className="mt-4 block w-full"
                  style={{ height: 'auto' }}
                />
              </div>

              <div className="rounded-xl p-5">
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Reference
                </p>
                <p
                  className="mb-3 text-[13px] italic leading-relaxed text-[var(--bm-slate)]"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Lewis, P., et al. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks.
                  <em> NeurIPS 33</em>. <br />
                  Fitzpatrick, K. K., Darcy, A., &amp; Vierhile, M. (2017). Delivering CBT using a fully
                  automated conversational agent. <em>JMIR Mental Health</em>, 4(2).
                </p>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Implication for design
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Pure generative chat is insufficient in healthcare-adjacent scenarios. Bauhinia-Mind
                  combines bilingual vector retrieval and Neo4j graph reasoning to improve factual reliability
                  while preserving supportive interaction.
                </p>
                <img
                  src="/related-emotional-design.png"
                  alt="Emotional Design visual"
                  width={1024}
                  height={566}
                  className="mt-4 block w-full"
                  style={{ height: 'auto' }}
                />
              </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="prose max-w-none">
          <CaseSection title="Methodology">
            <p className="mb-4 w-full max-w-none leading-relaxed text-[var(--bm-slate)]">
              Bauhinia-Mind translates cross-cultural healthcare challenges and humanistic theories into a
              grounded, empathetic, and safety-aware conversational pipeline.
            </p>
            <div className="mb-12 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/70 px-3 py-1 text-[var(--bm-burgundy)]">
                Grounded
              </span>
              <span className="rounded-full bg-white/70 px-3 py-1 text-[var(--bm-burgundy)]">
                Culturally Bridged
              </span>
              <span className="rounded-full bg-white/70 px-3 py-1 text-[var(--bm-burgundy)]">
                Empathetic
              </span>
            </div>

            <div
              className="mb-6 rounded-[1rem] p-8"
              style={{ backgroundColor: '#fbfaf8' }}
            >
              <p className="mb-6 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
                Related Work → Methodology Mapping Table
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[rgba(122,16,35,0.16)]">
                      {['Background Finding', 'Related Work', 'Design Principle', 'System Translation'].map(
                        (heading) => (
                          <th
                            key={heading}
                            className="px-3 py-3 text-[14px] uppercase tracking-widest text-black"
                            style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                          >
                            {heading}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {methodologyMapping.map((row) => (
                      <tr key={row.finding} className="border-b border-[rgba(122,16,35,0.08)] last:border-b-0">
                        <td
                          className="px-3 py-3.5 text-[15px] leading-[1.75] text-foreground"
                          style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                        >
                          {row.finding}
                        </td>
                        <td
                          className="px-3 py-3.5 text-[15px] leading-[1.75] text-foreground"
                          style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                        >
                          {row.related}
                        </td>
                        <td
                          className="px-3 py-3.5 text-[15px] leading-[1.75] text-foreground"
                          style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                        >
                          {row.principle}
                        </td>
                        <td
                          className="px-3 py-3.5 text-[15px] leading-[1.75] text-foreground"
                          style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                        >
                          {row.translation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mb-6 mt-8 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
                Expected Outcome
              </p>
              <div className="flex flex-col items-stretch gap-3 md:flex-row md:gap-4">
                <div className="flex min-h-[6.25rem] min-w-0 flex-1 flex-col justify-center rounded-lg bg-white/70 px-4 py-3">
                  <p
                    className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                    style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                  >
                    Background Problem
                  </p>
                  <p
                    className="text-[15px] leading-[1.75] text-foreground"
                    style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                  >
                    Fragmented · Unfamiliar · Emotionally unsupported
                  </p>
                </div>
                <p className="hidden self-center text-lg text-[var(--bm-orange)] md:block" aria-hidden="true">
                  →
                </p>
                <div className="flex min-h-[6.25rem] min-w-0 flex-1 flex-col justify-center rounded-lg bg-white/70 px-4 py-3">
                  <p
                    className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                    style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                  >
                    Bauhinia-Mind
                  </p>
                  <p
                    className="text-[15px] leading-[1.75] text-foreground"
                    style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                  >
                    Grounded · Culturally bridged · Empathetic
                  </p>
                </div>
                <p className="hidden self-center text-lg text-[var(--bm-orange)] md:block" aria-hidden="true">
                  →
                </p>
                <div className="flex min-h-[6.25rem] min-w-0 flex-1 flex-col justify-center rounded-lg bg-white/70 px-4 py-3">
                  <p
                    className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                    style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                  >
                    Outcome
                  </p>
                  <p
                    className="text-[15px] leading-[1.75] text-foreground"
                    style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                  >
                    Clear, executable next steps
                  </p>
                </div>
              </div>
              <p className="mb-6 mt-8 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
                Theoretical Framework
              </p>
              <div className="overflow-hidden rounded-[0.625rem] bg-white/70">
                <img
                  src="/methodology-pipeline.webp"
                  alt="Methodology pipeline diagram"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

          </CaseSection>

          <CaseSection title="Design Process">
            <div className="mb-6">
              <p
                className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
              >
                Design Translation & Product Architecture
              </p>
              <div className="space-y-4 pt-4">
              <div>
                <p
                  className="mb-1.5 text-[12px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  A → B · From Evidence to Principles
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Research findings, market gaps, and theoretical insights were synthesized into a small set of
                  design principles. This creates a consistent decision framework rather than translating individual
                  findings directly into isolated features.
                </p>
              </div>
              <div>
                <p
                  className="mb-1.5 text-[12px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  B → C · From Principles to Capabilities
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Abstract principles were converted into concrete product capabilities that can be designed,
                  implemented, and evaluated. This step ensures that each capability has a clear rationale and
                  directly supports a defined user or system need.
                </p>
              </div>
              <div>
                <p
                  className="mb-1.5 text-[12px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  C → D · From Capabilities to Architecture
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  The capabilities were then organized according to their role in the overall experience: visible
                  user-facing functions, intelligent support mechanisms, and underlying grounding and safety
                  infrastructure. This clarifies how different capabilities work together as one coherent system.
                </p>
              </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-[0.625rem] bg-white/70">
              <img
                src="/design-process.webp"
                alt="Bauhinia-Mind design process diagram"
                className="block h-auto w-full"
              />
            </div>
            <div className="mt-8">
              <p
                className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
              >
                Prototype Journey
              </p>
              <div className="space-y-4 pt-4">
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  From core capabilities to a continuous interaction experience
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  The prototype was structured around the user journey rather than individual screens, allowing each
                  core capability to be tested at the moment it becomes meaningful.
                </p>
              </div>
              <div className="mt-4 overflow-hidden rounded-[0.625rem] bg-white/70">
                <PrototypeJourneyInteractive />
              </div>
            </div>

          </CaseSection>

          <CaseSection title="System Architecture">
            <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
              What does the system consist of?
            </p>
            <div className="mb-6 space-y-4">
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                Bauhinia-Mind is built as a modular hybrid GraphRAG system, combining conversational interaction,
                intent-based orchestration, semantic retrieval, knowledge-graph reasoning, and empathy-aware
                generation within one coordinated architecture.
              </p>
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                The architecture separates semantic evidence retrieval from structured pathway reasoning, then fuses
                both with user intent before response generation. This allows the system to answer not only “what
                information is relevant?” but also “what should the user do next?”
              </p>
            </div>
            <div className="mb-8 overflow-hidden rounded-[0.625rem] bg-white/70">
              <img
                src="/system-architecture-overview.webp"
                alt="Bauhinia-Mind system architecture overview"
                className="block h-auto w-full"
              />
            </div>
            <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
              What is the path of a single request?
            </p>
            <div className="mb-6 space-y-4">
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                The system does not activate every module for every query. Instead, requests are dynamically routed
                according to user intent and risk level.
              </p>
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                A typical medical query first passes through intent detection and safety screening, then retrieves
                both structured pathway evidence and relevant local documents. These contexts are fused before
                empathy-aware generation and post-processing.
              </p>
              <div>
                <p
                  className="mb-1.5 text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 600 }}
                >
                  For example:
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Medical Query → Graph Retrieval + HA Vector Retrieval → Context Fusion → Empathy Policy → Action
                  Card
                </p>
              </div>
            </div>
            <div className="mb-8 overflow-hidden rounded-[0.625rem] bg-white/70">
              <img
                src="/system-architecture-detail.webp"
                alt="Bauhinia-Mind system architecture detail"
                className="block h-auto w-full"
              />
            </div>
            <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
              Key Supporting Mechanisms
            </p>
            <div className="mb-6 space-y-4">
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                Three supporting mechanisms extend the core architecture beyond retrieval and generation.
              </p>
              <div>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Emotion & Empathy Processing
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Emotional cues, user intent, and retrieved context are translated into a structured Acknowledge
                  → Gentle Follow-up → Micro-action policy, turning empathy into actionable support rather than
                  generic reassurance.
                </p>
              </div>
              <div>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Memory & Continuity
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Relevant cross-session context is retained and recalled to support personalized follow-up,
                  allowing the system to build continuity rather than treating every interaction as a new
                  conversation.
                </p>
              </div>
              <div>
                <p
                  className="mb-1.5 text-[14px] uppercase tracking-widest text-black"
                  style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600 }}
                >
                  Safety & Escalation
                </p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  Non-diagnostic boundaries, high-risk escalation, PII redaction, and audit logging keep the
                  system appropriate for healthcare-adjacent use.
                </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-[0.625rem] bg-white/70">
              <img
                src="/system-architecture-flow.webp"
                alt="Bauhinia-Mind system architecture flow"
                className="block h-auto w-full"
              />
            </div>
          </CaseSection>

          <CaseSection title="Validation">
            <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
              Accuracy test
            </p>
            <div className="mb-6 space-y-4">
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                A formal accuracy test used 30 realistic queries covering common symptoms, triage, campus health
                services, medication guidance, and emotional support.
              </p>
              <p
                className="text-[15px] leading-[1.75] text-foreground"
                style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
              >
                Hybrid GraphRAG + Neo4j reached 86.7% pathway correctness. Vector-only RAG reached 80.0%. The
                hybrid result was 6.7 points higher. The report attributes that gap to structured reasoning in
                Neo4j together with semantic retrieval in Supabase pgvector.
              </p>
            </div>
            <div className="mb-10 rounded-[1rem] bg-white/55 p-8">
              <p className="mb-6 text-xs uppercase tracking-[0.22em] text-[var(--bm-slate)]">
                Pathway correctness on 30 queries
              </p>
              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-sm text-foreground">Hybrid GraphRAG + Neo4j</span>
                    <span className="text-xl italic text-[var(--bm-red)]">86.7%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/70">
                    <div className="h-full rounded-full bg-[var(--bm-red)]" style={{ width: '86.7%' }} />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-sm text-[var(--bm-slate)]">Vector-only RAG</span>
                    <span className="text-xl italic text-[var(--bm-slate)]">80.0%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/70">
                    <div className="h-full rounded-full bg-[var(--bm-slate)]/70" style={{ width: '80%' }} />
                  </div>
                </div>
              </div>
            </div>
            <p className="mb-4 border-l-4 border-[var(--bm-orange)] pl-4 text-lg italic text-[var(--bm-wine)]">
              User Cases
            </p>
            <div className="mb-6 grid items-start gap-6 lg:grid-cols-[1.45fr_0.75fr]">
              <figure>
                <div className="aspect-[16/9] overflow-hidden rounded-[0.625rem] bg-black/5">
                  <video
                    className="h-full w-full"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster="/videos/bauhinia-wang-xiaoyu-cover.jpg"
                  >
                    <source src="/videos/bauhinia-wang-xiaoyu.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                <figcaption className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--bm-slate)]">
                  Wang Xiaoyu's view, on her phone at the desk
                </figcaption>
              </figure>
              <div className="rounded-[1rem] bg-white/60 p-6">
                <p className="mb-3 text-xs uppercase tracking-[0.16em] text-[var(--bm-slate)]">Wang Xiaoyu · 19</p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  A first-year student who had just arrived in Hong Kong woke at night with severe stomach pain.
                  The system returned a triage pathway and an action card. The next day she bought 胃仙 U and did
                  not go to A&E overnight.
                </p>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-[1rem] bg-white/60 p-6">
                <p className="mb-3 text-xs uppercase tracking-[0.16em] text-[var(--bm-slate)]">Liu Yiran · 23</p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  A first-year postgraduate was dealing with homesickness and academic pressure. On her second
                  login, the system greeted her from memory.
                </p>
              </div>
              <div className="rounded-[1rem] bg-white/60 p-6">
                <p className="mb-3 text-xs uppercase tracking-[0.16em] text-[var(--bm-slate)]">Zhao Mingze · 21</p>
                <p
                  className="text-[15px] leading-[1.75] text-foreground"
                  style={{ fontFamily: "'Avenir', 'Nunito', sans-serif", fontWeight: 300 }}
                >
                  A second-year undergraduate came back with recurring allergic rhinitis. The system remembered a
                  consultation from two weeks earlier.
                </p>
              </div>
            </div>
          </CaseSection>

          <CaseSection title="Impact & Outcomes">
            <div className="mb-12 rounded-[0.75rem] bg-white/60 p-6 md:p-8">
              <p className="mb-2 text-xs uppercase tracking-[0.22em] text-[var(--bm-slate)]">
                Capstone grade
              </p>
              <p className="text-[var(--bm-red)]" style={{ fontSize: '3rem', lineHeight: '1.05' }}>
                A+
              </p>
              <p className="mt-1 text-sm text-[var(--bm-slate)]">MScGAH · PolyU</p>
              <div className="mt-6 grid items-stretch gap-6 border-t border-[rgba(122,16,35,0.14)] pt-6 md:grid-cols-2 md:gap-8">
                <figure className="flex h-full flex-col">
                  <blockquote className="text-[13px] leading-[1.65] text-[var(--bm-wine)]">
                    “This is an impressive and impactful piece of work that demonstrates a thoughtful balance
                    between advanced AI technologies and deep humanistic understanding.”
                  </blockquote>
                  <figcaption className="mt-auto pt-3 text-[10px] uppercase tracking-[0.18em] text-[var(--bm-slate)]">
                    First marker
                  </figcaption>
                </figure>
                <figure className="flex h-full flex-col border-t border-[rgba(122,16,35,0.14)] pt-5 md:border-t-0 md:border-l md:pl-8 md:pt-0">
                  <blockquote className="text-[13px] leading-[1.65] text-[var(--bm-wine)]">
                    “The design does not treat AI as a generic chatbot, but builds a structured, safety-aware
                    companion grounded in local Hong Kong healthcare resources and realistic student needs.”
                  </blockquote>
                  <figcaption className="mt-auto pt-3 text-[10px] uppercase tracking-[0.18em] text-[var(--bm-slate)]">
                    Second marker
                  </figcaption>
                </figure>
              </div>
            </div>

          </CaseSection>

          <CaseSection title="Reflections & Future Work">
            <div className="w-full max-w-none space-y-4 leading-relaxed text-[var(--bm-slate)]">
              <p>
                Bauhinia-Mind asked whether conversational AI can act as a cultural host for Mainland Chinese students
                seeking care in Hong Kong. The system only sat on the student's side.
              </p>
              <p>
                The plan that extends from this is called CuraBridge. The cultural-host role stays, and the research
                subjects expand to Mainland-background patients and the clinicians who see them. The platform would
                offer culturally sensitive navigation and emotional company, remember a person across visits, and take
                feedback from both sides back into retrieval and reply. From that loop I want three things: an
                explainable model of cross-cultural care, a Living Prototype that keeps revising itself, and a dataset
                drawn from both sides.
              </p>
            </div>
          </CaseSection>
        </div>

        <div className="border-t border-[rgba(122,16,35,0.18)] pt-12">
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-sm text-[var(--bm-burgundy)] transition-opacity hover:opacity-70"
          >
            <ArrowLeft size={16} />
            Back to All Projects
          </Link>
        </div>
      </motion.div>
      </article>
    </LocalizedContent>
  );
}

function ImageZoomProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!active) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  return (
    <>
      <div
        className="[&_img]:cursor-zoom-in"
        onClick={(event) => {
          const target = event.target;
          if (!(target instanceof HTMLImageElement)) return;
          if (target.dataset.noZoomMobile === 'true' && window.matchMedia('(hover: none)').matches) return;
          event.preventDefault();
          setActive({
            src: target.currentSrc || target.src,
            alt: target.alt || 'Enlarged image',
          });
        }}
      >
        {children}
      </div>
      {active
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 md:p-10"
              role="dialog"
              aria-modal="true"
              aria-label={active.alt}
              onClick={() => setActive(null)}
            >
              <button
                type="button"
                className="absolute right-4 top-4 rounded-full p-2 text-white/85 transition-opacity hover:text-white"
                aria-label="Close"
                onClick={() => setActive(null)}
              >
                <X size={22} />
              </button>
              <img
                src={active.src}
                alt={active.alt}
                className="max-h-full max-w-full object-contain shadow-[0_24px_80px_rgba(0,0,0,0.35)]"
                onClick={(event) => event.stopPropagation()}
              />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

function PrototypeJourneyInteractive() {
  // All offsets are percentages so cards stay locked to the base image on every viewport.
  const slots = [
    { id: '01', src: '/prototype-slot-1.webp', top: '10.821%', left: '50.212%', rotate: -2 },
    { id: '02', src: '/prototype-slot-2.webp', top: '25.362%', left: '72.8%', rotate: -2 },
    { id: '03', src: '/prototype-slot-3.webp', top: '43.31%', left: '15.837%' },
    { id: '04', src: '/prototype-slot-4.webp', top: '43.194%', left: '44.023%', rotate: -1 },
    { id: '05', src: '/prototype-slot-5.webp', top: '43.252%', left: '70.26%', rotate: -1 },
    { id: '06', src: '/prototype-slot-6.webp', top: '64.221%', left: '19.586%' },
    { id: '07', src: '/prototype-slot-7.webp', top: '65.379%', left: '51.055%' },
    { id: '08', src: '/prototype-slot-8.webp', top: '84.562%', left: '26.31%' },
    { id: '09', src: '/prototype-slot-9.webp', top: '85.431%', left: '59.394%' },
  ] as const;

  const journeySrc = useLocalizedImage('/prototype-journey.webp');
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isTouch, setIsTouch] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(hover: none)');
    const updateInputMode = () => setIsTouch(media.matches);
    updateInputMode();
    media.addEventListener('change', updateInputMode);
    return () => media.removeEventListener('change', updateInputMode);
  }, []);

  useEffect(() => {
    if (!isTouch) {
      setActiveIndex(null);
      return;
    }

    const updateActiveCard = () => {
      const viewportCenter = window.innerHeight / 2;
      let nearestIndex: number | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;

      slotRefs.current.forEach((node, index) => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      setActiveIndex(nearestIndex);
    };

    updateActiveCard();
    window.addEventListener('scroll', updateActiveCard, { passive: true });
    window.addEventListener('resize', updateActiveCard);
    return () => {
      window.removeEventListener('scroll', updateActiveCard);
      window.removeEventListener('resize', updateActiveCard);
    };
  }, [isTouch]);

  return (
    <div className="relative overflow-hidden rounded-[0.625rem] bg-white/70">
      <img
        src={journeySrc}
        alt="Prototype journey"
        className="block h-auto w-full"
        data-no-zoom-mobile="true"
      />
      <div className="pointer-events-none absolute inset-0">
        {slots.map((slot, index) => {
          const isActive = isTouch && activeIndex === index;

          return (
            <div
              key={slot.id}
              ref={(node) => {
                slotRefs.current[index] = node;
              }}
              className={`pointer-events-auto absolute transition-transform duration-300 ease-out ${
                isActive ? 'z-20 scale-[1.1]' : 'scale-100'
              } ${isTouch ? '' : 'hover:z-20 hover:scale-[1.4]'}`}
              style={{ top: slot.top, left: slot.left, width: '12.2%', aspectRatio: '3 / 4' }}
            >
              <div
                className={`h-full w-full overflow-hidden rounded-[0.45rem] bg-white transition-[border-color,box-shadow] duration-300 ${
                  isTouch
                    ? 'border border-white/85 shadow-[0_8px_18px_rgba(35,22,31,0.16)]'
                    : 'border border-white/85 shadow-[0_8px_18px_rgba(35,22,31,0.16)] hover:shadow-[0_14px_28px_rgba(35,22,31,0.24)]'
                } ${isActive ? 'shadow-[0_12px_24px_rgba(35,22,31,0.24)]' : ''}`}
                style={{ transform: `rotate(${slot.rotate ?? 0}deg)` }}
              >
                <img
                  src={slot.src}
                  alt={`Prototype journey card ${slot.id}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CaseSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some', margin: '0px 0px 28% 0px' }}
      variants={fadeUp}
      className="mb-16"
    >
      <h2 className="mb-6 text-[var(--bm-wine)]" style={{ fontSize: '1.5rem' }}>
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

function FigPlaceholder({
  id,
  label,
  ratio,
  caption,
  imageSrc,
  className = '',
  fit = 'cover',
}: {
  id: string;
  label: string;
  ratio: string;
  caption?: string;
  imageSrc?: string;
  className?: string;
  fit?: 'cover' | 'contain';
}) {
  const showImage = Boolean(imageSrc);

  return (
    <figure className={className}>
      <div
        className={
          showImage
            ? 'relative overflow-hidden rounded-[1rem] bg-white/70'
            : 'relative overflow-hidden rounded-[1rem] border border-dashed border-[rgba(122,16,35,0.18)] bg-white/45'
        }
        style={fit === 'contain' && showImage ? undefined : { aspectRatio: ratio.replace(':', ' / ') }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={label}
            className={fit === 'contain' ? 'block h-auto w-full' : 'h-full w-full object-cover'}
          />
        ) : (
          <div className="absolute bottom-0 right-0 flex h-full w-full items-center justify-center px-6 text-center">
            <p className="text-3xl italic text-[rgba(201,43,46,0.34)]">
              [ {id} · {label} · {ratio} ]
            </p>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--bm-slate)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
