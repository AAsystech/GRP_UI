import type { AreaOption, CountryOption, IntakePreview, RegistrationRequest, RuntimeStatus, WorkflowResult } from './schema';
import { Platform } from 'react-native';

const defaultBase = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';
const configuredBase = process.env.EXPO_PUBLIC_API_URL ?? defaultBase;
// localhost and 127.0.0.1 are different cookie sites; align loopback hosts for
// local web development so the Strict session cookie survives sign-in.
function resolveApiBase(): string {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return configuredBase;
  const pageHost = window.location.hostname;
  if (!['localhost', '127.0.0.1'].includes(pageHost)) return configuredBase;
  try {
    const url = new URL(configuredBase);
    if (['localhost', '127.0.0.1'].includes(url.hostname)) url.hostname = pageHost;
    return url.toString().replace(/\/$/, '');
  } catch { return configuredBase; }
}
const apiBase = resolveApiBase();

async function identityPost(path: string, body: unknown): Promise<Record<string, string>> {
  const response = await fetch(`${apiBase}${path}`, { method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.ok) {
    if (response.status === 422 && path === '/api/v1/identity/registration/challenges') {
      const body: unknown = await response.json().catch(() => null);
      const fields = body && typeof body === 'object' && 'fields' in body && Array.isArray(body.fields) ? body.fields : [];
      if (fields.includes('mobile')) throw new Error('invalid_mobile');
      if (fields.includes('email')) throw new Error('invalid_email');
      throw new Error('invalid_profile');
    }
    throw new Error(response.status === 429 ? 'rate_limit' : 'identity_unavailable');
  }
  return await response.json() as Record<string, string>;
}

export async function beginRegistration(profile: RegistrationRequest) {
  return await identityPost('/api/v1/identity/registration/challenges', profile);
}
export async function finishRegistration(challengeId: string, profile: RegistrationRequest, otp: string) {
  return await identityPost('/api/v1/identity/registration/verify', { challenge_id: challengeId, profile, otp });
}
export async function beginLogin(contact: string) {
  return await identityPost('/api/v1/identity/login/challenges', { contact });
}
export async function finishLogin(challengeId: string, contact: string, otp: string) {
  return await identityPost('/api/v1/identity/login/verify', { challenge_id: challengeId, contact, otp });
}
export async function getProfile(): Promise<{ first_name: string; last_name: string; address_line1: string; address_line2: string | null; postal_code: string; preferred_language: 'en' | 'te'; email: string | null; email_verified: boolean }> {
  const response = await fetch(`${apiBase}/api/v1/identity/me`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error('identity_unavailable');
  return await response.json();
}
export async function beginEmailVerification() { return await identityPost('/api/v1/identity/email/challenges', {}); }
export async function finishEmailVerification(challengeId: string, otp: string) { await identityPost('/api/v1/identity/email/verify', { challenge_id: challengeId, otp }); }
export async function updateProfile(profile: { first_name: string; last_name: string; address_line1: string; address_line2: string | null; postal_code: string; language: 'en' | 'te' }) {
  await identityPost('/api/v1/identity/me', profile);
}
export async function logout() { await identityPost('/api/v1/identity/logout', {}); }

export async function getCountries(): Promise<CountryOption[]> {
  const response = await fetch(`${apiBase}/api/v1/geography/countries`);
  if (!response.ok) throw new Error('Geographic reference data is unavailable.');
  return await response.json() as CountryOption[];
}

export async function getAreas(countryId: number, parentId: number | null, language: 'en' | 'te'): Promise<AreaOption[]> {
  const query = new URLSearchParams({ country_id: String(countryId), language });
  if (parentId !== null) query.set('parent_id', String(parentId));
  const response = await fetch(`${apiBase}/api/v1/geography/areas?${query.toString()}`);
  if (!response.ok) throw new Error('Geographic reference data is unavailable.');
  return await response.json() as AreaOption[];
}

export async function getRuntimeStatus() {
  const response = await fetch(`${apiBase}/api/v1/runtime/status`);
  if (!response.ok) throw new Error('Runtime status is unavailable.');
  return (await response.json()) as RuntimeStatus;
}

export async function previewIntake(input: IntakePreview) {
  const response = await fetch(`${apiBase}/api/v1/runtime/workflow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    if (response.status === 422) throw new Error('Check your text and language, then try again.');
    throw new Error('The service is unavailable. Please try again shortly.');
  }
  return (await response.json()) as WorkflowResult;
}
