export type SoundName = 'place' | 'capture' | 'lift';

type Mode = { f: number; decay: number; gain: number };
type Recipe = {
  dur: number;
  modes: Mode[];
  click: number;
  knocks: { at: number; amp: number }[];
  gain: number;
};

const RATE = 22050;

// Wood knock: a few decaying resonances plus a short noise click for the contact.
const RECIPES: Record<SoundName, Recipe> = {
  place: {
    dur: 0.18,
    modes: [
      { f: 210, decay: 34, gain: 0.9 },
      { f: 470, decay: 55, gain: 0.5 },
      { f: 930, decay: 85, gain: 0.25 },
    ],
    click: 0.7,
    knocks: [{ at: 0, amp: 1 }],
    gain: 0.85,
  },
  capture: {
    dur: 0.26,
    modes: [
      { f: 170, decay: 26, gain: 1 },
      { f: 380, decay: 42, gain: 0.55 },
      { f: 820, decay: 70, gain: 0.3 },
    ],
    click: 0.9,
    knocks: [
      { at: 0, amp: 1 },
      { at: 0.04, amp: 0.6 },
    ],
    gain: 0.95,
  },
  lift: {
    dur: 0.07,
    modes: [
      { f: 640, decay: 110, gain: 0.6 },
      { f: 1280, decay: 140, gain: 0.2 },
    ],
    click: 0.35,
    knocks: [{ at: 0, amp: 1 }],
    gain: 0.4,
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
    for (let i = start; i < n; i++) {
      const t = (i - start) / RATE;
      let s = 0;
      for (const m of r.modes) s += m.gain * Math.exp(-t * m.decay) * Math.sin(2 * Math.PI * m.f * t);
      s += r.click * rand() * Math.exp(-t * 700);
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
  const attack = 0.002 * RATE;
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, i / attack);
    const v = Math.max(-1, Math.min(1, data[i] * scale * fade));
    view.setInt16(44 + i * 2, Math.round(v * 32767), true);
  }
  return bytes;
}
