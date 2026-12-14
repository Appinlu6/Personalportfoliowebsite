// Study 02: 24min_三分类, exploratory_local_check (2026-10-31).
// Join 窗口清单.csv, 同窗特征.npz and 逐窗预测.csv by window_id.
// Each character is a 5 s slot starting at 'start' seconds after the provisional
// session anchor. n = normal, b = brisk, r = background, - = not scored.
// index: middle scored slot in each phase; std: XYZ (°/s) from RF columns 1, 19, 37.
export type PacePerson = {
  id: string;
  start: number;
  segments: { index: number; count: number; std?: number[] }[];
  reference: string;
  rf: string;
  hart: string;
};

export const pacePeople: PacePerson[] = [
  {
    id: '01', start: 19.29,
    segments: [
      { index: 20, count: 41 },
      { index: 62, count: 29, std: [50.3, 52.4, 98.2] },
      { index: 98, count: 29, std: [71.1, 64.4, 185.4] },
      { index: 140, count: 41 },
      { index: 182, count: 29, std: [71, 71.2, 147.4] },
      { index: 224, count: 41 },
      { index: 253, count: 2 },
    ],
    reference: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rr',
    rf: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrnr-------rr',
    hart: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbnnbbnnnnnnnbnnnnnnnnnnrnnnn-------bbbbbbbbbbbbbbbbbbbbbbbnbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbrrbbbbbbbbbbbnbbrnbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rr',
  },
  {
    id: '04', start: 16.465,
    segments: [
      { index: 20, count: 41 },
      { index: 63, count: 30, std: [77.7, 64.6, 96.1] },
      { index: 99, count: 29, std: [120.1, 133.3, 204.3] },
      { index: 141, count: 41 },
      { index: 183, count: 29, std: [107.9, 162.2, 214.4] },
      { index: 225, count: 41 },
      { index: 267, count: 29 },
    ],
    reference: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    rf: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bnnbbnbnnbnnbbbnnnnbnbbbnbnbnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrnrrrrrrrrrrrr',
    hart: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bnnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  },
  {
    id: '05', start: 19.045,
    segments: [
      { index: 20, count: 41 },
      { index: 62, count: 29, std: [69.1, 45.3, 58.5] },
      { index: 98, count: 29, std: [67.6, 38.4, 115.4] },
      { index: 140, count: 41 },
      { index: 182, count: 29, std: [63.2, 40.9, 102.1] },
      { index: 224, count: 41 },
      { index: 266, count: 29 },
    ],
    reference: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    rf: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------nnnnnnnnnnnnnnnbbbbbbbbbbbnbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nbnbbbbnnnnnnnnnnnbnbbbbnnnbn-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    hart: 'rrrrrrrrrrrrrrrnrrrrrrrrrrrrrrrrrrrrrrrrr-------rnnnnnnnnnrnnnrrnnnnnnnnnnnnn-------nnnnnnbnbbbbbbbnbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrbrrrrrrrrrrrrrrrrrrrrrrr-------bbbnbbbbbbnnnbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrnrrrrrrrrrrrrrrrrrrrrrrrrrr',
  },
  {
    id: '06', start: 18.085,
    segments: [
      { index: 20, count: 41 },
      { index: 62, count: 29, std: [16.5, 26.7, 13.5] },
      { index: 102, count: 36, std: [143.6, 102.2, 271.4] },
      { index: 147, count: 41 },
      { index: 192, count: 34, std: [58.7, 72.4, 41.7] },
      { index: 236, count: 41 },
      { index: 278, count: 29 },
    ],
    reference: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnnnnnnnnnnnnnnnnnnnnnnn-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    rf: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rnnbrrrbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nrrrrrrrrnrrnrnrnnnbbbbbbrbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------brrnbnrbbrrbrrrrrrrrrrrrrrrrr',
    hart: 'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nnnnnnnrnrnnrnrnrbnbnnnbnrnnn-------rrbbbrbbbbbbbbrbbbrbbbbbbbbbbbbbbbbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------rbrrrrrrrbrrrbbrbrrbbbbbbrrnbbbrbb-------rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr-------nrrrrrrrnrrrrrrrrrrrrrrrrrrrr',
  },
];

// Separate later-day replay: only the motion model's scored normal-walk
// windows from 揭标后逐窗核对.csv, in order. Not part of the 942 above.
export const replayPredictions = 'bbbbnnbbbbbbbbbbbbbbbbbbbbbbb';
