import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { pacePeople, replayPredictions, type PacePerson } from './paceWindows';

const phases = [
  ['静坐', 'Seated'], ['普通走', 'Normal walk'], ['快走 ①', 'Brisk 1'],
  ['坐姿恢复 ①', 'Recovery 1'], ['快走 ②', 'Brisk 2'],
  ['坐姿恢复 ②', 'Recovery 2'], ['自由活动', 'Other activity'],
];
const labels: Record<string, string[]> = {
  n: ['普通走', 'Normal'], b: ['快走', 'Brisk'], r: ['背景', 'Background'], '-': ['未评分', 'Not scored'],
};
const colors: Record<string, string> = {
  n: '#79bafa', b: 'var(--oh-accent)', r: '#aca498', '-': 'var(--oh-line)',
};
const base = 'space-y-4 text-sm leading-relaxed text-[var(--oh-muted)] sm:text-[15px]';
const head = 'text-left font-medium text-[var(--oh-text)]';
const grid = 'w-full text-left text-xs tabular-nums sm:text-[15px]';
const line = 'border-b border-[var(--oh-line)]';
const total = (p: PacePerson) => p.segments.reduce((n, s) => n + s.count, 0);
const all = pacePeople.reduce((n, p) => n + total(p), 0);

function clock(seconds: number) {
  const s = Math.round(seconds);
  return [Math.floor(s / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':');
}
function interval(person: PacePerson, index: number) {
  const start = person.start + index * 5;
  return clock(start) + '–' + clock(start + 5);
}

export function PaceWindows({ person }: { person: PacePerson }) {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  return (
    <div className={base}>
      <p>{isCN
        ? '我先把手表信号和活动记录对齐。12 次采集中，最先对齐的是 4 人各 1 次的记录。我按现场指令暂时标出普通走和快走，把静坐、坐姿恢复和自由活动归为背景。'
        : 'I aligned the watch signals with the activity logs. Four of the 12 sessions were ready first, one per person. I used the instructions as provisional pace labels and grouped sitting, seated recovery and other activity as background.'}</p>
      <p>{isCN
        ? '每段开头和结尾各留出 15 秒，避开动作切换。剩下的信号每 5 秒切一窗，互不重叠，遇到缺失或时间不连续就舍弃该窗。'
        : 'I left out 15 seconds at each end of every phase, then split the rest into non-overlapping five-second windows. I rejected windows with gaps or clock jumps.'}</p>
      <figure className="py-1">
        <figcaption className={head}>{isCN ? '两种模型用的是同一段手腕角速度' : 'Both models use the same wrist rotation signal'}</figcaption>
        <div className="mt-3 grid h-9 grid-cols-[1fr_8fr_1fr] gap-0.5 overflow-hidden rounded bg-[var(--oh-raise)]" aria-hidden="true">
          <span /><span className="flex items-center justify-center bg-[var(--oh-accent)] text-sm font-medium text-black">{isCN ? '中间 4 秒 · 每轴 120 个点' : 'Middle 4 s · 120 points per axis'}</span><span />
        </div>
        <div className="mt-1 flex justify-between text-xs tabular-nums"><span>0 s</span><span>5 s</span></div>
        <p className="mt-2">{isCN ? '我把三轴陀螺仪信号从每秒 32 个点重采样到 30 个点，去掉窗口两端各半秒。加速度和心率不参与这次跨人分类。' : 'I resampled each gyroscope axis from 32 to 30 Hz and trimmed half a second from each end. This comparison used neither acceleration nor heart rate.'}</p>
      </figure>
      <table className={grid}>
        <caption className={head}>{isCN ? `受试者 ${person.id} · ${total(person)} 个有效窗口，四人共 ${all} 个` : `Participant ${person.id} · ${total(person)} of ${all} scored windows`}</caption>
        <thead><tr className={line}>
          <th className="py-2 font-normal">{isCN ? '采集顺序' : 'Phase'}</th>
          <th className="font-normal">{isCN ? '分类标注' : 'Label'}</th>
          <th className="text-right font-normal">{isCN ? '窗口数' : 'Windows'}</th>
        </tr></thead>
        <tbody>{person.segments.map(({ count, index }, i) => (
          <tr key={index} className={line}>
            <td className="py-2">{phases[i][lang]}</td>
            <td>{labels[person.reference[index]][lang]}</td>
            <td className="text-right text-[var(--oh-text)]">{count}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}


export function PaceFeatures({ person }: { person: PacePerson }) {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  const walks = person.segments.filter((s): s is typeof s & { std: number[] } => !!s.std);
  const peak = Math.max(...walks.flatMap(s => s.std));
  return (
    <div className={base}>
      <p>{isCN
        ? '我给两种模型输入完全相同的 4 秒波形，比较两种提取特征的方法。'
        : 'I used the same four seconds of wrist motion to compare two ways of extracting features.'}</p>
      <div className="grid gap-4 border-y border-[var(--oh-line-strong)] py-4 sm:grid-cols-2 sm:gap-10">
        <div>
          <h6 className={head}>{isCN ? '随机森林 · 72 项手工特征' : 'Random forest · 72 engineered features'}</h6>
          <p className="mt-1">{isCN
            ? '我从三轴角速度和合成幅值中，各算出 18 个数，包括波动幅度、主频和不同频段的能量占比。'
            : 'I computed 18 values for each axis and the magnitude, including spread, dominant frequency and the share of energy in each frequency band.'}</p>
        </div>
        <div>
          <h6 className={head}>{isCN ? 'HART · 3,600 维预训练特征' : 'HART · 3,600 pretrained features'}</h6>
          <p className="mt-1">{isCN
            ? '我固定了预训练编码器的参数，分别输入三个轴的波形，再把三组特征拼起来，用这些小样本训练逻辑回归分类器。'
            : 'I kept the pretrained encoder frozen, encoded each axis separately and combined the three outputs. Only the logistic regression classifier was trained on these examples.'}</p>
        </div>
      </div>
      <p className={head}>{isCN ? '看一个具体特征：手腕转动的波动幅度' : 'One feature: variation in wrist rotation'}</p>
      <p>{isCN ? '每段步行取中间一个有效窗口，对比三轴角速度的标准差。条越长，波动越大。' : 'Compare the standard deviation on each axis for a middle window from each walk. Longer bars mean more variation.'}</p>
      <table className={grid + ' table-fixed'}>
        <thead><tr className={line}>
          <th className="w-[18%] pb-2 font-normal">°/s</th>
          {person.segments.map((s,i) => s.std && (
            <th key={i} className="pb-2 text-right font-normal">{phases[i][lang]}<br />{clock(person.start + s.index * 5)}</th>
          ))}
        </tr></thead>
        <tbody>{['X','Y','Z'].map((axis, i) => (
          <tr key={axis} className={line}>
            <th scope="row" className="font-normal">{axis}</th>
            {walks.map(({ std, index }) => (
              <td key={index} className="py-2 pl-2 text-right">
                {std[i].toFixed(1)}
                <div aria-hidden="true" className="mt-1 h-1 rounded-full bg-[var(--oh-line-strong)]">
                  <div className="h-full rounded-full" style={{ width: (100 * std[i] / peak) + '%', background: colors[person.reference[index]] }} />
                </div>
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
      <p className="text-xs text-[var(--oh-faint)] sm:text-sm">{isCN ? '时间为窗口相对实验起点的开始时间，取整到秒。下一步用同一批窗口比较预测。' : 'Window start times are relative to the session start, rounded to the nearest second. The same windows appear in the next step.'}</p>
    </div>
  );
}


function errorCount(person: PacePerson, model: 'rf' | 'hart') {
  return [...person[model]].filter((c, i) => c !== person.reference[i]).length;
}

export function PacePredictions({ person }: { person: PacePerson }) {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  const count = total(person);
  return (
    <div className={base}>
      <p>{isCN
        ? `我用另外三人的 ${all - count} 个窗口训练两种分类器，再让它们预测受试者 ${person.id} 的 ${count} 个窗口。模型只看运动信号，看不到受试者编号、动作顺序或时间。四人轮流作为测试者。`
        : `I trained both classifiers on ${all - count} windows from three people and tested them on the ${count} windows from participant ${person.id}. Neither model saw identity, time or activity order. Each person took a turn as the test participant.`}</p>
      <table className={grid}>
        <caption className={'pb-2 ' + head}>{isCN ? '每段取一个中间窗口，橙色标出误判。' : 'One middle window per phase. Errors are in orange.'}</caption>
        <thead><tr className={line}>
          {[isCN ? '活动与时间' : 'Phase', isCN ? '参考标注' : 'Label', isCN ? '随机森林' : 'RF', 'HART'].map(x =>
            <th key={x} scope="col" className="pb-2 font-normal">{x}</th>)}
        </tr></thead>
        <tbody>{person.segments.map(({index},i) => (
          <tr key={index} className={line}>
            <td className="py-2 pr-1">{phases[i][lang]}<span className="block text-xs text-[var(--oh-faint)] md:ml-3 md:inline">{interval(person,index)}</span></td>
            {[person.reference,person.rf,person.hart].map((row,j) => (
              <td key={j} className={'pr-1 ' + (row[index] !== person.reference[index] ? 'font-medium text-[var(--oh-accent)]' : '')}>
                {labels[row[index]][lang]}{row[index] !== person.reference[index] && <span aria-label={isCN ? '误判' : 'error'}> ×</span>}
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
      <p>{isCN
        ? `看这位受试者的全部 ${count} 个窗口，随机森林判对 ${count - errorCount(person,'rf')} 个，HART 判对 ${count - errorCount(person,'hart')} 个。下一页把四人的结果放在一起，看看两种步速在哪些地方容易混淆。`
        : `Across this person’s ${count} windows, the random forest got ${count - errorCount(person,'rf')} right and HART got ${count - errorCount(person,'hart')} right. The next step pools all four people’s predictions.`}</p>
    </div>
  );
}


function runs(row: string) {
  return row.match(/(.)\1*/g) ?? [];
}

export function PaceTimeline({ person }: { person: PacePerson }) {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  const {reference, rf, hart} = person;
  const [cursor, move] = useState(() => person.segments[1].index);
  const rows = [reference, rf, hart];
  const names = isCN ? ['参考标注', '随机森林', 'HART'] : ['Reference', 'RF', 'HART'];
  return (
    <div className={base}>
      <p>{isCN
        ? '沿着同一条时间轴，比较两次快走和中间的坐姿恢复。深色空隙是剔除的切换期或缺测窗口，不代表静止。'
        : 'Compare the two brisk walks and the seated recovery between them. Gaps mark unscored transitions or missing windows, not rest.'}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm">
        {['n','b','r','-'].map(k => <span key={k} className="inline-flex items-center gap-1.5">
          <i className="size-2.5 rounded-sm" style={{ background: colors[k] }} />{labels[k][lang]}
        </span>)}
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white" style={{ left: ((cursor + .5) / reference.length * 100) + '%' }} />
        {rows.map((row,j) => (
          <div key={j} className="mb-3">
            <div className="flex justify-between text-xs sm:text-sm">
              <span>{names[j]}</span>
              <span className={row[cursor] === reference[cursor] ? '' : 'text-[var(--oh-accent)]'}>{labels[row[cursor]][lang]}{row[cursor] !== reference[cursor] && ' ×'}</span>
            </div>
            <div className="mt-1 flex h-6 overflow-hidden rounded-sm" aria-hidden="true">
              {runs(row).map((run,i) => <span key={i} style={{ flex: run.length, background: colors[run[0]] }} />)}
            </div>
          </div>
        ))}
      </div>
      <div>
        <input type="range" min={0} max={reference.length-1} value={cursor}
          aria-label={isCN ? '逐窗查看预测' : 'Inspect each prediction'}
          aria-valuetext={interval(person,cursor)}
          className="block h-8 w-full cursor-pointer accent-[var(--oh-accent)]"
          onChange={e => move(e.target.valueAsNumber)} />
        <div className="flex justify-between text-xs tabular-nums">
          <span>{clock(person.start)}</span>
          <span className="text-[var(--oh-text)]" aria-live="polite">{interval(person,cursor)}</span>
          <span>{clock(person.start+reference.length*5)}</span>
        </div>
      </div>
      <p>{isCN ? '拖动滑块，逐个查看 5 秒窗口。下方可直接跳到各段中间的示例。' : 'Drag to inspect each five-second window or jump to the examples from each phase.'}</p>
      <div className="flex flex-wrap gap-2">
        {person.segments.map(({index},i) => (
          <button type="button" key={index} onClick={() => move(index)}
            className={'min-h-10 cursor-pointer rounded-md border px-2.5 !text-sm hover:text-[var(--oh-text)] ' + (cursor === index ? 'border-[var(--oh-accent)] text-[var(--oh-accent)]' : 'border-[var(--oh-line-strong)]')}>
            {phases[i][lang]}
          </button>
        ))}
      </div>
    </div>
  );
}


export function ReplayWindows() {
  const { isCN } = useLanguage();
  return (
    <figure className="py-2 text-sm text-[var(--oh-muted)]">
      <figcaption className={head}>{isCN ? '只看普通走：29 个评分窗口里，只有第 5、6 个判对了。' : 'Normal walking: only windows 5 and 6 of 29 were correct.'}</figcaption>
      <div className="my-2 flex h-6 gap-0.5" aria-hidden="true">
        {[...replayPredictions].map((v,i) => <span key={i} className="flex-1 rounded-sm" style={{background:colors[v]}} />)}
      </div>
      <p>{isCN ? '每格 5 秒。蓝色为普通走，橙色为误判成快走。下方原图还包含未参与评分的过渡时段。' : 'Each block is five seconds. Blue is correct, orange is misclassified as brisk. The full plot also includes unscored transitions.'}</p>
    </figure>
  );
}
