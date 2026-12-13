import { Platform } from 'react-native';
import { makeWav, type SoundName } from './wood';

type Voice = { play: () => void };

const pools: Partial<Record<SoundName, Voice[]>> = {};
const cursor: Partial<Record<SoundName, number>> = {};
let enabled = true;
let clicksOn = true;
let ready: Promise<void> | null = null;
// undefined = not tried yet, null = the haptics package is not installed.
let haptics: any = undefined;

export function setSoundEnabled(value: boolean) {
  enabled = value;
}

export function isSoundEnabled() {
  return enabled;
}

// Turns the menu "tuk" and the light vibration on or off (Settings > Click sound).
export function setClicksEnabled(value: boolean) {
  clicksOn = value;
}

async function build(): Promise<void> {
  const names: SoundName[] = ['place', 'capture', 'lift', 'click'];
  if (Platform.OS === 'web') {
    for (const name of names) {
      const url = URL.createObjectURL(new Blob([makeWav(name) as Uint8Array<ArrayBuffer>], { type: 'audio/wav' }));
      pools[name] = Array.from({ length: 4 }, () => {
        const el = new Audio(url);
        el.preload = 'auto';
        return {
          play: () => {
            el.currentTime = 0;
            void el.play().catch(() => {});
          },
        };
      });
    }
    return;
  }
  // Native: optional packages. If they are not installed the game stays silent.
  let audio: any = null;
  let fs: any = null;
  try {
    // @ts-ignore
    audio = require('expo-audio');
    // @ts-ignore
    fs = require('expo-file-system');
  } catch {
    return;
  }
  for (const name of names) {
    try {
      const file = new fs.File(fs.Paths.cache, `chermess-${name}.wav`);
      if (!file.exists) file.create();
      file.write(makeWav(name));
      pools[name] = Array.from({ length: 3 }, () => {
        const player = audio.createAudioPlayer({ uri: file.uri });
        return {
          play: () => {
            try {
              player.seekTo(0);
              player.play();
            } catch {}
          },
        };
      });
    } catch {}
  }
}

export function playSound(name: SoundName, delayMs = 0) {
  if (!enabled) return;
  if (!ready) ready = build().catch(() => {});
  ready.then(() => {
    const run = () => {
      const pool = pools[name];
      if (!pool || pool.length === 0) return;
      const next = ((cursor[name] ?? -1) + 1) % pool.length;
      cursor[name] = next;
      pool[next].play();
    };
    if (delayMs > 0) setTimeout(run, delayMs);
    else run();
  });
}

function vibrate() {
  if (Platform.OS === 'web') return;
  if (haptics === undefined) {
    try {
      // @ts-ignore
      haptics = require('expo-haptics');
    } catch {
      haptics = null;
    }
  }
  try {
    haptics?.impactAsync?.(haptics.ImpactFeedbackStyle?.Light);
  } catch {}
}

// The tiny tap feedback for buttons: a very soft "tuk" plus a light vibration on phones.
export function playClick() {
  if (!clicksOn) return;
  playSound('click');
  vibrate();
}
