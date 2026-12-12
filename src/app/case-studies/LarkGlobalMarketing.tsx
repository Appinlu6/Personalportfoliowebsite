import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { LocalizedContent } from '../i18n/LocalizedContent';
import { larkGlobalTranslations } from '../i18n/caseStudyTranslations';

const story = [
  'While redesigning the Customer Stories section of Lark’s global website, I noticed that even after the marketing team had the copy and images ready, it usually took another day or two for a story to go live. My experience designing B2B SaaS products at Tencent had taught me to look at the entire workflow to see where we could save time.',
  'Every story went through layout, front-end development, design review and final approval from marketing. My brief covered the landing page banner, industry filters, card layout and individual story pages. I also built the front end myself in Framer. I broke the story template into CMS fields and set rules for character limits, line breaks and how the layout adapted to different screen sizes. After several rounds of testing and a training session, the marketing team could update and publish stories independently in 30 to 60 minutes.',
  'I also worked on the redesign of Feishu’s website in China and regularly updated its hero images. Once the new publishing workflow was in place, I turned to how designers worked with one another and with colleagues in other departments.',
  'Each Feishu feature had its own design team. For a single hero image showing several features, I had to request Figma files from each team and check that I had the latest versions. We shared a design language, but every team had its own way of organizing and updating product screens. Designers across the company faced the same problem.',
  'Drawing on my experience building a shared data platform for Tencent’s Smart Hospital project, I worked with my design lead and the head of Feishu’s design center to bring the teams together around a shared library of product screens in Chinese, English and Japanese. I set the standards for organizing and updating the files. Each team designated someone to add new components to the library every two months. Even as teams changed, new designers could quickly see what was available and who was responsible for it.',
  'Years of campaigns and events had also left us with a large collection of photos, videos and presentation decks. I built a brand asset library in Feishu aPaaS, set standards for naming, categorizing and uploading files, and gave design, product, marketing and sales teams one place to search for materials they could reuse.',
];

const metadata = [
  { label: 'Type', value: 'Global marketing website and design operations' },
  { label: 'Duration', value: '2022-2023' },
  { label: 'Role', value: 'Creative Designer, Global Marketing' },
  { label: 'Responsibilities', value: 'Web design, visual design, and frontend build' },
  { label: 'Partners', value: 'PMM, Sales, Product, UX, and Creative Design' },
  { label: 'Scope', value: 'Customer Stories, product pages, component library, and brand assets' },
  { label: 'Tools', value: 'Framer, CMS, Lark aPaaS, and low-code workflows' },
];

// Crops refer to the original design boards: [left, top, width] in artboard units.
const framerPages = [
  {
    title: 'Customer Stories homepage',
    src: '/lark/story-index.webp',
    width: 1920,
    details: [
      {
        label: 'Banner timing',
        crop: [300, 305, 1320],
      },
      {
        label: 'Industry filter',
        crop: [294, 961, 1332],
      },
      {
        label: 'Card layout',
        crop: [320, 1162, 1280],
        clip: 'inset(0 0 56.6%)',
      },
    ],
  },
  {
    title: 'Story detail page',
    src: '/lark/story-detail.webp',
    width: 1984,
    details: [
      {
        label: 'Images and fields',
        crop: [308, 78, 1368],
        clip: 'inset(0 0 86.8%)',
      },
      {
        label: 'Quote limits',
        crop: [341, 642, 906],
      },
      {
        label: 'Floating panel',
        crop: [1048, 665, 864],
        clip: 'inset(0 0 0 63%)',
      },
    ],
  },
] as const;

const framerDetails = framerPages.flatMap(page => page.details.map(detail => ({ page, detail })));

function FramerPreview() {
  const [selected, setSelected] = useState(0);
  const { isCN } = useLanguage();
  const t = (text: string) => isCN ? larkGlobalTranslations[text] ?? text : text;
  const { page, detail } = framerDetails[selected];
  const [left, top, width] = detail.crop;
  const count = framerDetails.length;
  const move = (step: number) => setSelected(index => (index + step + count) % count);

  return (
    <div role="group" aria-label={isCN ? '前端实现细节' : 'Implementation details'} className="mx-auto w-full min-w-0 max-w-[30rem] md:mr-0">
      <StoryDesign
        src={page.src}
        label={t(page.title)}
        alt={`${t(page.title)} · ${t(detail.label)}`}
        cropStyle={{
          width: `${100 * page.width / width}%`,
          left: `${-100 * left / width}%`,
          top: `${-200 * top / width}%`,
          clipPath: 'clip' in detail ? detail.clip : undefined,
        }}
      />
      <div className="mt-3 flex items-center justify-between gap-2">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-xs leading-5 text-[var(--lark-muted)]">{t(page.title)}</p>
          <p className="text-base font-medium leading-6">{t(detail.label)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="mr-2 text-sm tabular-nums text-[var(--lark-muted)]">{selected + 1} / {count}</span>
          {[-1, 1].map(step => (
            <button
              key={step}
              type="button"
              aria-label={step < 0 ? (isCN ? '上一处细节' : 'Previous detail') : (isCN ? '下一处细节' : 'Next detail')}
              onClick={() => move(step)}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--lark-line)] text-[var(--lark-text)] transition-colors hover:border-[var(--lark-accent)] hover:text-[var(--lark-accent)] focus-visible:outline-2 focus-visible:outline-[var(--lark-accent)]"
            >
              {step < 0 ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const libraryCoverage = [
  {
    value: '23',
    label: 'Feishu product functions documented by 2023 Q1',
  },
  {
    value: '3',
    label: 'Languages supported across Chinese, English, and Japanese',
  },
  {
    value: '289',
    label: 'Abstract interface assets in the domestic component set',
  },
  {
    value: '102',
    label: 'Abstract interface assets in the Lark Global set',
  },
];

const assetLibraryMetrics = [
  { value: '400+', label: 'People covered at launch' },
  { value: '300', label: 'Accumulated users after eight workdays' },
  { value: '1,555', label: 'Page views on launch day' },
  { value: '4,500+', label: 'Weekly page views' },
];

function MetricCards({ items }: { items: typeof libraryCoverage }) {
  const { isCN } = useLanguage();

  return (
    <Reveal className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:mt-10 lg:grid-cols-4">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="min-w-0 rounded-2xl border border-[var(--lark-line)] bg-white p-4 sm:p-6"
        >
          <p className="text-[clamp(1.875rem,4vw,3.6rem)] font-medium tracking-[-0.055em] text-[var(--lark-accent)]">{value}</p>
          <p className="mt-3 text-pretty text-sm leading-6 text-[var(--lark-muted)]">{isCN ? larkGlobalTranslations[label] ?? label : label}</p>
        </div>
      ))}
    </Reveal>
  );
}

const contributions = [
  {
    title: 'Marketing experience',
    items: ['Designed Customer Stories and product pages', 'Translated product benefits into web narratives'],
  },
  {
    title: 'Frontend and tooling',
    items: ['Built reusable pages in Framer', 'Created CMS modules and content rules', 'Tested low-code workflows when engineering capacity was limited'],
  },
  {
    title: 'Design operations',
    items: ['Led the interface component library', 'Built the brand asset platform with Lark aPaaS', 'Created SOPs and trained PMM and design teams'],
  },
];

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ children, intro, compact = false }: { children: ReactNode; intro?: string; compact?: boolean }) {
  return (
    <div className={compact ? 'min-w-0' : 'w-full pb-10 md:pb-12'}>
      <h2 className="text-balance text-[clamp(2.1rem,4.4vw,4.7rem)] font-medium leading-[1.1] tracking-[-0.045em] text-[var(--lark-text)] [&:lang(zh)]:leading-[1.22] max-sm:[&:lang(zh)]:text-[clamp(1.5rem,7.8vw,2.1rem)]">
        {children}
      </h2>
      {intro && <p className="mt-6 w-full text-pretty text-base leading-7 text-[var(--lark-muted)]">{intro}</p>}
    </div>
  );
}

function Media({
  src,
  alt,
  className = '',
  fit = 'cover',
}: {
  src: string;
  alt: string;
  className?: string;
  fit?: 'contain' | 'cover';
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-[var(--lark-line)] bg-[var(--lark-surface)] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`block h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover object-top'}`}
      />
    </div>
  );
}

type FieldBox = readonly [x: number, y: number, width: number, height: number];

// The boxes use the same artboard coordinates as the Framer detail views.
const indexFields = {
  width: 1920,
  height: 3981,
  boxes: [
    // Each of the 14 customer logos has its own image field.
    ...[319, 409].flatMap((y) =>
      [345, 525, 705, 885, 1065, 1245, 1425].map((x): FieldBox => [x, y, 140, 66]),
    ),
    [366, 520, 562, 352], [963, 549, 176, 40], [958, 607, 531, 124],
    // Each card: image, industry label, story title and logo.
    ...[1207, 1742, 2617].flatMap((y) =>
      [359, 771, 1183].flatMap((x): FieldBox[] => [
        [x, y, 376, 236], [x + 21, y + 257, 80, 39],
        [x + 18, y + 303, 340, 86], [x + 18, y + 425, 96, 39],
      ]),
    ),
  ] satisfies FieldBox[],
};

const detailFields = {
  width: 1984,
  height: 5095,
  boxes: [
    // Hero: industry, headline, summary, cover and three value/caption pairs.
    [367, 201, 85, 40], [364, 253, 596, 44], [363, 311, 646, 117], [1043, 142, 638, 428],
    [364, 460, 115, 43], [364, 510, 166, 57],
    [600, 460, 82, 43], [600, 510, 167, 57],
    [837, 460, 101, 43], [837, 510, 172, 57],
    // Speaker and company profile.
    [396, 750, 58, 58], [462, 750, 170, 27], [462, 782, 405, 25],
    [476, 874, 688, 102], [391, 1043, 114, 49], [390, 1149, 806, 91],
    [408, 1291, 139, 35], [623, 1291, 124, 35], [825, 1291, 115, 35], [1016, 1291, 149, 53],
    // Chapter headings, body copy and supporting illustrations.
    [364, 1420, 176, 45], [364, 1480, 855, 206],
    [364, 1691, 176, 44], [364, 1750, 855, 208],
    [364, 1971, 176, 44], [364, 2031, 855, 205],
    [369, 2286, 856, 365], [369, 2661, 856, 419],
  ] satisfies FieldBox[],
};

type FieldLayout = { width: number; height: number; boxes: FieldBox[] };

function FieldMap({ src, alt, layout }: { src: string; alt: string; layout: FieldLayout }) {
  const { width, height, boxes } = layout;
  return (
    <span className="relative block w-full" style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" className="block h-full w-full" />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="#ff941a"
        fillOpacity={0.15}
        stroke="#f68a17"
        strokeWidth={1.25}
      >
        {boxes.map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={6} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </span>
  );
}

function StoryDesign({
  src,
  alt,
  label,
  wireframe = false,
  narrow = false,
  previewRatio,
  cropStyle,
  fields,
}: {
  src: string;
  alt: string;
  label: string;
  wireframe?: boolean;
  narrow?: boolean;
  previewRatio?: string;
  cropStyle?: CSSProperties;
  fields?: FieldLayout;
}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const { isCN } = useLanguage();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={isCN ? `查看完整设计稿：${alt}` : `View full design: ${alt}`}
        className="group flex w-full min-w-0 cursor-zoom-in flex-col gap-2 text-left"
        onClick={(event) => {
          event.stopPropagation();
          viewer.current?.showModal();
          viewer.current?.scrollTo(0, 0);
        }}
      >
        {!cropStyle && (
          <span className="flex h-8 w-full items-center justify-between gap-1 text-xs font-medium text-[var(--lark-muted)] sm:h-6 sm:text-sm">
            {label}
            <Maximize2 aria-hidden="true" size={15} className="shrink-0 text-[var(--lark-accent)]" />
          </span>
        )}
        <span style={previewRatio ? { aspectRatio: previewRatio } : undefined} className={`relative w-full grow overflow-hidden rounded-xl border border-[var(--lark-line)] bg-white transition-colors group-hover:border-[var(--lark-accent)] ${wireframe ? 'aspect-[7/10]' : cropStyle ? 'aspect-[2/1]' : ''}`}>
          {fields ? (
            <FieldMap src={src} alt={alt} layout={fields} />
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              style={cropStyle}
              className={cropStyle ? 'absolute h-auto max-w-none' : `absolute inset-0 h-full w-full ${wireframe ? 'object-contain' : 'object-cover object-top'}`}
            />
          )}
          {cropStyle && <Maximize2 aria-hidden="true" size={16} className="absolute bottom-3 right-3 rounded-sm bg-white/90 p-0.5 text-[var(--lark-accent)]" />}
        </span>
      </button>
      <dialog
        ref={viewer}
        aria-label={alt}
        className={`m-auto max-h-[92dvh] w-[94vw] overscroll-contain rounded-xl bg-white text-[var(--lark-text)] backdrop:bg-black/75 ${narrow ? 'max-w-[410px]' : wireframe ? 'max-w-[560px]' : 'max-w-[1440px]'}`}
        onClick={(event) => {
          event.stopPropagation();
          if (event.target === event.currentTarget) viewer.current?.close();
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--lark-line)] bg-white py-1 pl-4 pr-1 text-sm">
          {label}
          <button
            type="button"
            aria-label={isCN ? '关闭' : 'Close'}
            onClick={() => viewer.current?.close()}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-[var(--lark-bg)]"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {fields ? (
          <FieldMap src={src} alt={alt} layout={fields} />
        ) : (
          <img src={src} alt={alt} loading="lazy" className="block w-full cursor-auto!" />
        )}
      </dialog>
    </>
  );
}

const projectRoles = [
  {
    name: 'Team lead',
    src: '/lark/feishu-manager.webp',
    caption: 'I pulled one overdue task out of the list and connected it to the team’s discussion of the delay.',
  },
  {
    name: 'Engineer',
    src: '/lark/feishu-engineer.webp',
    caption: 'I kept the GitLab integration and the matching workflow step to show how a code commit moves a task forward.',
  },
  {
    name: 'Project manager',
    src: '/lark/feishu-pmo.webp',
    caption: 'I paired the priority breakdown with two workflows so project managers could compare how product and technical requests move through the team.',
  },
  {
    name: 'Sales',
    src: '/lark/feishu-business.webp',
    caption: 'I linked a customer’s preference for a trial to the handoff step so the next person could see what the customer had requested.',
  },
  {
    name: 'Operations',
    src: '/lark/feishu-operations.webp',
    caption: 'I traced a bug report from a support conversation to its place in the team’s daily issue list.',
  },
];

function ProjectRoleGallery() {
  const { isCN } = useLanguage();
  const t = (text: string) => isCN ? larkGlobalTranslations[text] ?? text : text;
  const rail = useRef<HTMLUListElement>(null);

  function move(direction: number) {
    const list = rail.current;
    if (!list) return;
    const step = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    const next = Math.round(list.scrollLeft / step) + direction;
    const end = list.scrollWidth - list.clientWidth;
    const left = next < 0 ? end : next * step > end + 1 ? 0 : next * step;
    list.scrollTo({ left });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-balance text-2xl font-medium tracking-[-0.03em]">
          {isCN ? '五类角色的动效设计帧' : 'Animation frames for five roles'}
        </h3>
        <div className="flex shrink-0 gap-2">
          {[-1, 1].map(step => (
            <button type="button" key={step} onClick={() => move(step)}
              aria-label={step < 0 ? (isCN ? '上一个角色' : 'Previous role') : (isCN ? '下一个角色' : 'Next role')}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--lark-line)] hover:border-[var(--lark-accent)] hover:text-[var(--lark-accent)]">
              {step < 0 ? <ChevronLeft size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-pretty text-base leading-7 text-[var(--lark-muted)]">
        {isCN ? '我按每个角色的工作任务重新绘制了产品界面，只保留和这个场景有关的信息。' : 'I redrew the product screens for each animation, keeping only the information that mattered to that role’s task.'}
      </p>
      <ul ref={rail} className="mt-7 flex snap-x snap-mandatory gap-6 overflow-x-auto motion-safe:scroll-smooth [scrollbar-width:none]">
        {projectRoles.map(role => (
          <li key={role.src} className="w-full shrink-0 snap-start sm:w-[calc(50%-0.75rem)]">
            <StoryDesign src={role.src} label={t(role.name)} alt={t(role.caption)} previewRatio="670 / 520" />
            <p className="mt-3 text-pretty text-[0.9375rem] leading-6 text-[var(--lark-muted)]">{t(role.caption)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeishuPageComparison() {
  const { isCN } = useLanguage();
  const [layout, setLayout] = useState(false);
  const version = layout ? '-layout' : '';
  const labels = isCN ? ['设计成稿', '页面框架'] : ['Final design', 'Page layout'];
  const current = labels[Number(layout)];

  return (
    <div className="min-w-0 lg:col-span-8">
      <div className="mb-4 flex gap-6 border-b border-[var(--lark-line)]" role="group" aria-label={isCN ? '对照页面框架与成稿' : 'Compare the layout and final design'}>
        {labels.map((label, i) => (
          <button key={label} type="button" aria-pressed={label === current} onClick={() => setLayout(i === 1)}
            className="-mb-px min-h-11 cursor-pointer border-b-2 border-transparent text-sm font-medium text-[var(--lark-muted)] hover:text-[var(--lark-accent)] aria-pressed:border-[var(--lark-accent)] aria-pressed:text-[var(--lark-accent)]">
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[4fr_minmax(4rem,1fr)] gap-2 sm:gap-4">
        <StoryDesign
          src={`/lark/feishu-desktop${version}.webp`}
          alt={isCN ? `飞书项目官网桌面端 · ${current}` : `Feishu Project desktop · ${current}`}
          label={isCN ? '桌面端' : 'Desktop'}
          previewRatio="1920 / 1490"
        />
        <StoryDesign
          src={`/lark/feishu-mobile${version}.webp`}
          alt={isCN ? `飞书项目官网移动端 · ${current}` : `Feishu Project mobile · ${current}`}
          label={isCN ? '移动端' : 'Mobile'}
          narrow
        />
      </div>
    </div>
  );
}

export function LarkGlobalMarketing() {
  // This case study can mount after the route's initial hash scroll.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id === 'feishu-project' || id === 'gtm-library' || id === 'lark-outcomes') {
      const frame = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  return (
    <LocalizedContent translations={larkGlobalTranslations}>
      <article
      className="relative min-h-[100dvh] overflow-hidden bg-[var(--lark-bg)] text-[var(--lark-text)]"
      style={
        {
          '--lark-bg': '#f3f6ff',
          '--lark-surface': '#fbfcff',
          '--lark-text': '#172b4d',
          '--lark-muted': '#5d6d89',
          '--lark-accent': '#315be8',
          '--lark-accent-soft': '#dbe4ff',
          '--lark-line': '#cad6f5',
          '--project-accent': '#315be8',
          '--project-muted': '#5d6d89',
          '--project-nav-surface': 'rgba(247, 249, 255, 0.92)',
        } as CSSProperties
      }
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_78%_8%,rgba(49,91,232,0.16),transparent_28rem)]" />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-24 pt-10 sm:px-8 md:pb-32 md:pt-14 lg:px-12 [&>section]:mt-20 md:[&>section]:mt-32">
        <Link
          to="/work"
          className="mb-10 inline-flex items-center gap-2 rounded-full border border-[var(--lark-line)] bg-white/65 px-4 py-2 text-sm text-[var(--lark-muted)] transition-colors hover:border-[var(--lark-accent)] hover:text-[var(--lark-text)] active:translate-y-px"
        >
          <ArrowLeft size={16} strokeWidth={1.7} />
          All projects
        </Link>

        <header>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.66, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="mb-4 text-sm font-medium tracking-[0.08em] text-[var(--lark-accent)]">Lark and Feishu</p>
            <h1 className="max-w-[66rem] text-[clamp(3.3rem,6.4vw,6.1rem)] font-semibold leading-[0.92] tracking-[-0.058em] text-[var(--lark-text)]">
              Marketing Design and DesignOps
            </h1>
            <div className="mx-auto mt-4 w-full space-y-2.5 text-pretty text-[0.9375rem] font-normal tracking-[-0.01em] text-[#465977] sm:text-base lg:mt-5 [&_p]:!leading-[1.58]">
              {story.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="mt-12 grid gap-6 md:mt-14 md:grid-cols-12 md:items-stretch"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex flex-col md:col-span-8">
              <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[var(--lark-line)] bg-[var(--lark-surface)] shadow-[0_28px_70px_rgba(49,91,232,0.13)]">
                <img
                  src="/lark/customer-stories-live.webp"
                  alt="The live Customer Stories page on larksuite.com"
                  decoding="async"
                  className="block h-full w-full object-cover object-top"
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--lark-muted)]">
                The Customer Stories site is still live.{' '}
                <a
                  href="https://www.larksuite.com/en_us/customers"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--lark-accent)] underline-offset-4 hover:underline"
                >
                  Visit larksuite.com
                  <ArrowUpRight size={14} strokeWidth={1.8} />
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--lark-line)] bg-[var(--lark-surface)] p-6 md:col-span-4 md:p-7">
              <dl className="grid grid-cols-2 gap-x-5 gap-y-6">
                {metadata.map((item, index) => (
                  <div key={item.label} className={index > 1 ? 'col-span-2' : ''}>
                    <dt className="mb-1.5 text-sm font-medium text-[var(--lark-accent)]">{item.label}</dt>
                    <dd className="text-sm leading-6 text-[var(--lark-muted)]">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </header>

        <section>
          <Reveal>
            <SectionHeading intro="The work connected brand quality with the practical needs of PMM, Sales, Product, and Creative Design.">
              Designing for the marketing loop
            </SectionHeading>
          </Reveal>

          <Reveal className="grid gap-x-6 gap-y-8 md:grid-cols-12 md:items-stretch">
            <div className="rounded-2xl bg-[var(--lark-accent)] p-7 text-[#f8faff] md:col-span-7 md:p-9">
              <p className="max-w-[38rem] text-[clamp(1.8rem,3.5vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.045em]">
                A marketing page was useful only when teams could publish, test, and update it at business speed.
              </p>
              <p className="mt-10 max-w-[36rem] text-sm leading-6 text-[#dfe7ff]">
                The design scope expanded from page craft to content systems, tools, shared assets, and team operating models.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:col-span-5 md:grid-cols-1">
              <div className="rounded-2xl border border-[var(--lark-line)] bg-[var(--lark-surface)] p-7">
                <p className="text-xl font-medium tracking-[-0.025em]">Customer-facing work</p>
                <p className="mt-3 text-sm leading-6 text-[var(--lark-muted)]">Customer Stories, product websites, campaign visuals, and motion.</p>
              </div>
              <div className="rounded-2xl bg-[var(--lark-accent-soft)] p-7">
                <p className="text-xl font-medium tracking-[-0.025em]">Internal systems</p>
                <p className="mt-3 text-sm leading-6 text-[var(--lark-muted)]">CMS templates, interface components, asset retrieval, SOPs, training, and ongoing operations.</p>
              </div>
            </div>
          </Reveal>
        </section>

        <section id="story-design">
          <Reveal>
            <SectionHeading intro="The sales team sketched out what each page needed to cover. I used those sketches to decide what readers should see first and where to offer a way to contact sales.">
              Redesigning Customer Stories
            </SectionHeading>
          </Reveal>

          <Reveal className="grid items-center gap-8 lg:grid-cols-12 lg:gap-9">
            <div className="grid grid-cols-[1fr_2fr] items-stretch gap-3 sm:gap-5 lg:col-span-8">
              <StoryDesign
                src="/lark/story-index-brief.webp"
                label="Sales brief"
                alt="Sales wireframe for the Customer Stories landing page"
                wireframe
              />
              <StoryDesign
                src="/lark/story-index.webp"
                label="Page design · Sample content"
                alt="Customer Stories landing page with a featured story and industry filters"
              />
            </div>

            <div className="space-y-8 text-pretty lg:col-span-4">
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">Finding a relevant story</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  The brief listed four filters. In the design, I placed the industries directly above the story cards. Readers looking for a company like theirs can scan the options without opening a menu.
                </p>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  For visitors who are just browsing, the customer logos and a featured story offer a starting point. Each card repeats its industry label, even when all stories are visible.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="grid items-center gap-8 lg:grid-cols-12 lg:gap-9 mt-12 border-t border-[var(--lark-line)] pt-12 md:mt-14 md:pt-14">
            <div className="grid grid-cols-[1fr_2fr] items-stretch gap-3 sm:gap-5 lg:col-span-8">
              <StoryDesign
                src="/lark/story-sales-brief.webp"
                label="Sales brief"
                alt="Sales wireframe for an individual customer story"
                wireframe
              />
              <StoryDesign
                src="/lark/story-detail.webp"
                label="Page design · Sample content"
                alt="Customer story design with three key results, a company profile and a floating contact card"
              />
            </div>

            <div className="space-y-8 text-pretty lg:col-span-4">
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">Visual hierarchy on the story page</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  I gave the headline and three key figures the most visual weight. I set the numbers in bold blue type, close to the headline size, with a smaller caption explaining each result.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">A business card for the customer</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  I chose one memorable line from the customer’s comments on Lark and set it in large type beneath the speaker’s photo, name and role. The card lists company size, industry, country and use case in a single row.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">A persistent contact button</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  I made “Contact Sales” the primary button in a floating panel on the right. It stays in view as readers scroll, so they can ask a question or leave their contact details at any point.
                </p>
              </div>
            </div>
          </Reveal>
        </section>

        <section id="framer-build">
          <Reveal className="grid items-center gap-7 md:grid-cols-[1.15fr_1fr] md:gap-10 lg:gap-16">
            <SectionHeading compact intro="I built both pages in Framer in two weeks, from the timed banner, industry filters and responsive cards on the homepage to the story template’s image and text fields, quote length and spacing, and floating contact panel.">
              Building the pages in Framer
            </SectionHeading>
            <FramerPreview />
          </Reveal>
        </section>

        <section id="publishing-workflow">
          <Reveal>
            <SectionHeading intro="To shorten the time between a request from PMM or Sales and publication, I set up the story fields in Framer CMS and documented the publishing workflow. I then walked the sales team through the process in an onboarding session.">
              A publishing workflow for marketing
            </SectionHeading>
          </Reveal>

          <Reveal>
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Fields sales can edit</h3>
            <p className="mt-3 flex items-start gap-2.5 text-pretty text-sm leading-6 text-[var(--lark-muted)]">
              <span aria-hidden="true" className="mt-1.5 size-3 shrink-0 rounded-[3px] border border-[#f68a17] bg-[#ff941a]/15" />
              Orange outlines mark the fields that sales can update in Framer CMS. Open either design to inspect the full page.
            </p>
          </Reveal>

          <Reveal className="mt-5 grid items-start gap-x-8 gap-y-10 md:grid-cols-[1.24fr_1fr]">
            <div className="flex min-w-0 flex-col gap-5">
              <StoryDesign
                src="/lark/story-index.webp"
                label="Homepage fields"
                alt="Full homepage template with editable customer logos, featured story and card fields highlighted in orange"
                fields={indexFields}
              />
              <dl className="space-y-3 text-pretty text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">14 customer logos</dt>{' '}
                  <dd className="inline">Each logo above the banner can be replaced individually.</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">Featured story</dt>{' '}
                  <dd className="inline">Cover image, headline and industry label.</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">Story cards</dt>{' '}
                  <dd className="inline">Cover image, industry label, story title and the customer logo at the bottom left of each card.</dd>
                </div>
              </dl>
            </div>
            <div className="flex min-w-0 flex-col gap-5">
              <StoryDesign
                src="/lark/story-detail.webp"
                label="Story detail fields"
                alt="Full story template with editable results, speaker details, company profile, text and illustrations highlighted in orange"
                fields={detailFields}
              />
              <dl className="space-y-3 text-pretty text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">Story header</dt>{' '}
                  <dd className="inline">Industry, title, introduction, cover image and three key results, each with a value and a caption.</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">Customer profile</dt>{' '}
                  <dd className="inline">Portrait, name, role and quote, plus the company logo, profile, size, industry, country and use case.</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-[var(--lark-text)]">Article</dt>{' '}
                  <dd className="inline">Section headings, body text and illustrations.</dd>
                </div>
              </dl>
            </div>
          </Reveal>

          <Reveal className="mt-8 flex flex-col gap-3 rounded-2xl bg-[var(--lark-accent)] p-6 text-[#f8faff] sm:flex-row sm:items-center sm:gap-8 md:mt-10 md:px-9">
            <p className="shrink-0 text-[clamp(2rem,4vw,4.25rem)] font-medium tracking-[-0.045em]">30–60 min</p>
            <p className="text-pretty text-base leading-7 text-[#f8faff]">With copy and images ready, marketing could fill in the template and publish a story independently in about half an hour to an hour.</p>
          </Reveal>

          <Reveal className="mt-8 md:mt-10">
            <Media
              src="/lark/publishing-en.webp"
              alt="With copy and images ready, publishing a story took 1–2 days before the redesign and 30–60 minutes with the template"
              fit="contain"
              className="aspect-[16/7]"
            />
          </Reveal>
        </section>

        <section id="feishu-project" className="scroll-mt-24">
          <Reveal>
            <SectionHeading intro="I also designed the desktop and mobile versions of the Feishu Project website. Both follow the same sequence: what the product does, how different people use it, and what customers have achieved.">
              Redesigning the Feishu Project website and product illustrations
            </SectionHeading>
          </Reveal>

          <Reveal className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <FeishuPageComparison />
            <div className="space-y-7 text-pretty lg:col-span-4">
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">Four features in one workflow</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  The hero follows a messaging feature from review through development and testing. The sections below explain how teams break down work, switch views, automate routine tasks and collaborate in Feishu.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">Five roles, five perspectives</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  Readers can switch roles to see the tasks that matter to them. On desktop, the copy sits beside the illustration. On mobile, the two stack so the diagram has the full width of the screen.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-medium tracking-[-0.025em]">Customer results and consultation</h3>
                <p className="mt-3 text-[0.9375rem] leading-6 text-[var(--lark-muted)]">
                  Each customer card pairs a quote with results. I placed the consultation button at the top and again below the cases, alongside the time it takes to switch.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-12 border-t border-[var(--lark-line)] pt-10 md:mt-14 md:pt-12">
            <ProjectRoleGallery />
          </Reveal>
        </section>

        <section id="gtm-library" className="scroll-mt-24">
          <Reveal>
            <SectionHeading intro="A single website illustration often needed screens from several teams. We already shared UI components, but I still had to ask each team for its latest screens. I worked with the design leads to bring those screens and the simplified versions we drew for marketing into one Figma library.">
              From product screens to a shared GTM library
            </SectionHeading>
          </Reveal>

          <Reveal className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-7">
              <StoryDesign
                src="/lark/gtm-directory.webp"
                label="Product and industry directory"
                alt="Product and industry directory"
                previewRatio="1.4"
              />
            </div>
            <div className="space-y-4 text-pretty text-[0.9375rem] leading-6 text-[var(--lark-muted)] md:col-span-5">
              <h3 className="text-xl font-medium tracking-[-0.025em] text-[var(--lark-text)]">Finding and maintaining the files</h3>
              <p>Sales and marketing could browse by product, language or industry, open the right file in Figma and either export an image or copy the component into a design.</p>
              <p>Each team listed a contact on its component cards to handle feedback and add new components to the library every two months.</p>
            </div>
          </Reveal>

          <Reveal className="mt-8 md:mt-10">
            <Media
              src="/lark/shared-library-en.webp"
              alt="Designers used to request screens from each team. Each team’s contact now adds new components to the shared Figma library every two months."
              fit="contain"
              className="aspect-[16/7]"
            />
          </Reveal>

          <MetricCards items={libraryCoverage} />
        </section>

        <section>
          <Reveal>
            <SectionHeading intro="Designers could reuse the screens, but sales teams also needed event photos, videos and presentation decks. I built a searchable library in Feishu aPaaS for all these materials.">
              Building the brand asset platform
            </SectionHeading>
          </Reveal>

          <Reveal className="grid gap-x-6 gap-y-8 lg:grid-cols-12 lg:items-stretch">
            <div className="rounded-2xl bg-[var(--lark-text)] p-7 text-[#f8faff] lg:col-span-5 lg:p-9">
              <p className="text-3xl font-medium tracking-[-0.04em]">Built with Lark aPaaS</p>
              <p className="mt-5 text-base leading-7 text-[#d3ddf6]">
                With limited engineering resources, the design team defined the first release around upload, download, categories, and file formats, then built the platform internally.
              </p>
              <p className="mt-9 text-sm leading-6 text-[#aebddd]">
                Version 1.0 launched in 2023 Q2 with usage guidelines, contributor training, weekly release notes, and feedback activities.
              </p>
            </div>

            <Media
              src="/lark/asset-platform.webp"
              alt="The Feishu brand asset platform: the home page and asset category pages"
              className="aspect-[1364/884] w-full self-center lg:col-span-7"
            />
          </Reveal>
        </section>

        <section id="lark-outcomes" className="scroll-mt-24">
          <Reveal>
            <SectionHeading intro="The screens I redrew for Feishu Project became reusable components in the shared library. I remember getting positive feedback from colleagues who used them.">Outcomes and contribution</SectionHeading>
          </Reveal>

          <Reveal className="grid items-center gap-5 rounded-2xl bg-[var(--lark-accent)] p-5 text-white sm:p-7 md:grid-cols-2 md:gap-10 lg:p-9">
            <div>
              <h3 className="text-2xl font-medium tracking-[-0.03em]">Publishing a customer story</h3>
              <p className="mt-3 text-pretty text-base leading-7 text-[#e4eaff]">Once the copy and images were ready, marketing could publish each story without waiting for design or engineering.</p>
            </div>
            <p className="flex flex-wrap items-center gap-x-2 text-[clamp(1.25rem,3.05vw,3rem)] font-medium tracking-[-0.035em] sm:gap-x-3 md:justify-end">
              <span>1–2 days</span>
              <span aria-hidden="true">→</span>
              <span>30–60 min</span>
            </p>
          </Reveal>

          <Reveal className="mt-12 md:mt-14">
            <h3 className="text-2xl font-medium tracking-[-0.03em]">Brand asset platform usage</h3>
          </Reveal>
          <MetricCards items={assetLibraryMetrics} />

          <Reveal className="mt-8 md:mt-10 rounded-2xl border border-[var(--lark-line)] bg-[var(--lark-surface)] p-7 md:p-9">
            <h3 className="text-2xl font-medium tracking-[-0.03em] text-[var(--lark-text)]">My responsibilities</h3>
            <div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {contributions.map((group) => (
                <div key={group.title}>
                  <p className="text-sm font-medium text-[var(--lark-accent)]">{group.title}</p>
                  <div className="mt-3 space-y-2">
                    {group.items.map((item) => (
                      <p key={item} className="text-sm leading-6 text-[var(--lark-muted)]">{item}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12 border-t border-[var(--lark-line)] pt-10 md:mt-14 md:pt-12">
            <h3 className="text-2xl font-medium tracking-[-0.03em]">If I were designing this workflow today</h3>
            <div className="mt-5 space-y-4 text-pretty text-base leading-7 text-[var(--lark-muted)]">
              <p>Looking back, I was already using workflow design to help teams work together more efficiently before generative AI became commonplace. Marketing could publish stories without waiting for a designer or developer, and designers could reuse screens without requesting files from each team.</p>
              <p>Within the design team, I’d use Figma MCP to connect an automated workflow to each team’s design files. Once a designer approved a screen, the workflow would sync the latest version to the shared library. No one would have to collect and update screens by hand every two months.</p>
              <p>For sales, HR and executive assistants, I’d add an AI agent to the brand asset platform. Colleagues could describe what they need and who it’s for. For example, if someone in sales needed to show a client how to schedule meetings across time zones, the agent could use RAG to find the two relevant slides in a past presentation and return them with the latest Feishu Calendar screen and links to the originals.</p>
              <p>If personal AI agents become commonplace at work, employees could skip the platform altogether. They could tell their own agent what they’re working on and ask it to gather the materials they have permission to use across teams.</p>
            </div>
          </Reveal>
        </section>
      </div>
      </article>
    </LocalizedContent>
  );
}
