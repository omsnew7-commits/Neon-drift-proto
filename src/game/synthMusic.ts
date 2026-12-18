export interface SynthChord {
  symbol: string;
  bassMidi: number;
  padMidis: [number, number, number];
  arpMidis: [number, number, number, number];
}

export type BassStyle = 'classic' | 'cyberpunk';

export interface SynthProgression {
  id: string;
  name: string;
  chordsLabel: string;
  bpm: number;
  bassStyle?: BassStyle;
  bassOffsets?: number[];
  arpPattern?: number[];
  chords: [SynthChord, SynthChord, SynthChord, SynthChord];
}

export interface SynthStepEvent {
  barIndex: number;
  stepInBar: number;
  kick: boolean;
  snare: boolean;
  hat: boolean;
  openHat: boolean;
  triggerPad: boolean;
  bassFreq: number;
  bassStyle: BassStyle;
  padFreqs: [number, number, number];
  arpFreq: number;
  accent: number;
}

export const CHORD_PROGRESSIONS: SynthProgression[] = [
  {
    id: 'nightcall',
    name: 'Nightcall Drive',
    chordsLabel: 'Am · F · C · G',
    bpm: 114,
    chords: [
      { symbol: 'Am', bassMidi: 33, padMidis: [57, 60, 64], arpMidis: [57, 64, 69, 72] },
      { symbol: 'F', bassMidi: 29, padMidis: [53, 57, 60], arpMidis: [53, 60, 65, 69] },
      { symbol: 'C', bassMidi: 36, padMidis: [60, 64, 67], arpMidis: [60, 67, 72, 76] },
      { symbol: 'G', bassMidi: 31, padMidis: [55, 59, 62], arpMidis: [55, 62, 67, 71] },
    ],
  },
  {
    id: 'horizon',
    name: 'Neon Horizon',
    chordsLabel: 'Em · C · G · D',
    bpm: 116,
    chords: [
      { symbol: 'Em', bassMidi: 28, padMidis: [52, 55, 59], arpMidis: [52, 59, 64, 67] },
      { symbol: 'C', bassMidi: 36, padMidis: [60, 64, 67], arpMidis: [60, 67, 72, 76] },
      { symbol: 'G', bassMidi: 31, padMidis: [55, 59, 62], arpMidis: [55, 62, 67, 71] },
      { symbol: 'D', bassMidi: 38, padMidis: [62, 66, 69], arpMidis: [62, 69, 74, 78] },
    ],
  },
  {
    id: 'chase',
    name: 'Cyber Chase',
    chordsLabel: 'Dm · Bb · C · A',
    bpm: 122,
    chords: [
      { symbol: 'Dm', bassMidi: 38, padMidis: [62, 65, 69], arpMidis: [62, 69, 74, 77] },
      { symbol: 'Bb', bassMidi: 34, padMidis: [58, 62, 65], arpMidis: [58, 65, 70, 74] },
      { symbol: 'C', bassMidi: 36, padMidis: [60, 64, 67], arpMidis: [60, 67, 72, 76] },
      { symbol: 'A', bassMidi: 33, padMidis: [57, 61, 64], arpMidis: [57, 64, 69, 73] },
    ],
  },
  {
    id: 'solar',
    name: 'Solar Drift',
    chordsLabel: 'F#m · D · A · E',
    bpm: 118,
    chords: [
      { symbol: 'F#m', bassMidi: 30, padMidis: [54, 57, 61], arpMidis: [54, 61, 66, 69] },
      { symbol: 'D', bassMidi: 38, padMidis: [62, 66, 69], arpMidis: [62, 69, 74, 78] },
      { symbol: 'A', bassMidi: 33, padMidis: [57, 61, 64], arpMidis: [57, 64, 69, 73] },
      { symbol: 'E', bassMidi: 28, padMidis: [52, 56, 59], arpMidis: [52, 59, 64, 68] },
    ],
  },
  {
    id: 'midnight',
    name: 'Midnight Grid',
    chordsLabel: 'Cm · Ab · Bb · Gm',
    bpm: 110,
    chords: [
      { symbol: 'Cm', bassMidi: 36, padMidis: [60, 63, 67], arpMidis: [60, 67, 72, 75] },
      { symbol: 'Ab', bassMidi: 32, padMidis: [56, 60, 63], arpMidis: [56, 63, 68, 72] },
      { symbol: 'Bb', bassMidi: 34, padMidis: [58, 62, 65], arpMidis: [58, 65, 70, 74] },
      { symbol: 'Gm', bassMidi: 31, padMidis: [55, 58, 62], arpMidis: [55, 62, 67, 70] },
    ],
  },
  {
    id: 'overdrive',
    name: 'Cyberpunk Overdrive',
    chordsLabel: 'F#m · E · D · C#7',
    bpm: 132,
    bassStyle: 'cyberpunk',
    bassOffsets: [0, 0, 12, 0, 3, 12, 10, 12, 0, 7, 12, 0, 10, 12, 15, 12],
    arpPattern: [0, 1, 2, 3, 1, 2, 3, 2, 0, 2, 3, 1, 3, 2, 1, 3],
    chords: [
      { symbol: 'F#m', bassMidi: 30, padMidis: [54, 57, 61], arpMidis: [66, 69, 73, 78] },
      { symbol: 'E', bassMidi: 28, padMidis: [52, 56, 59], arpMidis: [64, 68, 71, 76] },
      { symbol: 'D', bassMidi: 38, padMidis: [62, 66, 69], arpMidis: [62, 66, 69, 74] },
      { symbol: 'C#7', bassMidi: 37, padMidis: [59, 61, 65], arpMidis: [61, 65, 68, 71] },
    ],
  },
];

const DEFAULT_ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2];

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getProgressionById(id: string): SynthProgression {
  return CHORD_PROGRESSIONS.find((p) => p.id === id) || CHORD_PROGRESSIONS[0];
}

export function getStepDurationSec(bpm: number): number {
  const safeBpm = Number.isFinite(bpm) && bpm > 40 ? bpm : 114;
  return 60 / safeBpm / 4; // 16th note step duration
}

export function getSynthStepEvent(progressionId: string, stepIndex: number): SynthStepEvent {
  const prog = getProgressionById(progressionId);
  const normStep = ((Math.floor(stepIndex) % 64) + 64) % 64;
  const barIndex = Math.floor(normStep / 16);
  const stepInBar = normStep % 16;
  const chord = prog.chords[barIndex];
  const bassStyle: BassStyle = prog.bassStyle || 'classic';

  // Classic four-on-the-floor kick, gated 80s snare on 2 & 4, and syncopated 16th hats
  const kick = stepInBar % 4 === 0 || (barIndex === 3 && stepInBar === 14);
  const snare = stepInBar === 4 || stepInBar === 12;
  const openHat = stepInBar === 2 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14;
  const hat = stepInBar % 2 === 1 || openHat;

  // Rolling 16th-note octave bass or acid cyberpunk bassline
  const bassOffset = prog.bassOffsets
    ? prog.bassOffsets[stepInBar % prog.bassOffsets.length]
    : (stepInBar % 4 === 2 || stepInBar === 15 ? 12 : 0);
  const bassFreq = midiToFreq(chord.bassMidi + bassOffset);
  const padFreqs: [number, number, number] = [
    midiToFreq(chord.padMidis[0]),
    midiToFreq(chord.padMidis[1]),
    midiToFreq(chord.padMidis[2]),
  ];
  const arpPattern = prog.arpPattern || DEFAULT_ARP_PATTERN;
  const arpNote = chord.arpMidis[arpPattern[stepInBar % arpPattern.length]];
  const arpFreq = midiToFreq(arpNote);

  return {
    barIndex,
    stepInBar,
    kick,
    snare,
    hat,
    openHat,
    triggerPad: stepInBar === 0,
    bassFreq,
    bassStyle,
    padFreqs,
    arpFreq,
    accent: stepInBar % 4 === 0 ? 1.0 : stepInBar % 2 === 0 ? 0.84 : 0.65,
  };
}
