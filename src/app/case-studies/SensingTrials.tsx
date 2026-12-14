'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LocalizedContent } from '../i18n/LocalizedContent';
import { oasisTranslations } from '../i18n/caseStudyTranslations';
import { PaceFeatures, PacePredictions, PaceTimeline, PaceWindows, ReplayWindows } from './PaceAnalysis';
import { pacePeople } from './paceWindows';
import { CalibrationResults, PaceReference, StopComparison, TimeAlignment } from './CalibrationAnalysis';

const trials = [
  {
    stage: ['第一次采集', 'First recording'],
    title: ['跑通数据，识别走、跑和日常活动', 'Testing the pipeline: walking, running and everyday activity'],
    summary: [
      '第一轮实验，我主要想跑通从数据输入、预处理、特征提取到活动分类和结果输出的完整流程。我用标注好的手腕 IMU 数据训练随机森林，区分步行、跑步和日常活动。每轮用两人的数据训练，留出另一人测试。',
      'My first goal was to run the full pipeline, from data input and preprocessing to feature extraction, classification and output. I trained a random forest on labelled wrist IMU data to recognise walking, running and everyday activity. Each time, I trained on two people and tested on the third.',
    ],
    sample: ['3 人 · 每人采集 1 次 · 每次约 12 分钟', '3 people · 1 session each · ~12 min per session'],
  },
  {
    stage: ['第二次采集', 'Second recording'],
    title: ['跨人、跨天、更难的识别任务', 'A harder task: recognising activity across people and days'],
    summary: [
      '上一轮实验中，模型识别准确率异常的高。所以第二轮，我决定用更难的识别任务：细微差别的运动、跨人、跨天，模型还能认准吗？所以第二轮采集，我把步行细分为普通走和快走，让参与者在不同日期重复采集。',
      'The model’s accuracy was unusually high in the previous experiment. For the second round, I set a harder task: could the model still distinguish subtle differences in movement across people and days? I split walking into normal and brisk paces and asked participants to repeat the sessions on different days.',
    ],
    sample: ['5 人 · 共采集 12 次 · 每次约 24 分钟', '5 people · 12 sessions · ~24 min each'],
  },
  {
    stage: ['复用第二轮数据', 'Reusing the second dataset'],
    title: ['建立当天参照，找出运动停止点', 'Using a daily reference to pinpoint when exercise stops'],
    summary: [
      '第二轮实验里，在跨天条件下，模型把一位受试者的慢走，几乎全错判成了快走。我开始想，能不能先让模型熟悉这个人当天运动的特征？让模型分清两种步速，找准快走结束的那一刻，给后面的心率恢复分析一个准确的起点。',
      'In a cross-day test in the second experiment, the model mistook almost every segment of one participant’s slower walk for brisk walking. I wondered if the model could first learn how that person moved that day. Could it then tell the two paces apart and pinpoint the end of each brisk walk so I could measure heart rate recovery from the right moment?',
    ],
    sample: ['12 次记录 · 每次用 60 秒普通走建立参照', '12 sessions · 60 s of normal walking as a daily reference'],
  },
];

type Caption = [string, string];

type StudyChart = {
  tab: Caption;
  title: Caption;
  participants?: boolean;
} & ({
  kind: 'features' | 'predictions' | 'pace-windows' | 'pace-features' | 'pace-predictions' | 'pace-timeline' | 'calibration' | 'calibration-results' | 'alignment' | 'stop-detection';
} | {
  kind?: 'windows' | 'fusion' | 'pace-raw' | 'pace-replay';
  src: string;
  size: number[];
  intro: Caption;
  finding?: Caption;
  reading?: Caption;
});

const activityNames = {
  walking: ['步行', 'Walking'],
  running: ['跑步', 'Running'],
  background: ['日常活动', 'Daily activity'],
} as const;

// XYZ standard deviations (acceleration in mG, angular velocity in °/s).
// windows_features.csv and predictions.csv joined by window_id. Times start at
// the first labelled segment. For each participant use the same walk/run pair
// and the second scored window in segment 6. Daily totals cover segments 3 and 6.
const participants = [
  {
    id: '01', duration: '11:59', testCount: 129,
    windows: [
      { time: '01:49–01:54', std: [245.2, 120.7, 106.7, 78.2, 47.5, 98.1], label: 'walking', prediction: 'walking' },
      { time: '02:04–02:09', std: [999.7, 1341.0, 179.6, 90.8, 113.7, 98.0], label: 'running', prediction: 'running' },
    ],
    daily: { time: '10:09–10:14', label: 'background', prediction: 'walking', total: 40 },
    errors: {
      segment: 6, label: 'background', prediction: 'walking',
      times: ['10:09–10:14', '10:14–10:19', '10:19–10:24', '10:24–10:29', '11:14–11:19'],
    },
  },
  {
    id: '02', duration: '12:08', testCount: 110,
    windows: [
      { time: '01:50–01:55', std: [326.8, 236.0, 193.8, 142.8, 74.6, 197.9], label: 'walking', prediction: 'walking' },
      { time: '02:05–02:10', std: [748.5, 997.2, 356.3, 102.6, 118.2, 218.8], label: 'running', prediction: 'running' },
    ],
    daily: { time: '10:20–10:25', label: 'background', prediction: 'background', total: 19 },
    errors: {
      segment: 4, label: 'walking', prediction: 'background',
      times: ['06:05–06:10'],
    },
  },
  {
    id: '03', duration: '11:59', testCount: 123,
    windows: [
      { time: '01:54–01:59', std: [179.3, 70.3, 94.8, 37.3, 34.6, 89.9], label: 'walking', prediction: 'walking' },
      { time: '02:09–02:14', std: [1380.4, 1010.5, 314.5, 121.4, 68.2, 131.1], label: 'running', prediction: 'running' },
    ],
    daily: { time: '10:19–10:24', label: 'background', prediction: 'background', total: 33 },
    errors: {
      segment: 1, label: 'walking', prediction: 'background',
      times: ['00:19–00:24'],
    },
  },
] as const;

type Participant = typeof participants[number];

const secondRecording = [
  {
    tab: ['连续片段', 'Excerpt'],
    src: 'sensing-second-window.png?v=six-axis-2',
    size: [2400, 2400],
    title: ['六轴运动信号、心率与腕温', 'Six-axis motion, heart rate and wrist temperature'],
    intro: [
      '00:00–10:30 · 这段记录的加速度和陀螺仪六轴信号连续。切换到全程原图可查看呼吸率等其他信号。',
      '00:00–10:30 · All six motion axes are continuous here. The full recording includes respiration and other signals.',
    ],
  },
  {
    tab: ['全程原图', 'Full chart'],
    src: 'sensing-second.png?v=six-axis-2',
    size: [1920, 3480],
    title: ['六轴与全部生理信号', 'Motion and physiological signals'],
    intro: [
      '原始采集记录示例，保留了采样缺口。图中的生理信号用于对照，动作分类用到的信号见各项分析。',
      'One complete recording with the original gaps preserved. The analysis for each model specifies which signals it used.',
    ],
  },
] satisfies StudyChart[];

const studies: StudyChart[][] = [
  [
    {
      tab: ['原始数据', 'Raw data'],
      src: 'sensing-first-full',
      participants: true,
      size: [2890, 4930],
      title: ['六轴与全部生理信号', 'Motion and physiological signals'],
      intro: [
        '每人采集一次，约 12 分钟。上方是手表加速度计和陀螺仪的六轴信号，按批次显示均值和范围。下方保留同期的生理记录，第一轮随机森林只使用运动信号。',
        'Each person recorded one session of about 12 minutes. The top six traces show the mean and range of each accelerometer and gyroscope batch. The charts below show the accompanying physiological data. The baseline random forest used only motion signals.',
      ],
    },
    {
      tab: ['预处理与切窗', 'Preprocessing & windowing'],
      kind: 'windows',
      src: 'sensing-first-trace',
      participants: true,
      size: [2400, 2400],
      title: ['从连续片段到 5 秒窗口', 'From continuous signals to five-second windows'],
      intro: [
        '我把手腕信号和活动标注按时间对齐，排除动作切换和采样中断附近的片段，再把连续信号切成互不重叠的 5 秒窗口。下面是第一次从步行切换到跑步前后，分别保留下来的最后一个步行窗口和第一个跑步窗口。',
        'I aligned the wrist signals with the activity labels, excluded intervals near transitions and gaps, then split the remaining signals into non-overlapping five-second windows. Here are the last walking window and the first running window around the first transition.',
      ],
    },
    {
      tab: ['提取特征', 'Feature extraction'],
      kind: 'features',
      participants: true,
      title: ['把每个 5 秒窗口变成 48 个数', 'From five seconds of motion to 48 features'],
    },
    {
      tab: ['训练与逐窗预测', 'Training & prediction'],
      kind: 'predictions',
      participants: true,
      title: ['用两人的数据训练，预测第三人的活动', 'Train on two people, predict the third person’s activity'],
    },
    {
      tab: ['混淆矩阵', 'Matrices'],
      src: 'sensing-walk-run-matrix.png',
      size: [2550, 765],
      title: ['图 4-4 · 三位参与者的跨人识别结果', 'Fig. 4-4 · Classification on three held-out participants'],
      intro: [
        '三位参与者分别保留了 129、110 和 123 个窗口。每轮我用两人的标注窗口训练随机森林，再用另一人的窗口测试。三人各做一次测试者，得到下面三张混淆矩阵。',
        'The three participants contributed 129, 110 and 123 windows. I trained the random forest on two people’s labelled windows and tested it on the third. Each person took a turn as the test participant, producing the three matrices below.',
      ],
      finding: [
        '模型正确识别了 362 个窗口中的 355 个，总体准确率为 98.07%，三折测试的平均 Macro-F1 为 97.96%。',
        'The model got 355 of 362 windows right: 98.07% overall accuracy and a mean macro-F1 of 97.96% across the three folds.',
      ],
      reading: [
        '每张图对应一位测试者。行是活动标注，列是预测结果，对角线上是认对的窗口数。三张图中间一行分别有 45、47、45 个跑步窗口，模型全部认对了。',
        'Each matrix shows one test participant. Rows are the reference labels and columns are predictions. Correct predictions fall on the diagonal. The model recognised every run window in the middle rows: 45, 47 and 45.',
      ],
    },
    {
      tab: ['预测时间线', 'Timeline'],
      src: 'sensing-walk-run-timeline.png',
      size: [2040, 1326],
      title: ['图 4-6 · 逐窗预测和七次误判', 'Fig. 4-6 · Window predictions and seven errors'],
      intro: [
        '每位参与者的上排是采集时的活动标注，下排是模型的逐窗预测。红线标出误判，空白处是没有参与评分的时段。',
        'For each person, the upper row shows provisional labels and the lower row shows predictions. Blue is walking, green is running and purple is background activity. Red bars mark errors. Gaps were excluded from scoring.',
      ],
      finding: [
        '7 次误判都发生在步行和日常活动之间，其中 4 次集中在第一位参与者连续的 20 秒里。',
        'All seven errors involved walking and background activity. Four occurred in a single 20-second stretch for the first person.',
      ],
      reading: [
        '走和跑的手腕动作差别很大，这让我想换个更难的问题：同样是走路，只改变步速，模型还能认准吗？',
        'Walking and running look quite different at the wrist. I wanted a harder test: if only the pace changed, could the model still tell the two apart?',
      ],
    },
    {
      tab: ['模型融合', 'Fusion'],
      kind: 'fusion',
      src: 'sensing-hart-comparison.png',
      size: [1925, 936],
      title: ['图 4-11 · 预训练模型能减少哪些误判？', 'Fig. 4-11 · Which errors could a pretrained model correct?'],
      intro: [
        '我还试着把基于预训练模型 HART 的分类结果和随机森林的预测结合起来。下图按测试者对比三种方案的 Macro-F1：灰蓝色是随机森林，棕色是基于 HART 特征的分类器，绿色是两者融合的结果。',
        'I combined the predictions from a classifier using pretrained HART features with those of the random forest. The chart compares macro-F1 for each test participant: random forest in slate blue, the HART classifier in brown and their combined predictions in green.',
      ],
      finding: [
        '在同样的 362 个测试窗口中，误判从 7 个减少到 3 个，准确率达到 99.17%。',
        'Across the same 362 test windows, errors fell from seven to three and overall accuracy reached 99.17%.',
      ],
      reading: [
        '不过，纠正的 4 个窗口都来自同一个人的同一段日常活动。这让我想进一步看看，换个人、换一天，模型还能不能分清普通走和快走。',
        'All four corrections came from the same stretch of everyday activity for one person. Would the model distinguish normal from brisk walking for someone new or on a different day?',
      ],
    },
  ],
  [
    {
      tab: ['原始数据', 'Raw data'],
      kind: 'pace-raw',
      src: secondRecording[1].src,
      size: secondRecording[1].size,
      title: ['只改变步速，手表还能分清吗？', 'Can the watch tell two walking paces apart?'],
      intro: [
        '第一次实验里，走和跑的手腕动作差别很大。这次我让 5 位参与者按各自习惯普通走、快走，共采集 12 次。每次约 24 分钟，两段快走后各坐着休息 4 分钟，方便比较同一个人的两次心率恢复。',
        'Walking and running looked very different at the wrist. This time, five people walked at their own normal and brisk paces over 12 sessions of about 24 minutes each. Four minutes of seated rest after each brisk walk let me compare two recoveries within one person.',
      ],
    },
    {
      tab: ['预处理与切窗', 'Preprocessing & windowing'],
      kind: 'pace-windows',
      title: ['从 12 次采集到首批 942 个可用窗口', 'From 12 sessions to the first 942 usable windows'],
    },
    {
      tab: ['提取特征', 'Feature extraction'],
      kind: 'pace-features',
      title: ['同一段波形，两种提取特征的方法', 'Two ways to represent the same signal'],
    },
    {
      tab: ['训练与逐窗预测', 'Training & prediction'],
      kind: 'pace-predictions',
      title: ['用三人的数据训练，预测第四人的步速', 'Train on three people and test on a fourth'],
    },
    {
      tab: ['混淆矩阵', 'Confusion matrices'],
      src: 'sensing-pace-matrix.png',
      size: [2398, 1242],
      title: ['跨人测试：普通走和快走混淆了多少次？', 'How often did each model confuse the two paces?'],
      intro: [
        '四个人共 942 个窗口，其中普通走 117 个、快走 244 个、背景 581 个。合并四轮留出预测后，随机森林的 Macro-F1 为 79.35%，冻结 HART 编码器、用小样本训练分类头的方案为 89.44%。',
        'The four participants contributed 117 normal, 244 brisk and 581 background windows. Across all 942 held-out predictions, macro-F1 was 79.35% for the random forest and 89.44% for a classifier trained on frozen HART features.',
      ],
      finding: [
        '随机森林把两种步速混淆了 59 次，HART 分类器混淆了 25 次。',
        'The random forest confused the two paces 59 times, versus 25 for the HART classifier.',
      ],
      reading: [
        '图中“步行”指普通走。行是参考标注，列是模型预测。左图有 16 个普通走被判为快走，43 个快走被判为普通走；右图分别是 9 个和 16 个。这里统计的只是两种步速间的误判。',
        'Rows are reference labels and columns are predictions, ordered background, normal and brisk. The random forest confused normal with brisk 16 times and brisk with normal 43 times. For HART the counts were 9 and 16. These counts exclude errors involving background.',
      ],
    },
    {
      tab: ['预测时间线', 'Timeline'],
      kind: 'pace-timeline',
      title: ['把预测放回运动发生的时间里', 'Compare predictions against the activity log'],
    },
    {
      tab: ['跨天回放', 'Later day'],
      kind: 'pace-replay',
      src: 'sensing-pace-replay.png',
      size: [2250, 1500],
      title: ['同一个人换一天走，模型还能认准吗？', 'What changed on a different day?'],
      intro: [
        '我另做了一次跨天回放。用 4 人的 8 次记录训练随机森林，其中包括受试者 06 此前两次的记录。回放他第三次采集的数据时，我先隐藏活动标注和动作顺序，保存预测后再揭开标注评分。',
        'In a separate replay I trained a random forest on eight sessions from four people, including two earlier sessions from participant 06. I hid the activity labels and sequence for their third session and saved the predictions before revealing the labels.',
      ],
      finding: [
        '只用运动信号时，216 个评分窗口的准确率是 87.50%。静息和快走都判对了，普通走却有 27 个窗口被判成快走。',
        'With motion alone the model was 87.50% accurate across 216 scored windows. It got every resting and brisk window right but mistook 27 normal windows for brisk walking.',
      ],
      reading: [
        '对照第一行的标注和第三行的预测，可以看到随机森林在哪些时段把普通走判成了快走。后来，我又用同一批跨天数据对比了随机森林和 HART 分类器。没做个人校准时，两者的表现几乎持平。于是我在实验 03 里试着用 60 秒普通走，让模型熟悉这个人当天的走路节奏。',
        'Compare the labels in the first row with the predictions in the third to see when the random forest mistook normal walking for brisk walking. In a separate comparison on the same set of later-day windows, the random forest and the HART classifier nearly tied without personal calibration. In Study 03, I tried using 60 seconds of normal walking to learn each person’s pace that day.',
      ],
    },
  ],
  [
    {
      kind: 'alignment',
      tab: ['数据集优化', 'Dataset refinement'],
      title: ['从识别普通走和快走，到自动判断快走结束的时刻', 'From distinguishing walking speeds to detecting when a brisk walk ends'],
    },
    {
      kind: 'calibration',
      tab: ['建立当天参照', 'Daily reference'],
      title: ['用 60 秒普通走，建立当天参照', 'Use 60 seconds of normal walking as a reference for the day'],
    },
    {
      kind: 'calibration-results',
      tab: ['跨人、跨天验证', 'Across people and days'],
      title: ['建立当天参照后，换人、换天还能提高运动识别率吗？', 'Does a daily reference improve activity recognition across people and days?'],
    },
    {
      kind: 'stop-detection',
      tab: ['停止点检测', 'Stop detection'],
      title: ['在活动识别的基础上，自动检测运动停止的时刻', 'From activity recognition to automatically detecting when exercise ends'],
    },
  ],
];

function WindowExamples({ participant }: { participant: Participant }) {
  const { isCN } = useLanguage();
  return (
    <div className="mt-3">
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-[var(--oh-faint)]">
          <tr className="border-b border-[var(--oh-line-strong)]">
            <th scope="col" className="pb-2 font-normal">{isCN ? '窗口（分:秒）' : 'Time (m:ss)'}</th>
            <th scope="col" className="px-2 pb-2 font-normal">{isCN ? '时长' : 'Duration'}</th>
            <th scope="col" className="pb-2 text-right font-normal whitespace-nowrap">{isCN ? '参考标注' : 'Label'}</th>
          </tr>
        </thead>
        <tbody>
          {participant.windows.map(({ time, label }) => (
            <tr key={time} className="border-b border-[var(--oh-line)]">
              <td className="py-2 whitespace-nowrap">{time}</td>
              <td className="px-2">{isCN ? '5 秒' : '5 s'}</td>
              <td className="text-right text-[var(--oh-accent)]">{activityNames[label][isCN ? 0 : 1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-[var(--oh-faint)] sm:text-sm">{isCN
        ? '两个窗口之间的 10 秒是走跑切换期，不计入评分。下图斜线标出加速度采样缺口。'
        : 'The ten seconds between these windows were excluded from scoring. Hatching below marks gaps in the accelerometer data.'}</p>
    </div>
  );
}

function FeatureExamples({ participant }: { participant: Participant }) {
  const { isCN } = useLanguage();
  const pair = participant.windows;
  const axisNames = ['X', 'Y', 'Z'];
  return (
    <div className="space-y-4 text-sm leading-relaxed text-[var(--oh-muted)] sm:text-[15px]">
      <p>{isCN
        ? '加速度和角速度各有 X、Y、Z 三个分量，再各算一个合成幅值，共 8 路信号。每路计算均值、标准差、中位数、第 10 和第 90 百分位数、四分位距，得到 8 × 6 = 48 项特征。'
        : 'Acceleration and angular velocity each have three axes and a magnitude. For each of these eight signals I calculated the mean, standard deviation, median, 10th and 90th percentiles, and interquartile range: 8 × 6 = 48 features.'}</p>
      <table className="w-full table-fixed text-left text-xs tabular-nums sm:text-[15px]">
        <caption className="pb-3 text-left font-medium text-[var(--oh-text)]">{isCN
          ? '沿用上一步的两个窗口，对比六个轴的标准差。数值越大，波动越大。'
          : 'Six of the 48 features for the same two windows. A larger standard deviation means more variation.'}</caption>
        <thead className="text-[var(--oh-faint)]">
          <tr>
            <th scope="col" className="w-[25%] pb-2 font-normal">{isCN ? '标准差' : 'Std. dev.'}</th>
            {pair.map(w => (
              <th key={w.time} scope="col" className="pb-2 text-right font-normal">
                {activityNames[w.label][isCN ? 0 : 1]}<br />{w.time}
              </th>
            ))}
          </tr>
        </thead>
        {[(isCN ? '加速度' : 'Acceleration') + ' · mG', (isCN ? '角速度' : 'Angular velocity') + ' · °/s'].map((sensor, group) => {
          const start = group * 3;
          const peak = Math.max(...pair.flatMap(w => w.std.slice(start, start + 3)));
          return (
            <tbody key={sensor} className="border-t border-[var(--oh-line-strong)]">
              <tr><th colSpan={3} scope="rowgroup" className="pt-2 font-medium">{sensor}</th></tr>
              {axisNames.map((axis, i) => (
                <tr key={axis}>
                  <th scope="row" className="py-2 font-normal">{axis}</th>
                  {pair.map(w => {
                    const value = w.std[start + i];
                    return (
                      <td key={w.time} className="py-1 pl-2 text-right text-[var(--oh-text)]">
                        {value.toFixed(1)}
                        <div aria-hidden="true" className="mt-1 h-1 rounded-full bg-[var(--oh-line)]">
                          <div className="h-full rounded-full bg-[var(--oh-accent)]" style={{ width: (value / peak * 100) + '%' }} />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          );
        })}
      </table>
      <p className="text-xs text-[var(--oh-faint)] sm:text-sm">{isCN
        ? '两种传感器的单位不同，条形长度只在同一组内比较。下一步，随机森林会用全部 48 项特征判断活动类型。'
        : 'The units differ, so compare bars only within each sensor group. The random forest uses all 48 features in the next step.'}</p>
    </div>
  );
}

function PredictionExamples({ participant }: { participant: Participant }) {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  const training = participants.filter(p => p.id !== participant.id);
  const trainCount = training.reduce((total, p) => total + p.testCount, 0);
  const { id, testCount, windows, daily, errors } = participant;
  const dailyErrors = errors.label === 'background' ? errors.times.length : 0;
  const examples = [
    { ...windows[0], segment: 1 },
    { ...windows[1], segment: 2 },
    { ...daily, segment: 6 },
  ];
  return (
    <div className="space-y-5 text-sm leading-relaxed text-[var(--oh-muted)] sm:text-[15px]">
      <p>{isCN
        ? `我用受试者 ${training[0].id} 和 ${training[1].id} 的 ${trainCount} 个已标注窗口训练随机森林。接着，模型根据受试者 ${id} 每个 5 秒窗口的 48 项特征，预测这一段在做什么。预测完成后，我再对照活动标注检查结果。`
        : `I trained the random forest on ${trainCount} labelled windows from participants ${training[0].id} and ${training[1].id}. For each five-second window from participant ${id}, the model used 48 features to predict the activity. I then compared the predictions with the reference labels.`}</p>
      <table className="w-full text-left text-xs tabular-nums sm:text-[15px]">
        <caption className="pb-2 text-left font-medium text-[var(--oh-text)]">{isCN ? '步行、跑步沿用上一步的窗口。日常活动取第 6 段的第二个有效窗口。' : 'The same walking and running windows, plus the second scored window of daily activity in segment 6.'}</caption>
        <thead className="text-[var(--oh-faint)]">
          <tr className="border-b border-[var(--oh-line-strong)]">
            <th scope="col" className="py-2 font-normal">{isCN ? '5 秒窗口' : '5 s window'}</th>
            <th scope="col" className="px-1 font-normal">{isCN ? '参考标注' : 'Label'}</th>
            <th scope="col" className="px-1 font-normal">{isCN ? '模型预测' : 'Prediction'}</th>
            <th scope="col" className="text-right font-normal">{isCN ? '对照结果' : 'Result'}</th>
          </tr>
        </thead>
        <tbody>
          {examples.map(({ time, prediction, label, segment }) => {
            const matched = prediction === label;
            return (
              <tr key={time} className={'border-b border-[var(--oh-line)] ' + (matched ? '' : 'bg-[var(--oh-raise)]')}>
                <td className="py-2 whitespace-nowrap">
                  <span className="block text-xs text-[var(--oh-faint)] sm:mr-3 sm:inline">{isCN ? `第 ${segment} 段` : `Segment ${segment}`}</span>
                  <span>{time}</span>
                </td>
                <td className="px-1 text-[var(--oh-text)]">{activityNames[label][lang]}</td>
                <td className={'px-1 ' + (matched ? '' : 'font-medium text-[var(--oh-accent)]')}>{activityNames[prediction][lang]}</td>
                <td className={'text-right ' + (matched ? '' : 'text-[var(--oh-accent)]')}>
                  {matched ? (isCN ? '正确' : 'Match') : (isCN ? '误判' : 'Error')}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-[var(--oh-text)]">{dailyErrors
        ? (isCN
          ? `两段日常活动共 ${daily.total} 个窗口，模型认对了 ${daily.total - dailyErrors} 个，另有 ${dailyErrors} 个被误判为步行，都出现在第 6 段。`
          : `Of ${daily.total} daily activity windows, ${daily.total - dailyErrors} were classified correctly. The other ${dailyErrors} were misclassified as walking, all in segment 6.`)
        : (isCN
          ? `两段日常活动共 ${daily.total} 个窗口，模型全部识别正确。`
          : `The model correctly identified all ${daily.total} windows across both daily activity segments.`)}</p>
      <p>{isCN
        ? `受试者 ${id} 的 ${testCount} 个窗口中，模型正确识别了 ${testCount - errors.times.length} 个。将全部窗口按参考标注分行、按模型预测分列，统计每格的窗口数，就得到下一页的混淆矩阵。`
        : `The model classified ${testCount - errors.times.length} of ${testCount} windows correctly for participant ${id}. Counting each window by its reference label (row) and prediction (column) gives the confusion matrix in the next tab.`}</p>
      <details key={id} className="border-t border-[var(--oh-line)] text-sm">
        <summary className="cursor-pointer py-3 text-[var(--oh-muted)] hover:text-[var(--oh-text)]">
          {isCN
            ? `查看全部误判 · 第 ${errors.segment} 段，共 ${errors.times.length} 个窗口`
            : `View all errors · Segment ${errors.segment} · ${errors.times.length} ${errors.times.length === 1 ? 'window' : 'windows'}`}
        </summary>
        <p>{isCN
          ? `第 ${errors.segment} 段的参考标注是「${activityNames[errors.label][lang]}」，模型把以下窗口判成了「${activityNames[errors.prediction][lang]}」。`
          : `Segment ${errors.segment} was labelled “${activityNames[errors.label][lang]}”. The model predicted “${activityNames[errors.prediction][lang]}” for the following ${errors.times.length === 1 ? 'window' : 'windows'}.`}</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
          {errors.times.map(time => <li key={time}>{time}</li>)}
        </ul>
      </details>
    </div>
  );
}


const methods = [
  { name: 'Statistical features + random forest', acc: '98.07%', f1: '97.96%' },
  { name: 'Gemini 2.5 Flash, zero-shot', acc: '74.03%', f1: '72.70%' },
  { name: 'Gemini 2.5 Flash, six examples', acc: '91.16%', f1: '90.68%' },
  { name: 'Frozen HART + classifier', acc: '93.37%', f1: '92.29%' },
  { name: 'HART + random forest', acc: '99.17%', f1: '99.03%' },
  { name: 'Frozen MOMENT + classifier', acc: '83.98%', f1: '83.38%' },
];

function FirstModelComparison() {
  const th = 'pb-3 pr-3 text-left text-[0.8125rem] font-medium text-[var(--oh-faint)]';
  const td = 'py-3 pr-3 align-top';
  return (
    <LocalizedContent translations={oasisTranslations}>
      <details className="mt-4 border-t border-[var(--oh-line-strong)] pt-2">
        <summary className="cursor-pointer py-3 text-[var(--oh-text)]">Model comparisons and test design</summary>
        <p className="mt-4 text-sm leading-relaxed text-[var(--oh-muted)]">In round one, I tested each participant separately, training on the other two. I kept 362 five-second windows. Neither labels nor the order or timing of activities went into the model. Adding physiological signals left all 362 predictions unchanged.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-[0.75rem] sm:text-sm">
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
      </details>
    </LocalizedContent>
  );
}

function OriginalChart({ round, close }: { round: number; close: () => void }) {
  const { isCN } = useLanguage();
  const [zoom, setZoom] = useState(false);
  const [view, setView] = useState(0);
  const [participant, setParticipant] = useState<Participant>(participants[0]);
  const [pacePerson, setPacePerson] = useState(pacePeople[0]);
  const [excerpt, setExcerpt] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const lang = isCN ? 0 : 1;
  const tabs = useRef<HTMLDivElement>(null);
  const views = studies[round];
  const chart = views[view];
  const isTable = !('src' in chart);
  const showPacePeople = isTable && round === 1;
  const signal = chart.kind === 'pace-raw' ? secondRecording[excerpt ? 0 : 1] : null;
  const src = isTable ? null : chart.participants ? `${chart.src}-${participant.id}.png` : (signal?.src ?? chart.src);
  const title = chart.participants && !isTable ? `${chart.title[lang]} · ${participant.duration}` : chart.title[lang];
  const resetChart = () => {
    setZoom(false);
    body.current?.scrollTo(0, 0);
  };
  const showView = (index: number) => {
    setView(index);
    resetChart();
    tabs.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const Zoom = zoom ? ZoomOut : ZoomIn;
  const toggle = () => {
    const node = body.current!;
    const position = (node.scrollTop + node.clientHeight / 2) / node.scrollHeight;
    setZoom(v => !v);
    requestAnimationFrame(() => {
      if (!isTable && chart.finding) {
        const img = node.querySelector('img')!;
        node.scrollTop = zoom ? 0 : img.offsetTop;
      } else {
        node.scrollTop = position * node.scrollHeight - node.clientHeight / 2;
      }
      node.scrollLeft = zoom ? 0 : (node.scrollWidth - node.clientWidth) / 2;
    });
  };
  return (
    <div className="flex max-h-[90dvh] flex-col">
      <div className="flex items-center justify-between gap-3 px-3 py-2 sm:px-5 sm:py-3">
        <h4 id="oh-packet-title" className="text-balance font-medium sm:text-lg">
          <span className="mr-2 text-sm text-[var(--oh-accent)]">{isCN ? '实验' : 'Study'} 0{round + 1}</span>
          {round === 2 && isCN
            ? trials[round].title[lang].split('，').map((part, i) => (
              <span key={part} className="inline-block">{i === 0 ? part + '，' : part}</span>
            ))
            : trials[round].title[lang]}
        </h4>
        <div className="flex shrink-0 gap-1">
          {!isTable && (
            <button type="button" className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--oh-raise)]" onClick={toggle} aria-label={zoom ? (isCN ? '适应宽度' : 'Fit width') : (isCN ? '放大原图' : 'Enlarge chart')}>
              <Zoom size={19} />
            </button>
          )}
          <button type="button" className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--oh-raise)]" onClick={close} aria-label={isCN ? '关闭' : 'Close'}>
            <X size={20} />
          </button>
        </div>
      </div>
      <div ref={tabs} className={'shrink-0 border-b border-[var(--oh-line-strong)] px-3 sm:gap-6 sm:px-5 ' + (
        round !== 2 ? 'flex gap-5 overflow-x-auto overscroll-x-contain'
          : isCN ? 'grid grid-cols-2 gap-x-2 min-[380px]:flex min-[380px]:justify-between sm:justify-start'
          : 'grid grid-cols-2 gap-x-2 sm:flex'
      )}>
        {views.map((figure, i) => (
          <button type="button" key={figure.tab[0]} aria-pressed={view === i}
            className="min-h-11 shrink-0 cursor-pointer !text-[13px] sm:!text-[15px] border-b-2 border-transparent text-[var(--oh-muted)] hover:text-[var(--oh-text)] aria-pressed:border-[var(--oh-accent)] aria-pressed:text-[var(--oh-accent)]"
            onClick={() => showView(i)}>
            {figure.tab[lang]}
          </button>
        ))}
      </div>
      {chart.participants && (
        <div role="group" aria-label={isCN ? '切换受试者' : 'Choose a participant'}
          className="mx-3 mt-3 grid shrink-0 grid-cols-3 gap-1 rounded-lg bg-[var(--oh-bg)] p-1 sm:mx-5 sm:w-fit">
          {participants.map(person => (
            <button type="button" key={person.id} aria-pressed={participant.id === person.id}
              className="min-h-10 cursor-pointer rounded-md !text-[13px] text-[var(--oh-muted)] hover:text-[var(--oh-text)] aria-pressed:bg-[var(--oh-raise)] aria-pressed:text-[var(--oh-accent)] sm:px-5 sm:!text-sm"
              onClick={() => { setParticipant(person); resetChart(); }}>
              {isCN ? '受试者' : 'Participant'} {person.id}
            </button>
          ))}
        </div>
      )}
      {showPacePeople && (
        <div role="group" aria-label={isCN ? '切换受试者' : 'Choose a participant'}
          className="mx-3 mt-3 grid shrink-0 grid-cols-4 gap-1 rounded-lg bg-[var(--oh-bg)] p-1 sm:mx-5 sm:w-fit">
          {pacePeople.map(person => (
            <button type="button" key={person.id} aria-pressed={pacePerson.id === person.id}
              className="min-h-10 cursor-pointer rounded-md !text-xs text-[var(--oh-muted)] hover:text-[var(--oh-text)] aria-pressed:bg-[var(--oh-raise)] aria-pressed:text-[var(--oh-accent)] sm:px-5 sm:!text-sm"
              onClick={() => { setPacePerson(person); resetChart(); }}>
              <span className={isCN ? '' : 'max-sm:sr-only'}>{isCN ? '受试者' : 'Participant'} </span>{person.id}
            </button>
          ))}
        </div>
      )}
      <div ref={body} tabIndex={0} aria-label={title} className="relative min-h-0 overflow-auto overscroll-contain">
        {isTable ? (
          <div className="space-y-3 px-4 py-5 sm:px-5">
            <h5 className="text-pretty font-medium leading-snug sm:text-lg">{title}</h5>
            {chart.kind === 'alignment' && <TimeAlignment />}
            {chart.kind === 'calibration' && <PaceReference />}
            {chart.kind === 'calibration-results' && <CalibrationResults />}
            {chart.kind === 'stop-detection' && <StopComparison />}
            {chart.kind === 'features' && <FeatureExamples participant={participant} />}
            {chart.kind === 'predictions' && <PredictionExamples participant={participant} />}
            {chart.kind === 'pace-windows' && <PaceWindows person={pacePerson} />}
            {chart.kind === 'pace-features' && <PaceFeatures person={pacePerson} />}
            {chart.kind === 'pace-predictions' && <PacePredictions person={pacePerson} />}
            {chart.kind === 'pace-timeline' && <PaceTimeline key={pacePerson.id} person={pacePerson} />}
          </div>
        ) : (
          <>
            <div className="sticky left-0 space-y-2 px-4 py-4 sm:px-5">
              <h5 className="text-pretty font-medium leading-snug sm:text-lg">{title}</h5>
              <p className="text-pretty text-sm leading-relaxed text-[var(--oh-muted)] sm:text-[15px]">{chart.intro[lang]}</p>
              {chart.kind === 'windows' && <WindowExamples participant={participant} />}
              {signal && (
                <>
                  <div role="group" aria-label={isCN ? '采集图范围' : 'Signal range'} className="flex gap-4">
                    {[false, true].map(short => (
                      <button type="button" key={Number(short)} aria-pressed={excerpt === short}
                        className="min-h-10 cursor-pointer text-sm text-[var(--oh-muted)] aria-pressed:text-[var(--oh-accent)] aria-pressed:underline underline-offset-4"
                        onClick={() => { setExcerpt(short); resetChart(); }}>
                        {short ? (isCN ? '连续片段 · 10:30' : 'Excerpt · 10:30') : (isCN ? '全程原图' : 'Full recording')}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-[var(--oh-muted)]">{isCN
                    ? '这里展示采集样例。下一步只分析最先对齐的 4 份记录中的陀螺仪信号。'
                    : 'This is a recording example. The next step uses only gyroscope readings from the first four aligned sessions.'}</p>
                </>
              )}
              {chart.kind === 'pace-replay' && <ReplayWindows />}
            </div>
            <div className={zoom ? 'w-[max(160%,960px)] cursor-zoom-out' : 'w-full cursor-zoom-in'}
              onClick={toggle}>
              <img key={src} src={'/oasis-hplus/' + src} width={(signal ?? chart).size[0]} height={(signal ?? chart).size[1]}
                alt={chart.participants ? `${isCN ? '受试者' : 'Participant'} ${participant.id} · ${title}` : signal?.title[lang] ?? title}
                className="block h-auto w-full max-w-none bg-white" />
            </div>
            {chart.finding && (
              <div className="sticky left-0 space-y-1 px-4 py-4 text-sm leading-relaxed text-[var(--oh-muted)] sm:px-5 sm:text-[15px]">
                <p className="font-medium text-[var(--oh-accent)]">{chart.finding[lang]}</p>
                <p>{chart.reading?.[lang]}</p>
                {chart.kind === 'fusion' && <FirstModelComparison />}
              </div>
            )}
          </>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[var(--oh-line-strong)] px-4 text-sm sm:px-5">
        <button type="button" className="min-h-11 cursor-pointer text-[var(--oh-muted)] disabled:invisible" disabled={!view}
          onClick={() => showView(view - 1)}>{isCN ? '上一步' : 'Previous'}</button>
        <span className="tabular-nums text-[var(--oh-faint)]" aria-live="polite">{view + 1} / {views.length}</span>
        <button type="button" className="min-h-11 cursor-pointer text-[var(--oh-accent)] disabled:invisible" disabled={view === views.length - 1}
          onClick={() => showView(view + 1)}>{isCN ? '下一步' : 'Next'}</button>
      </div>
    </div>
  );
}

export function SensingTrials() {
  const { isCN } = useLanguage();
  const lang = isCN ? 0 : 1;
  const [round, choose] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (round === null || !dialog.current) return;
    const modal = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modal.showModal();
    modal.scrollTop = 0;
    return () => {
      document.body.style.overflow = overflow;
      modal.close();
    };
  }, [round]);

  return (
    <>
      <ol className="mt-8 grid grid-cols-1 gap-12 md:mt-10 md:gap-14 lg:gap-16">
        {trials.map((item, i) => (
          <li key={i} className="grid min-w-0 select-text items-center gap-5 text-left md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-9 lg:gap-14">
            <button type="button" aria-haspopup="dialog" onClick={() => choose(i)}
              aria-label={(isCN ? '打开实验图片与分析：' : 'Open study image and analysis: ') + item.title[lang]}
              className="group flex aspect-[1.56] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[var(--oh-surface)] outline-offset-4 hover:bg-[var(--oh-raise)] focus-visible:outline-2 focus-visible:outline-[var(--oh-accent)] motion-safe:transition-colors">
              <span aria-hidden="true" className="aspect-square w-[82%] shrink-0 bg-[length:300%_auto] bg-no-repeat mix-blend-lighten motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]"
                style={{ backgroundImage: 'url(/oasis-hplus/sensing-trials.webp)', backgroundPosition: (i * 50) + '% 50%' }} />
            </button>
            <div className="min-w-0">
              <span className="block text-sm text-[var(--oh-muted)]">
                <span className="mr-2.5 text-[var(--oh-accent)]">{isCN ? '实验' : 'Study'} 0{i+1}</span>{item.stage[lang]}
              </span>
              <h4 className="mt-2 text-balance text-xl font-medium leading-snug lg:text-2xl">{item.title[lang]}</h4>
              <p className="mt-3 text-pretty text-base leading-[1.75] text-[var(--oh-muted)] lg:text-[1.0625rem]">{item.summary[lang]}</p>
              <span className="mt-4 block text-sm text-[var(--oh-faint)] tabular-nums">{item.sample[lang]}</span>
              <button type="button" aria-haspopup="dialog" onClick={() => choose(i)}
                aria-label={(isCN ? '查看原图与分析：' : 'View charts and analysis: ') + item.title[lang]}
                className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-medium text-[var(--oh-accent)] underline-offset-4 outline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[var(--oh-accent)]">
                {isCN ? '查看原图与分析' : 'View charts and analysis'}<ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.6} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-12 space-y-4 text-pretty text-base leading-[1.75] text-[var(--oh-muted)] md:mt-14 lg:mt-16 lg:text-[1.0625rem]">
        <strong className="block font-medium text-[var(--oh-text)]">{isCN
          ? '经过三轮实验，感知层已能从手腕信号中识别活动类型，并初步判断运动的起止时间。'
          : 'Across three experiments, the sensing layer learned to identify activities from wrist motion and estimate when they started and ended.'}</strong>
        <p>{isCN
          ? '系统先用 60 秒普通走建立当天参照，再由随机森林区分日常背景活动、普通走和快走。跨人、跨天两项测试的平均准确率为 91.84%。在另一项四分类实验中，使用 HART 特征的分类器能区分日常背景活动、普通走、快走和跑步，跨人测试准确率为 92.57%。'
          : 'The system takes 60 seconds of normal walking as a reference for that day, then uses a random forest to distinguish background activity, normal walking and brisk walking. Accuracy averaged 91.84% across the new-participant and later-day tests. In a separate four-class experiment, a classifier using HART features distinguished background activity, normal walking, brisk walking and running with 92.57% accuracy on held-out participants.'}</p>
        <p>{isCN
          ? '系统根据随机森林连续输出的活动识别结果划分快走时段，再对手腕信号进行均值变点检测，自动找出运动停止的时刻。在 24 次快走中，系统检出 21 次停止，检出率为 87.5%。'
          : 'The system groups consecutive random forest predictions into brisk walking periods, then detects a change in mean wrist motion near the end of each period to pinpoint when walking stopped. It detected 21 of 24 stops (87.5%).'}</p>
      </div>
      <dialog ref={dialog} aria-labelledby="oh-packet-title" onCancel={() => choose(null)}
        onClick={e => { if (e.target === e.currentTarget) choose(null); }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,76rem)] overflow-hidden overscroll-contain rounded-xl bg-[var(--oh-surface)] text-[var(--oh-text)] shadow-2xl backdrop:bg-black/70">
        {round !== null && <OriginalChart round={round} close={() => choose(null)} />}
      </dialog>
    </>
  );
}
