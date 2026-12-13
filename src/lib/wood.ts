export type SoundName = 'place' | 'capture' | 'lift' | 'click';

type Mode = { f: number; decay: number; gain: number };
type Recipe = {
  dur: number;
  modes: Mode[];
  click: number;
  lp: number;
  cd: number;
  knocks: { at: number; amp: number }[];
  gain: number;
};

const RATE = 22050;

// Dry wood knock: a very short filtered-noise thock for the contact, plus a few
// inharmonic resonances that die out almost immediately (no ringing, no bloop).
const RECIPES: Record<SoundName, Recipe> = {
  place: {
    dur: 0.1,
    modes: [
      { f: 320, decay: 90, gain: 0.45 },
      { f: 780, decay: 140, gain: 0.35 },
      { f: 1650, decay: 190, gain: 0.2 },
    ],
    click: 1.0,
    lp: 0.35,
    cd: 380,
    knocks: [{ at: 0, amp: 1 }],
    gain: 0.85,
  },
  capture: {
    dur: 0.14,
    modes: [
      { f: 260, decay: 70, gain: 0.55 },
      { f: 620, decay: 110, gain: 0.4 },
      { f: 1400, decay: 160, gain: 0.25 },
    ],
    click: 1.1,
    lp: 0.3,
    cd: 300,
    knocks: [
      { at: 0, amp: 1 },
      { at: 0.03, amp: 0.55 },
    ],
    gain: 0.95,
  },
  lift: {
    dur: 0.04,
    modes: [{ f: 900, decay: 200, gain: 0.4 }],
    click: 0.5,
    lp: 0.6,
    cd: 500,
    knocks: [{ at: 0, amp: 1 }],
    gain: 0.4,
  },
  // The menu tap: a tiny, soft, dry "tuk". Very quiet on purpose, you should barely notice it.
  click: {
    dur: 0.04,
    modes: [
      { f: 1500, decay: 300, gain: 0.35 },
      { f: 2700, decay: 450, gain: 0.12 },
    ],
    click: 0.4,
    lp: 0.7,
    cd: 900,
    knocks: [{ at: 0, amp: 1 }],
    gain: 0.16,
  },
};

function writeString(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
}

export function makeWav(name: SoundName): Uint8Array {
  const r = RECIPES[name];
  const n = Math.floor(r.dur * RATE);
  const data = new Float32Array(n);
  let seed = 12345;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };
  for (const k of r.knocks) {
    const start = Math.floor(k.at * RATE);
    let lp = 0;
    for (let i = start; i < n; i++) {
      const t = (i - start) / RATE;
      let s = 0;
      for (const m of r.modes) s += m.gain * Math.exp(-t * m.decay) * Math.sin(2 * Math.PI * m.f * t);
      lp += r.lp * (rand() - lp);
      s += r.click * lp * Math.exp(-t * r.cd) * 3;
      data[i] += s * k.amp;
    }
  }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(data[i]));
  const scale = peak > 0 ? r.gain / peak : 0;

  const bytes = new Uint8Array(44 + n * 2);
  const view = new DataView(bytes.buffer);
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + n * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, n * 2, true);
  const attack = 0.0008 * RATE;
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, i / attack);
    const v = Math.max(-1, Math.min(1, data[i] * scale * fade));
    view.setInt16(44 + i * 2, Math.round(v * 32767), true);
  }
  return bytes;
}
