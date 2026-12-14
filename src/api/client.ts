import type { ApplicationAccess, AreaOption, CountryOption, IntakePreview, RegistrationRequest, RuntimeStatus, StaffDashboard, WorkflowResult } from './schema';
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
export async function getApplicationAccess(): Promise<ApplicationAccess> {
  const response = await fetch(`${apiBase}/api/v1/identity/access`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'access_unavailable');
  return await response.json() as ApplicationAccess;
}
export async function getStaffDashboard(): Promise<StaffDashboard> {
  const response = await fetch(`${apiBase}/api/v1/staff/dashboard`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'staff_access_unavailable');
  return await response.json() as StaffDashboard;
}
export async function beginEmailVerification() { return await identityPost('/api/v1/identity/email/challenges', {}); }
export async function finishEmailVerification(challengeId: string, otp: string) { await identityPost('/api/v1/identity/email/verify', { challenge_id: challengeId, otp }); }
export async function updateProfile(profile: { first_name: string; last_name: string; address_line1: string; address_line2: string | null; postal_code: string; language: 'en' | 'te' }) {
  await identityPost('/api/v1/identity/me', profile);
}
export async function logout() { await identityPost('/api/v1/identity/logout', {}); }
export async function bootstrapFirstAdministrator() {
  return await identityPost('/api/v1/admin/bootstrap', {});
}
export type AdminStaffOptions = { departments: { option_type: 'DEPARTMENT'; option_id: number; label: string }[];
  designations: { option_type: 'DESIGNATION'; option_id: number; label: string }[] };
export async function getAdminStaffOptions(): Promise<AdminStaffOptions> {
  const response = await fetch(`${apiBase}/api/v1/admin/staff/options`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 403 ? 'admin_access_denied' : 'options_unavailable');
  return await response.json() as AdminStaffOptions;
}
export async function provisionStaff(input: { first_name: string; last_name: string; mobile: string; official_email: string;
  employee_number: string; designation_role_id: number; department_id: number; application_role: 'OFFICER' | 'SUPERVISOR';
  jurisdiction_area_ids: number[] }) {
  return await identityPost('/api/v1/admin/staff', input);
}
export async function beginStaffVerification(contact: string) {
  return await identityPost('/api/v1/identity/staff-verification/challenges', { contact });
}
export async function finishStaffVerification(challengeId: string, contact: string, otp: string) {
  const result = await identityPost('/api/v1/identity/staff-verification/verify', { challenge_id: challengeId, contact, otp });
  return { account_ready: (result as Record<string, unknown>).account_ready === true };
}
export async function provisionCitizen(profile: RegistrationRequest) {
  return await identityPost('/api/v1/admin/citizens', profile);
}
export async function beginProvisionedCitizenVerification(contact: string) {
  return await identityPost('/api/v1/identity/provisioned-citizen/challenges', { contact });
}
export async function finishProvisionedCitizenVerification(challengeId: string, contact: string, otp: string) {
  return await identityPost('/api/v1/identity/provisioned-citizen/verify', { challenge_id: challengeId, contact, otp });
}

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

export type AIIntakeUnderstanding = {
  language: 'en' | 'te' | 'unknown';
  subject: string;
  summary: string;
  clarification_question: string | null;
  uncertainty: string | null;
};
export type GrievanceRecord = {
  ticket_id: number;
  ticket_number: string;
  title: string;
  current_status: string;
  created_at: string;
  description: string;
  language_code: string;
  incident_area_id: number;
  area_label: string;
};

export async function understandIntake(text: string, language: 'en' | 'te'): Promise<AIIntakeUnderstanding> {
  const response = await fetch(`${apiBase}/api/v1/ai/intake/understanding`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  if (!response.ok) throw new Error(response.status === 429 ? 'rate_limit' : 'ai_unavailable');
  return await response.json() as AIIntakeUnderstanding;
}

export async function submitGrievance(input: { idempotency_key: string; title: string; description: string;
  language: 'en' | 'te'; incident_area_id: number; source_channel: 'WEB' | 'MOBILE' }) {
  const response = await fetch(`${apiBase}/api/v1/grievances`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (response.status === 401) throw new Error('session_expired');
  if (response.status === 409) throw new Error('submission_conflict');
  if (!response.ok) throw new Error('submit_unavailable');
  return await response.json() as { ticket_id: number; ticket_number: string; created: boolean; status: string };
}

export async function getGrievances(language: 'en' | 'te'): Promise<GrievanceRecord[]> {
  const response = await fetch(`${apiBase}/api/v1/grievances?language=${language}`, {
    credentials: 'include', cache: 'no-store',
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'list_unavailable');
  return await response.json() as GrievanceRecord[];
}
