import { cloneElement, type ReactElement } from 'react';
import { Text } from 'react-native';

export const FONT = 'Rakkas_400Regular';

let patched = false;

// Makes every Text use Rakkas without touching each style. Rakkas has one weight, so bold is turned off.
export function applyDefaultFont() {
  if (patched) return;
  patched = true;
  const target = Text as unknown as { render?: (...args: unknown[]) => ReactElement<{ style?: unknown }> };
  const original = target.render;
  if (!original) return;
  target.render = function (this: unknown, ...args: unknown[]) {
    const el = original.apply(this, args);
    return cloneElement(el, { style: [el.props.style, { fontFamily: FONT, fontWeight: 'normal' }] });
  };
}
