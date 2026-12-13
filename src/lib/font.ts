import { cloneElement, type ReactElement } from 'react';
import { Platform, Text } from 'react-native';

export const FONT = 'Rakkas_400Regular';

let patched = false;

// Rakkas has one weight, so bold is turned off everywhere to avoid a fake bold.
export function applyDefaultFont() {
  if (patched) return;
  patched = true;

  if (Platform.OS === 'web') {
    // react-native-web draws text with the page's font, so one rule covers every screen.
    if (typeof document !== 'undefined') {
      const style = document.createElement('style');
      style.setAttribute('data-chermess-font', '1');
      style.textContent = `body, body * { font-family: '${FONT}', system-ui, sans-serif !important; font-weight: 400 !important; }`;
      document.head.appendChild(style);
    }
    return;
  }

  // On phones, wrap Text so it always carries the font.
  const target = Text as unknown as { render?: (...args: unknown[]) => ReactElement<{ style?: unknown }> };
  const original = target.render;
  if (!original) return;
  target.render = function (this: unknown, ...args: unknown[]) {
    const el = original.apply(this, args);
    return cloneElement(el, { style: [el.props.style, { fontFamily: FONT, fontWeight: 'normal' }] });
  };
}
