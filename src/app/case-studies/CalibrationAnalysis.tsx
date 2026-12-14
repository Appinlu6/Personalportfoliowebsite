import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { oasisTranslations } from '../i18n/caseStudyTranslations';
import walkData from './paceWalkTrace.json';
import stopTraces from './stopTraces.json';

const body = 'space-y-4 text-sm leading-relaxed text-[var(--oh-muted)] sm:text-[15px]';
const label = 'font-medium text-[var(--oh-text)]';
// The protocol, participant's stopwatch and gyro change point are distinct.
// Offsets are relative to the stopwatch. No change point was fitted between
// two moving activities. Samples retain their recorded times within ±4 s.
const transitions = [
  { name: ['静坐 → 普通走', 'Seated → normal walk'], plan: 240, offset: -0.89 },
  { name: ['普通走 → 快走', 'Normal → brisk walk'], plan: 420, offset: null },
  { name: ['快走 → 恢复 ①', 'Brisk → recovery 1'], plan: 600, offset: 1.30 },
  { name: ['恢复 → 快走', 'Recovery → brisk'], plan: 840, offset: -0.90 },
  { name: ['快走 → 恢复 ②', 'Brisk → recovery 2'], plan: 1020, offset: 0.49 },
].map((event, i) => ({ ...event, ...walkData.edges[i] }));

function stopwatch(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + (seconds % 60).toFixed(2).padStart(5, '0');
}

function AlignmentExample() {
  const { isCN } = useLanguage();
  const [active, setActive] = useState(0);
  const event = transitions[active];
  const { offset, name, plan, logged } = event;
  const lang = isCN ? 0 : 1;
  const difference = (seconds: number) => isCN
    ? (seconds < 0 ? '提前 ' : '晚 ') + Math.abs(seconds).toFixed(2) + ' 秒'
    : Math.abs(seconds).toFixed(2) + (seconds < 0 ? ' s early' : ' s late');
  const x = (seconds: number) => (seconds + 4) * 100 / 8 + '%';
  const markers = [
    { name: isCN ? '计划' : 'Planned', time: plan, border: 'border-l border-dashed border-[var(--oh-text)]' },
    { name: isCN ? '受试者记录' : 'Stopwatch', time: logged, border: 'border-l-2 border-[var(--oh-accent)]' },
    ...(offset === null ? [] : [{ name: isCN ? '手腕信号变化' : 'Wrist motion', time: logged + offset, border: 'border-l-2 border-[var(--oh-teal)]' }]),
  ];
  return (
    <figure className="rounded-xl bg-[var(--oh-bg)] p-3 tabular-nums sm:p-5">
      <figcaption className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className={label}>{isCN ? '示例｜受试者 04 · 第 3 次记录' : 'Example · Participant 04 · Session 3'}</span>
        <span className="text-[13px]">{isCN ? '选取 12 次记录中的一例，点击各行查看动作切换前后的手腕信号。' : 'One of 12 sessions. Select a transition to inspect the wrist signals.'}</span>
      </figcaption>
      <div className="grid items-center gap-5 lg:grid-cols-[minmax(22rem,2fr)_3fr] lg:gap-10">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead><tr className="text-[var(--oh-faint)]">
            <th className="pb-2 pl-1 font-normal sm:pl-2">{isCN ? '动作切换' : 'Transition'}</th>
            <th className="pb-2 text-right font-normal">{isCN ? '秒表' : 'Timer'}</th>
            <th className="pb-2 pr-1 text-right font-normal sm:pr-2">{isCN ? '信号偏差' : 'Motion offset'}</th>
          </tr></thead>
          <tbody>{transitions.map((row, index) => (
            <tr key={row.logged} className={'group relative border-t border-[var(--oh-line)] ' + (active === index ? 'bg-[var(--oh-raise)] text-[var(--oh-text)]' : 'hover:bg-[var(--oh-surface)]')}>
              <th scope="row" className="font-normal">
                <button type="button" aria-pressed={active === index} onClick={() => setActive(index)}
                  className="min-h-11 cursor-pointer pl-1 text-left !text-xs outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-[var(--oh-accent)] sm:pl-2 sm:!text-sm">
                  {row.name[lang]}
                </button>
              </th>
              <td className="text-right">{stopwatch(row.logged)}</td>
              <td className={'whitespace-nowrap pl-1 pr-1 text-right sm:pr-2 ' + (active === index ? 'text-[var(--oh-teal)]' : '')}>{row.offset === null ? '—' : difference(row.offset)}</td>
            </tr>
          ))}</tbody>
        </table>
        <div className="min-w-0 space-y-3 text-xs">
          <div aria-live="polite" aria-atomic="true" className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
            <span className={label}>{name[lang]}</span>
            {offset !== null && <span className="text-[var(--oh-teal)]">{isCN ? '手腕信号比秒表' : 'Wrist motion: '}{difference(offset)}</span>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {markers.map(mark => (
              <span key={mark.name} className="flex items-center gap-1.5"><span className={'h-3 ' + mark.border} />{mark.name} {stopwatch(mark.time)}</span>
            ))}
          </div>
          <div aria-hidden="true">
            {sensors.map(({key, title, unit, max, scale}) => {
              const samples = event[key];
              const missingStart = samples[0][0] > -3.95;
              return (
                <div key={key} className="border-t border-[var(--oh-line)]">
                  <div className="py-1 text-[11px]">{title[lang]} · {unit}</div>
                  <div className="relative h-16">
                    {missingStart && <div className="absolute inset-y-0 left-0 grid place-items-center bg-[var(--oh-raise)] text-[11px]" style={{width: x(samples[0][0])}}>
                      {isCN ? '未采到数据' : 'No samples'}
                    </div>}
                    <div className="absolute inset-y-0 bg-[var(--oh-accent)]/10" style={{ left: x(plan - logged), right: '50%' }} />
                    {offset !== null && <div className="absolute inset-y-0 bg-[var(--oh-teal)]/15" style={{left: x(Math.min(offset, 0)), width: Math.abs(offset) * 100 / 8 + '%'}} />}
                    <svg viewBox={`-4 ${-scale * max} 8 ${scale * max}`} className="absolute inset-0 size-full" fill="none" preserveAspectRatio="none">
                      <polyline points={samples.map(([t,v]) => `${t},${-v}`).join(' ')} stroke="var(--oh-teal)" strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </svg>
                    {markers.map(mark => (
                      <span key={mark.name} className={'absolute inset-y-0 ' + mark.border} style={{left: x(mark.time - logged)}} />
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="mt-1 flex justify-between">
              <span>{stopwatch(logged - 4)}</span><span className="text-[var(--oh-accent)]">{stopwatch(logged)}</span><span>{stopwatch(logged + 4)}</span>
            </div>
          </div>
          <p className="leading-5">
            {isCN ? `受试者的秒表记录比计划${difference(logged - plan)}。` : `The stopwatch mark was ${difference(logged - plan)} relative to the schedule. `}
            {offset === null && (isCN ? '普通走转为快走时，实验未单独标定加速时刻。' : 'The shift from normal to brisk walking was not independently timed.')}
          </p>
        </div>
      </div>
    </figure>
  );
}

export function TimeAlignment() {
  const { isCN } = useLanguage();
  return (
    <div className={body}>
      <p>{isCN
        ? '第二轮实验把步行细分为普通走和快走，测试了模型在跨人、跨天的条件下，识别同一种运动中细微步速差异的能力。在此基础上，第三轮实验要解决的问题是，让系统从连续的手腕运动信号中，自动找出每一段快走在哪一刻结束。'
        : 'The second experiment tested whether the model could distinguish normal from brisk walking across people and days. The third experiment built on that work to detect exactly when each brisk walk ended using continuous wrist motion signals.'}</p>
      <p>{isCN
        ? '回看前两轮的数据采集过程，参与者按下秒表的时间和实际停下来的时间并不总是一致。有的参与者按下秒表后还会继续往前走几步，也有人等到完全停下来之后才按。'
        : 'Looking back at the first two rounds of data collection, the stopwatch marks did not always match the moment participants stopped walking. Some took a few more steps after pressing the button. Others waited until they had stopped completely before pressing it.'}</p>
      <p>{isCN
        ? '做活动识别时，可以避开动作切换前后的几秒，选取步速相对稳定的片段来判断是普通走还是快走。但到了停止点检测，这几秒恰恰是最需要判断准确的部分。如果直接拿秒表记录的时间来评估模型，就很难分清这几秒的误差究竟来自模型的判断，还是采集时的标注。'
        : 'To classify walking speed, the model can use steady stretches and skip the seconds around each transition. For stop detection, those seconds matter most. Judging the model against stopwatch times alone would make it hard to tell whether a discrepancy came from the model or the original annotation.'}</p>
      <p>{isCN
        ? '所以，第三轮实验先重新核对了第二轮采集的 12 次记录。根据每次起步和停下时手腕动作的变化，将秒表标注与手表记录的运动信号对齐，确定每段快走的参考停止点。随后，用每位参与者的 60 秒普通走数据建立当天参照，让模型先分清这个人的普通走和快走，再从识别出的快走片段末尾定位停止点。'
        : 'The third experiment began with a review of all 12 recordings from the second round. Changes in wrist motion at each start and stop helped align the stopwatch marks with the watch signals and establish a reference stop for each brisk walk. A 60-second normal walk then provided a personal pace reference for that day. The system used it to distinguish the two walking speeds and locate the stop at the end of each detected brisk walk.'}</p>
      <h6 className="pt-2 text-pretty text-base font-medium leading-snug text-[var(--oh-text)] sm:text-lg">
        {isCN ? '秒表记录的起止时间与参与者实际起步、停下的时刻存在偏差' : 'Stopwatch times did not always match when participants started or stopped walking'}
      </h6>
      <AlignmentExample />
    </div>
  );
}

// Study 03 · participant 04, session 3. Gyroscope cadence feature in steps/min,
// followed by held-out random-forest predictions with no extra labelled examples.
const reference = [105, 105, 105, 105, 90, 90, 90, 105, 90, 90, 90, 90, 105, 105, 135];
const windows = [90, 90, 105, 105, 90, 90, 90, 90, 90, 90, 90, 90, 90, 75, 90, 105, 90, 105, 90, 90, 105, 105];
const before = [1, 1, 2, 1, 2, 2, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1];
const after = [1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 0, 1, 1, 1];
const cadence = [...reference, ...windows];
const countNormal = (results: number[]) => results.filter(v => v === 1).length;

// Participant 04, session 3, 04:00.56–07:01.17. For each sensor, take the
// Euclidean norm of the three raw axes before binning. Acceleration is shown
// for context; the classifier and cadence values here still use gyro features.
const { phases: walkTrace } = walkData;
const walkDuration = walkTrace[walkTrace.length - 1].end;
const windowSeconds = 4;
const position = (seconds: number) => seconds * 100 / walkDuration;
const windowX = (i: number) => position(walkTrace[1].start + (i + 0.5) * windowSeconds);
const sensors = [
  { key: 'accel', title: ['加速度三轴合成', 'Acceleration magnitude'], unit: 'g', scale: 1000, max: 5 },
  { key: 'gyro', title: ['陀螺仪三轴合成', 'Angular speed magnitude'], unit: '°/s', scale: 1, max: 700 },
] as const;
const traces = sensors.map(sensor => ({
  ...sensor,
  // Quarter-second min/max envelopes, split at the exact phase boundaries.
  ranges: walkTrace.map(phase =>
    phase[sensor.key].map(([low, high], i) => {
      const left = phase.start + i * 0.25;
      const mid = (left + Math.min(left + 0.25, phase.end)) / 2;
      return `M${mid} ${-high}V${-low}`;
    }).join('')
  ),
}));

function FullWalkTimeline() {
  const { isCN } = useLanguage();
  const names = isCN
    ? ['起步过渡', '建立当天参照', '运动识别测试', '不足一窗', '加速过渡']
    : ['Starting out', 'Daily reference', 'Activity recognition test', 'Partial window', 'Speeding up'];
  const y = (v: number) => (140 - v) * 100 / 70;
  const colour = (i: number) => ['var(--oh-faint)', 'var(--oh-accent)', 'var(--oh-teal)', 'var(--oh-text)', 'var(--oh-faint)'][i];
  return (
    <>
      <div className="relative mb-8 ml-7 mr-1 text-xs">
        <div aria-hidden="true" className="absolute inset-0">
          {walkTrace.map(({start, end}, i) => (
            <div key={start} className="absolute inset-y-0 border-l first:border-l-0" style={{
              left: position(start) + '%', width: position(end-start) + '%',
              color: colour(i), borderColor: 'color-mix(in srgb, currentColor 45%, transparent)',
              background: i === 0 || i === 4 ? 'repeating-linear-gradient(135deg, #ffffff09 0 4px, #ffffff15 4px 5px)'
                : i === 3 ? '#ffffff33' : 'color-mix(in srgb, currentColor 6%, transparent)',
            }} />
          ))}
        </div>
        {traces.map(({ key, title, unit, max, scale, ranges }) => (
          <div key={key} className="relative">
            <div className="-ml-7 flex flex-wrap justify-between gap-x-3 bg-[var(--oh-bg)] py-2">
              <span>{title[isCN ? 0 : 1]} · {unit}</span>
              {key === 'accel' && <span>{isCN ? '灰色区间不用于建立参照或测试' : 'Grey segments excluded from the reference and test windows'}</span>}
            </div>
            <div className="relative h-20 border-y border-[var(--oh-line-strong)] sm:h-24" aria-hidden="true">
              {[0, max / 2, max].map(tick => (
                <div key={tick} className="absolute inset-x-0 border-t border-[var(--oh-line)]" style={{bottom: tick * 100 / max + '%'}}>
                  <span className={'absolute right-full mr-2 ' + (tick === 0 ? '-translate-y-full' : tick === max ? '' : '-translate-y-1/2')}>{tick}</span>
                </div>
              ))}
              <svg viewBox={`0 ${-max * scale} ${walkDuration} ${max * scale}`} className="absolute inset-0 size-full" preserveAspectRatio="none" fill="none">
                {ranges.map((path, i) => (
                  <path key={i} d={path} stroke={colour(i)} vectorEffect="non-scaling-stroke" strokeWidth="1.2" />
                ))}
              </svg>
            </div>
          </div>
        ))}
        <div className="relative border-b border-[var(--oh-line-strong)] bg-[var(--oh-bg)] py-2">
          <span className="-ml-7">{isCN ? '步频（步/分）' : 'Cadence (steps/min)'}</span>
        </div>
        <div className="relative h-28 sm:h-32" aria-hidden="true">
          {[135, 115, 95, 75].map(tick => (
            <div key={tick} style={{top: y(tick) + '%'}} className="absolute inset-x-0 border-t border-[var(--oh-line)]">
              <span className="absolute right-full mr-2 -translate-y-1/2">{tick}</span>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
            {[reference, windows].map((values, group) => (
              <polyline key={group} vectorEffect="non-scaling-stroke" strokeWidth="1.75" strokeLinejoin="round"
                stroke={colour(group + 1)}
                points={values.map((v, i) => windowX(i + group * reference.length) + ',' + y(v)).join(' ')} />
            ))}
          </svg>
          {cadence.map((v, i) => (
            <span key={i} className="absolute size-1 -translate-x-1/2 -translate-y-1/2 rounded-full sm:size-1.5"
              style={{left: windowX(i) + '%', top: y(v) + '%', background: colour(i < reference.length ? 1 : 2)}} />
          ))}
        </div>
        <div className="relative border-t border-[var(--oh-line-strong)] pt-1" aria-hidden="true">
          {[0, 15, 75, 163, walkDuration].map(tick => (
            <span key={tick} style={{left: position(tick) + '%'}}
              className={'absolute whitespace-nowrap ' + (tick === walkDuration ? '-translate-x-full' : tick ? '-translate-x-1/2 max-md:hidden' : '')}>
              {tick}{tick === walkDuration ? (isCN ? ' 秒' : ' s') : ''}
            </span>
          ))}
          <span className="absolute left-1/2 -translate-x-1/2 md:hidden">{isCN ? '全程' : 'Full walk'}</span>
        </div>
      </div>
      <ol className="grid gap-x-3 pb-4 text-xs sm:pb-7 sm:text-sm lg:grid-cols-5">
        {walkTrace.map(({start, end}, i) => (
          <li key={start} className="flex items-center justify-between gap-1 border-b border-[var(--oh-line)] py-1.5 lg:block lg:border-b-0">
            <div className="flex items-center gap-1.5" style={{color: colour(i)}}>
              <span aria-hidden="true" className="size-2 shrink-0 rounded-sm bg-current" />
              <span>{names[i]} · <span className="whitespace-nowrap">{Number((end - start).toFixed(2))}{isCN ? ' 秒' : ' s'}</span></span>
            </div>
            <span className="whitespace-nowrap text-[var(--oh-muted)] lg:mt-1 lg:block lg:pl-3.5">{start}–{end}{isCN ? ' 秒' : ' s'}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

function WindowPredictions() {
  const { isCN } = useLanguage();
  const testSeconds = windows.length * windowSeconds;
  const normalRate = (results: number[]) => (countNormal(results) * 100 / results.length).toFixed(1) + '%';
  const rowLabels = isCN ? ['建立当天参照前', '建立当天参照后'] : ['Before daily reference', 'After daily reference'];
  // Class IDs match the window predictions: 0 background, 1 normal, 2 brisk.
  const outcomes = [
    { name: isCN ? '误判为背景' : 'Predicted background', dot: 'border border-dashed border-[var(--oh-muted)]' },
    { name: isCN ? '正确识别为普通走' : 'Correctly identified normal walking', dot: 'bg-[var(--oh-teal)]' },
    { name: isCN ? '误判为快走' : 'Predicted brisk walking', dot: 'bg-[var(--oh-accent)]' },
  ];
  return (
    <section className="space-y-7 border-t border-[var(--oh-line-strong)] pt-8 pb-3 sm:space-y-10 sm:pt-11">
      <h6 className="text-base font-medium leading-snug text-[var(--oh-text)] sm:text-lg">{isCN
        ? `受试者 04 · 第 3 次记录｜${testSeconds} 秒普通走的 ${windows.length} 个测试窗口`
        : `Participant 04 · Session 3 · ${windows.length} test windows from ${testSeconds} seconds of normal walking`}</h6>
      <div className="space-y-6 sm:space-y-8">
        {[before, after].map((results, row) => (
          <div key={row} className="grid grid-cols-[1fr_auto] items-center gap-y-3 text-sm sm:grid-cols-[9.5rem_1fr_5rem] sm:gap-x-4">
            <span>{rowLabels[row]}</span>
            <ol className="col-span-2 row-start-2 grid items-center gap-[2px] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${results.length}, minmax(0, 1fr))` }}>
              {results.map((prediction, i) => (
                <li key={i} className={`mx-auto aspect-square w-full max-w-6 rounded-full ${outcomes[prediction].dot}`}>
                  <span className="sr-only">{i + 1} · {outcomes[prediction].name}</span>
                </li>
              ))}
            </ol>
            <span className="col-start-2 row-start-1 text-right sm:col-start-3"><strong className={label}>{countNormal(results)}</strong> / {results.length}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs sm:text-sm">
        {[1, 2, 0].map(id => (
          <span key={id} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${outcomes[id].dot}`} />{outcomes[id].name}
          </span>
        ))}
        <span className="sm:ml-auto">{isCN ? '每列对应同一个 4 秒窗口' : 'Each column is the same 4-second window.'}</span>
      </div>
      <p className="text-sm leading-relaxed text-[var(--oh-text)] sm:text-[15px]">{isCN
        ? `建立当天参照后，随机森林对这段普通走的识别率从 ${normalRate(before)} 提高到 ${normalRate(after)}，多判对了 ${countNormal(after) - countNormal(before)} 个窗口。`
        : `With the daily reference, the random forest correctly identified ${normalRate(after)} of this participant’s normal walking windows in this session, up from ${normalRate(before)}. That’s ${countNormal(after) - countNormal(before)} more correct predictions.`}</p>
    </section>
  );
}

export function PaceReference() {
  const { isCN } = useLanguage();

  return (
    <div className={body}>
      <p>{isCN
        ? '12 次记录中，普通走的平均时长为 180.7 秒。为避开起步和从普通走加速到快走的过渡阶段，去掉每段普通走的开头和结尾各 15 秒，平均剩下 150.7 秒。第三轮实验将参照时长预设为 60 秒。按每 4 秒一个窗口切分，取前 60 秒的 15 个窗口建立当天参照，其余 22 个完整窗口（88 秒）用于测试。末尾不足 4 秒的部分不计入测试。'
        : 'Across 12 sessions, normal walking lasted 180.7 seconds on average. Trimming 15 seconds from each end to exclude the initial steps and the transition to brisk walking left an average of 150.7 seconds. Study 03 used a 60-second reference period. Each walk was split into four-second windows, with the first 15 used to establish that day’s reference. The remaining 22 complete windows (88 seconds) were used for testing. The final partial window was excluded.'}</p>
      <figure className="space-y-4 rounded-xl bg-[var(--oh-bg)] p-4 tabular-nums sm:p-6">
        <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm sm:text-base">
          <span className={label}>{isCN ? '示例｜受试者 04 · 第 3 次记录 · 普通走' : 'Example · Participant 04 · Session 3 · Normal walk'}</span>
          <span className="flex flex-wrap gap-x-3 text-xs sm:text-sm">
            <span>{isCN ? '受试者记录' : 'Participant stopwatch'} {stopwatch(transitions[0].logged)} – {stopwatch(transitions[1].logged)}</span>
            <span className={label}>{isCN ? `全程 ${walkDuration} 秒` : `Full walk · ${walkDuration} s`}</span>
          </span>
        </figcaption>
        <FullWalkTimeline />
        <WindowPredictions />
      </figure>
    </div>
  );
}

// item4_activity_predictions.csv (correct windows) and item4_activity_summary.csv (Macro-F1).
// Rows: baseline, 60-second calibration, calibration + 5 labels/class. Pairs: RF, frozen HART.
const comparisons = [
  {
    sessions: 12, windows: 3161,
    correct: [[2657, 2662], [2886, 2469], [2932, 2748]],
    macroF1: [[64.53, 68.75], [82.46, 68.99], [85.25, 78.93]],
  },
  {
    sessions: 7, windows: 1836,
    correct: [[1655, 1648], [1696, 1574], [1704, 1639]],
    macroF1: [[77.35, 77.27], [83.00, 78.24], [83.96, 81.67]],
  },
];

export function CalibrationResults() {
  const { isCN } = useLanguage();
  const [metric, setMetric] = useState<'accuracy' | 'macroF1'>('accuracy');
  const accuracy = metric === 'accuracy';
  const protocols = isCN ? ['跨人测试', '跨天测试'] : ['New participants', 'Later days'];
  const conditions = isCN
    ? ['不使用当天参照', '用 60 秒普通走建立当天参照', '建立当天参照后，每类再标注 5 个窗口']
    : ['No daily reference', 'Daily reference from 60 seconds of normal walking', 'Daily reference plus 5 labelled windows per class'];
  const models = [
    { name: isCN ? '随机森林' : 'Random forest', color: 'bg-[var(--oh-teal)]' },
    { name: isCN ? 'HART 特征 + 分类器' : 'Frozen HART + head', color: 'bg-[var(--oh-accent)]' },
  ];
  const scores = comparisons.map(({ correct, windows, macroF1 }) =>
    accuracy ? correct.map(pair => pair.map(n => n / windows * 100)) : macroF1
  );
  const [baseline, calibrated, labelled] = scores[1].map(([rf]) => rf.toFixed(2) + '%');
  const metricName = accuracy ? (isCN ? '准确率' : 'accuracy') : 'Macro-F1';
  return (
    <div className={body}>
      <p>{isCN
        ? '上一页的 22 个测试窗口都来自同一位受试者的同一次普通走。把测试范围扩大到不同受试者，以及同一位受试者在不同日期的记录，建立当天参照后，模型还能更准确地区分普通走、快走和背景活动吗？'
        : 'The previous example covered 22 windows from one participant’s normal walk. Would a daily reference help the models distinguish normal walking, brisk walking and background activity for new participants and for the same person on another day?'}</p>
      <h6 className="pt-2 text-base font-medium leading-snug text-[var(--oh-text)] sm:text-lg">
        {isCN ? '随机森林与 HART 的跨人、跨天对比' : 'Comparing random forest and HART across people and days'}
      </h6>
      <p>{isCN
        ? '第一轮实验以随机森林作为运动识别的基线。第二轮跨人测试中，HART 在区分普通走和快走时表现更好。'
        : 'The random forest was the baseline for activity recognition in the first experiment. In the second experiment’s cross-participant test, HART was better at distinguishing normal walking from brisk walking.'}</p>
      <p>{isCN
        ? '第三轮沿用这两种方案，在同一批测试窗口上，分别比较建立当天参照前后的跨人、跨天识别表现。'
        : 'The third experiment tested both approaches on the same windows, comparing how well each recognised activities across people and days with and without a daily reference.'}</p>
      <figure className="rounded-xl bg-[var(--oh-bg)] px-3 py-4 tabular-nums sm:px-6 sm:py-5">
        <figcaption className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] sm:text-sm">
            {models.map(model => (
              <span key={model.name} className="inline-flex items-center gap-2">
                <span className={'size-2.5 rounded-full ' + model.color} />{model.name}
              </span>
            ))}
          </div>
          <div role="group" aria-label={isCN ? '评分指标' : 'Metric'} className="flex gap-1 rounded-lg bg-[var(--oh-surface)] p-1">
            {(['accuracy', 'macroF1'] as const).map(key => (
              <button key={key} type="button" onClick={() => setMetric(key)} aria-pressed={metric === key}
                className="min-h-10 cursor-pointer rounded-md px-3 text-sm outline-offset-2 hover:text-[var(--oh-text)] focus-visible:outline-[var(--oh-accent)] aria-pressed:bg-[var(--oh-raise)] aria-pressed:text-[var(--oh-text)]">
                {key === 'accuracy' ? (isCN ? '准确率' : 'Accuracy') : 'Macro-F1'}
              </button>
            ))}
          </div>
        </figcaption>
        <div className="mt-4 grid grid-cols-2 items-start gap-x-4 sm:gap-x-8 md:grid-cols-[14rem_1fr_1fr]">
          <span className="hidden text-sm md:block">{isCN ? '测试条件' : 'Test condition'}</span>
          {comparisons.map(({sessions, windows}, i) => (
            <div key={i}>
              <div className={label}>{protocols[i]}</div>
              <div className="text-xs leading-5 text-[var(--oh-faint)] sm:text-[13px]">
                <span className="max-sm:block">{sessions}{isCN ? ' 次记录' : ' sessions'}</span>
                <span className="max-sm:hidden"> · </span>
                <span>{windows.toLocaleString('en-US')}{isCN ? ' 个窗口' : ' windows'}</span>
              </div>
            </div>
          ))}
        </div>
        {conditions.map((condition, i) => (
          <div key={i} className="mt-3 grid grid-cols-2 items-center gap-x-4 gap-y-2 border-t border-[var(--oh-line)] pt-3 sm:gap-x-8 md:grid-cols-[14rem_1fr_1fr]">
            <div className="col-span-2 flex items-baseline gap-3 md:col-span-1">
              <span className="text-xs text-[var(--oh-faint)]">0{i + 1}</span>
              <span className={`text-balance ${label}`}>{condition}</span>
            </div>
            {scores.map((rows, j) => (
              <div key={j} className="space-y-2">
                {models.map(({name, color}, k) => (
                  <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 text-right text-xs sm:gap-3 sm:text-sm">
                    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[var(--oh-line)] sm:h-2">
                      <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${color}`}
                        style={{ width: rows[i][k] + '%' }} />
                    </div>
                    <span className={i === 1 && k === 0 ? 'font-medium text-[var(--oh-teal)]' : 'text-[var(--oh-text)]'}>
                      <span className="sr-only">{protocols[j]}, {name}, {metricName}: </span>{rows[i][k].toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
        <p className="mt-4 border-t border-[var(--oh-line-strong)] pt-3 text-[13px] sm:text-sm">
          {accuracy
            ? (isCN ? '准确率看全部窗口中有多少判对了。' : 'Accuracy is the share of all test windows classified correctly.')
            : (isCN ? 'Macro-F1 是三类活动各自 F1 得分的平均值，三类权重相同。' : 'Macro-F1 gives equal weight to the F1 scores for normal walking, brisk walking and background activity.')}
        </p>
        <p className="mt-1 text-[13px] sm:text-sm">{isCN
          ? '两种方案使用相同的 4 秒腕部陀螺仪信号窗口，训练集和测试集的划分一致。随机森林使用步频、手腕转动幅度等 29 项特征。HART 方案固定预训练编码器的参数，只训练逻辑回归分类器。'
          : 'The random forest used 29 hand-crafted features, including cadence and wrist rotation amplitude. The HART approach kept the pretrained encoder fixed and trained only the logistic regression classifier.'}</p>
      </figure>
      <p aria-live="polite">{isCN
        ? `用 60 秒普通走建立当天参照后，随机森林在跨人和跨天测试中的${accuracy ? '准确率' : ' Macro-F1 '}都高于 HART。以跨天测试为例，随机森林的得分从 ${baseline} 提高到 ${calibrated}。再让用户手动标注 15 个窗口，得分也只提高到 ${labelled}，增幅不到 1 个百分点。`
        : `With a daily reference from 60 seconds of normal walking, the forest beat HART on ${metricName} in both tests. On later days, the forest improved from ${baseline} to ${calibrated}. Five labels per class brought it to ${labelled}, a gain of less than one percentage point for 15 extra labels.`}</p>
      <p className={label}>{isCN
        ? '我最终选择用随机森林识别运动，并用 60 秒普通走建立当天参照。'
        : 'I chose a random forest for activity recognition, using 60 seconds of normal walking as the daily reference.'}</p>
    </div>
  );
}

/** Group by timing error, with unmatched detections outside the denominator. */
function StopPlot() {
  const { isCN } = useLanguage();
  const tr = (text: string) => isCN ? oasisTranslations[text] ?? text : text;
  const stops = [
    { count: 16, title: 'Within 3 seconds', color: 'bg-[var(--oh-teal)]' },
    { count: 5, title: 'Over 3 seconds off', color: 'bg-[var(--oh-accent)]' },
    { count: 3, title: 'Missed', color: 'border border-dashed border-[var(--oh-faint)]' },
  ];
  return (
    <figure className="rounded-xl bg-[var(--oh-bg)] p-4 sm:p-6">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-lg sm:text-xl font-medium text-[var(--oh-text)]">{tr('21 of 24 stops detected')}</span>
        <span className="text-sm text-[var(--oh-faint)]">{tr('2 false detections')}</span>
      </figcaption>
      <div aria-hidden="true" className="mx-auto my-5 grid max-w-lg grid-cols-12 gap-x-2 gap-y-3 sm:gap-3">
        {stops.flatMap(row => Array.from({ length: row.count }, (_, i) =>
          <span key={row.title+i} className={`aspect-square w-full rounded-full ${row.color}`} />
        ))}
      </div>
      <dl className="grid gap-2 sm:grid-cols-3 sm:gap-6">
        {stops.map(row => (
          <div key={row.title} className="flex justify-between gap-2 border-t border-[var(--oh-line-strong)] pt-2 text-sm">
            <dt className="flex items-center gap-3 text-[var(--oh-muted)]"><span className={`size-2.5 rounded-full ${row.color}`} />{tr(row.title)}</dt>
            <dd className="font-medium tabular-nums">{row.count}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

// Participant 04, session 3. Replay of the study's held-out RF (auto_stops).
// Each excerpt includes five 4 s windows on either side of the brisk bout.
// Signal: mean three-axis angular speed every 0.25 s, before the detector's
// log1p transform. All timestamps are relative to the aligned session start.
function StopExample() {
  const { isCN } = useLanguage();
  const [active, setActive] = useState(0);
  const { start, end, reference, detected, step, predictions, signal } = stopTraces[active];
  const span = signal.length * step;
  const left = end - span / 2;
  const position = (time: number) => (time - left) / span * 100 + '%';
  const focus = (1 - span / (predictions.length * windowSeconds)) * 100;
  const delta = detected - reference;
  const error = Math.abs(delta).toFixed(2);
  const trace = signal.map((value, i) => `${i * step},${500 - value}`).join(' ');
  const markers = [
    { time: end, name: isCN ? '快走窗口末尾' : 'Last window ends', style: 'border-l border-dashed border-[var(--oh-text)]' },
    { time: reference, name: isCN ? '参考停止点' : 'Reference stop', style: 'border-l-2 border-[var(--oh-teal)]' },
    { time: detected, name: isCN ? '自动检测' : 'Detected stop', style: 'border-l-2 border-[var(--oh-accent)]' },
  ];
  return (
    <figure className="space-y-5 rounded-xl bg-[var(--oh-bg)] p-3 tabular-nums sm:space-y-6 sm:p-6">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className={`text-sm sm:text-base ${label}`}>{isCN ? '示例｜受试者 04 · 第 3 次记录' : 'Example: Participant 04, session 3'}</span>
        <div role="group" aria-label={isCN ? '选择快走片段' : 'Choose a brisk walk'} className="flex gap-1 rounded-lg bg-[var(--oh-surface)] p-1">
          {stopTraces.map((bout, i) => (
            <button key={bout.start} type="button" aria-pressed={active === i} onClick={() => setActive(i)}
              className="min-h-10 cursor-pointer rounded-md px-3 text-sm outline-offset-2 hover:text-[var(--oh-text)] focus-visible:outline-[var(--oh-accent)] aria-pressed:bg-[var(--oh-raise)] aria-pressed:text-[var(--oh-accent)]">
              {isCN ? `第 ${i + 1} 段快走` : `Brisk walk ${i + 1}`}
            </button>
          ))}
        </div>
      </figcaption>
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className={label}>{isCN ? '逐窗识别快走片段' : 'Brisk walking, window by window'}</span>
          <span className="text-xs sm:text-sm">{isCN ? '每格 4 秒' : '4 s per window'}</span>
        </div>
        <p className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm">
          <span aria-hidden="true" className="size-2.5 bg-[var(--oh-accent)]" />
          {isCN ? '快走' : 'Brisk walking'} {stopwatch(start)} - {stopwatch(end)}
          <span>({Math.round(end - start)} {isCN ? '秒' : 's'})</span>
          <span className="flex items-center gap-2 sm:ml-3">
            <span aria-hidden="true" className="size-2.5 bg-[var(--oh-faint)]/40" />
            {isCN ? '其他活动' : 'Other activity'}
          </span>
        </p>
        <div className="ml-7">
          <div className="relative flex h-7 gap-px sm:gap-0.5" aria-hidden="true">
            {predictions.map((value, i) => (
              <span key={i} className={'flex-1 ' + (value === 2 ? 'bg-[var(--oh-accent)]/80' : 'bg-[var(--oh-faint)]/40')} />
            ))}
            <div className="absolute -inset-y-1 right-0 border border-[var(--oh-text)]" style={{ left: focus + '%' }} />
          </div>
          <div className="relative h-9 sm:h-11" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
              <path d={`M${focus},0 H100 V100 H0 Z`} fill="var(--oh-text)" fillOpacity="0.055" />
              <path d={`M${focus},0 L0,100 M100,0 V100`} fill="none" stroke="var(--oh-line-strong)" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </div>
      </div>
      <div className="!mt-0 ml-7 border-t border-[var(--oh-line-strong)]">
        <div className="-ml-7 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
          <span className={label}>{isCN ? '放大快走窗口末尾前后各 20 秒' : '20 seconds on either side of the last window’s end'}</span>
          <span className="text-xs sm:text-sm">{isCN ? '陀螺仪三轴合成 · °/s' : 'Angular speed · °/s'}</span>
        </div>
        <div className="relative mt-2 h-32 sm:h-40" aria-hidden="true">
          {[0, 250, 500].map(tick => (
            <div key={tick} className="absolute inset-x-0 border-t border-[var(--oh-line-strong)]" style={{ bottom: tick / 5 + '%' }}>
              <span className="absolute right-full mr-1.5 -translate-y-1/2 text-xs">{tick}</span>
            </div>
          ))}
          <div className="absolute inset-y-0 bg-[var(--oh-accent)]/10"
            style={{left: position(Math.min(reference, detected)), width: Math.abs(delta) / span * 100 + '%'}} />
          <svg viewBox={`0 0 ${span} 500`} preserveAspectRatio="none" className="absolute inset-0 size-full">
            <polyline points={trace} fill="none" stroke="var(--oh-muted)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {markers.map(mark => <span key={mark.name} className={'absolute inset-y-0 ' + mark.style} style={{left: position(mark.time)}} />)}
        </div>
        <div className="relative mt-2 h-4 text-[11px] sm:text-xs" aria-hidden="true">
          {[-20, -10, 0, 10, 20].map(tick => (
            <span key={tick} style={{ left: position(end + tick) }}
              className={'absolute ' + (tick === -20 ? '' : tick === 20 ? '-translate-x-full' : tick === 0 ? '-translate-x-1/2 text-[var(--oh-text)]' : '-translate-x-1/2 max-sm:hidden')}>
              {stopwatch(end + tick)}
            </span>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <dl className="grid gap-2 text-sm sm:grid-cols-3 sm:gap-5">
          {markers.map(mark => (
            <div key={mark.name} className="flex flex-wrap items-baseline justify-between gap-x-2 border-t border-[var(--oh-line-strong)] pt-2">
              <dt className="flex items-center gap-2"><span aria-hidden="true" className={'h-3.5 ' + mark.style} />{mark.name}</dt>
              <dd className={label}>{stopwatch(mark.time)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">{isCN
          ? `这段快走的自动检测结果比参考停止点${delta > 0 ? '晚' : '早'} ${error} 秒，${Math.abs(delta) > 3 ? '误差超过 3 秒' : '误差在 3 秒以内'}。`
          : `The detected stop was ${error} seconds ${delta > 0 ? 'later' : 'earlier'} than the reference, ${Math.abs(delta) > 3 ? 'outside' : 'within'} the three-second tolerance.`}</p>
      </div>
    </figure>
  );
}

export function StopComparison() {
  const { isCN } = useLanguage();
  return (
    <div className={body}>
      <p>{isCN
        ? '上一页验证了模型能否区分普通走和快走。要进一步判断一段快走在哪一刻结束，还需要回到连续的手腕信号中，找出摆动明显减弱的时刻。'
        : 'The previous test measured how well the model distinguished normal from brisk walking. To pinpoint when a brisk walk ended, the system also needed to find a sustained drop in wrist motion in the continuous signal.'}</p>
      <p>
        <strong className={label}>{isCN ? '用随机森林识别快走片段。' : 'Identify brisk walks with a random forest. '}</strong>
        {isCN
          ? '沿用上一页的方案，先用受试者 60 秒的普通走建立当天参照。随机森林每 4 秒判断一次活动类型，再结合前后各两个窗口做多数表决，减少偶发误判对分段的影响。对于持续至少 60 秒的快走，先把最后一个快走窗口的末尾作为候选停止点。'
          : 'The first 60 seconds of steady normal walking provided the daily reference. The random forest classified activity every four seconds. A majority vote across each window and its two neighbours on either side smoothed out isolated errors. For brisk walks lasting at least 60 seconds, the end of the last brisk window was the candidate stop.'}
      </p>
      <p>
        <strong className={label}>{isCN ? '用均值变点检测确定停止时刻。' : 'Locate the stop by detecting a change in the mean. '}</strong>
        {isCN
          ? '以候选停止点为中心，取前后各 20 秒的陀螺仪信号。系统每隔 0.25 秒尝试把信号分成前后两段，分别计算两段的平均摆动强度。只考虑后段均值低于前段的位置，再从中选出两段信号各自偏离均值的平方和最小的分割点，作为自动检测的停止时刻。'
          : 'The system examined 20 seconds of gyroscope data on each side of the candidate stop. It tried split points at 0.25-second intervals and calculated the mean wrist motion before and after each split. Among splits where the mean fell, it chose the one with the smallest total squared deviation from the two segment means.'}
      </p>
      <StopExample />
      <h6 className="pt-3 text-base font-medium leading-snug text-[var(--oh-text)] sm:text-lg">
        {isCN ? '12 次记录的停止点检测结果' : 'Stop detection across 12 sessions'}
      </h6>
      <p>{isCN
        ? '5 位受试者共完成 12 次采集，每次包含两段快走。系统先独立检测停止点，再与秒表记录和手腕信号共同确定的 24 个参考停止点逐一核对。每个参考点前后 30 秒内，距离最近的自动停止点算作检出。'
        : 'Five participants completed 12 sessions with two brisk walks each. The system detected stops before comparing them with 24 reference times established from stopwatch marks and wrist motion. The nearest detection within 30 seconds of each reference counted as a match.'}</p>
      <StopPlot />
      <p>
        <strong className={label}>{isCN ? '3 次漏检集中在两位受试者。' : 'Two participants accounted for all three missed stops. '}</strong>
        {isCN
          ? '受试者 07 的两次停止均未检出，受试者 06 有一次未检出。另有 2 次误报，都出现在受试者 06 的记录中。'
          : 'The system missed both stops for participant 07 and one for participant 06. Both false detections also occurred in participant 06’s recordings.'}
      </p>
      <p>
        <strong className={label}>{isCN ? '5 次误差超过 3 秒，其中 4 次判断偏早。' : 'Four of the five timing errors over 3 seconds were early. '}</strong>
        {isCN
          ? '这 4 次比参考停止点提前了 9 至 13.75 秒，另一次晚了 4.50 秒。'
          : 'Those four detections were 9 to 13.75 seconds early. The other was 4.50 seconds late.'}
      </p>
    </div>
  );
}
