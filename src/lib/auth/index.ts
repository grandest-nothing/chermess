import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import type { LinkedAccount, Provider } from '@/lib/store';

// Sign-in for Apple, Google and Instagram, behind one small interface so screens never touch provider details.
//
// Nothing here is live yet. Each provider reports "not configured" until its keys are set in the environment
// (see .env.example and docs/ACCOUNTS.md). Apple works on iPhones as soon as the app is built with the
// Sign in with Apple capability; Google and Instagram also need the small backend that swaps the
// one-time code for a verified profile, because that step needs a secret that can't ship inside the app.

WebBrowser.maybeCompleteAuthSession();

const env = {
  backend: process.env.EXPO_PUBLIC_AUTH_BACKEND_URL ?? '',
  googleWeb: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  googleIos: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  googleAndroid: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
  instagram: process.env.EXPO_PUBLIC_INSTAGRAM_APP_ID ?? '',
};

export type AuthResult =
  | { ok: true; account: LinkedAccount }
  | { ok: false; reason: 'not-configured' | 'unsupported' | 'cancelled' | 'error'; message: string };

export type ProviderInfo = { id: Provider; label: string; note: string };

export const PROVIDERS: ProviderInfo[] = [
  { id: 'apple', label: 'Apple', note: 'Required on iPhone whenever another social sign-in is offered.' },
  { id: 'google', label: 'Google', note: 'Works on iPhone, Android and the web.' },
  { id: 'instagram', label: 'Instagram', note: 'Only business and creator accounts can sign in. Needs Meta approval first.' },
];

const googleClientId = () =>
  Platform.select({ ios: env.googleIos, android: env.googleAndroid, default: env.googleWeb }) ?? '';

// Whether a provider has what it needs to even try. Screens use this to label the buttons honestly.
export async function availability(p: Provider): Promise<{ ready: boolean; why?: string }> {
  switch (p) {
    case 'apple':
      if (Platform.OS !== 'ios') return { ready: false, why: 'Sign in with Apple is set up for iPhone first.' };
      return (await AppleAuthentication.isAvailableAsync().catch(() => false))
        ? { ready: true }
        : { ready: false, why: 'Needs an app build with the Sign in with Apple capability.' };
    case 'google':
      return googleClientId() && env.backend ? { ready: true } : { ready: false, why: 'Google keys are not set yet.' };
    case 'instagram':
      return env.instagram && env.backend ? { ready: true } : { ready: false, why: 'Instagram keys are not set yet.' };
  }
}

const notConfigured = (why: string): AuthResult => ({ ok: false, reason: 'not-configured', message: why });

export async function signIn(p: Provider): Promise<AuthResult> {
  const a = await availability(p);
  if (!a.ready) return notConfigured(a.why ?? 'Not configured.');
  try {
    if (p === 'apple') return await apple();
    if (p === 'google') return await oauth('google');
    return await oauth('instagram');
  } catch (e) {
    return { ok: false, reason: 'error', message: e instanceof Error ? e.message : 'Something went wrong.' };
  }
}

async function apple(): Promise<AuthResult> {
  try {
    const cred = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    });
    // Apple only shares the name and email the first time. The identity token should be verified by the
    // backend once it exists; until then the stable Apple user id is kept on the device.
    if (env.backend && cred.identityToken) {
      const verified = await exchange('apple', { identityToken: cred.identityToken, user: cred.user });
      if (verified) return { ok: true, account: verified };
    }
    const name = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(' ') || undefined;
    return { ok: true, account: { provider: 'apple', id: cred.user, email: cred.email ?? undefined, name, linkedAt: new Date().toISOString() } };
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return { ok: false, reason: 'cancelled', message: 'Cancelled.' };
    throw e;
  }
}

const DISCOVERY: Record<'google' | 'instagram', AuthSession.DiscoveryDocument> = {
  google: { authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth', tokenEndpoint: 'https://oauth2.googleapis.com/token' },
  instagram: { authorizationEndpoint: 'https://www.instagram.com/oauth/authorize' },
};

async function oauth(p: 'google' | 'instagram'): Promise<AuthResult> {
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'chermess', path: 'auth' });
  const request = new AuthSession.AuthRequest({
    clientId: p === 'google' ? googleClientId() : env.instagram,
    redirectUri,
    scopes: p === 'google' ? ['openid', 'email', 'profile'] : ['instagram_business_basic'],
    responseType: AuthSession.ResponseType.Code,
    usePKCE: p === 'google',
  });
  const res = await request.promptAsync(DISCOVERY[p]);
  if (res.type === 'cancel' || res.type === 'dismiss') return { ok: false, reason: 'cancelled', message: 'Cancelled.' };
  if (res.type !== 'success') return { ok: false, reason: 'error', message: 'Sign-in did not finish.' };
  const account = await exchange(p, { code: res.params.code, codeVerifier: request.codeVerifier, redirectUri });
  return account ? { ok: true, account } : { ok: false, reason: 'error', message: "Couldn't verify the account." };
}

// The backend checks the code or token with the provider and returns who this is.
// Expected reply: { id, email?, name? }. See docs/ACCOUNTS.md for the contract.
async function exchange(p: Provider, body: Record<string, unknown>): Promise<LinkedAccount | null> {
  const r = await fetch(`${env.backend.replace(/\/$/, '')}/auth/${p}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) return null;
  const u = (await r.json()) as { id: string; email?: string; name?: string };
  return { provider: p, id: u.id, email: u.email, name: u.name, linkedAt: new Date().toISOString() };
}

// Apple asks apps to revoke the token when an account is deleted; that call belongs on the backend too.
export async function deleteRemoteAccount(): Promise<void> {
  if (!env.backend) return;
  await fetch(`${env.backend.replace(/\/$/, '')}/account`, { method: 'DELETE' }).catch(() => {});
}
