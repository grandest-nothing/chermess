import { router, type Href } from 'expo-router';

// Goes back when there's somewhere to go back to; otherwise (deep link, page refresh on the web) opens a sensible screen.
export function leave(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
