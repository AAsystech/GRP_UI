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
export type StaffCase = {
  ticket_id: number;
  ticket_number: string;
  title: string;
  description: string;
  current_status: string;
  priority: string | null;
  created_at: string;
  language_code: 'en' | 'te';
  incident_area_id: number | null;
  area_label: string | null;
  department_name: string | null;
  routing_state: string | null;
  routing_reason: string | null;
  status_history: { old_status: string | null; new_status: string; changed_at: string; change_reason: string | null }[];
  comments: { comment_id: number; comment_text: string; visibility: 'PUBLIC'|'INTERNAL'; created_at: string }[];
  attachments: { attachment_id: number; file_name: string; file_type: string; uploaded_at: string }[];
  recommendation: { model_name: string; prompt_version: string; recommendation_state: string; requires_human_review: boolean; recommended_priority: string | null; recommended_department_id: number | null } | null;
  action_plan: { plan_id: number; state: string; review_note: string | null; reviewed_at: string | null;
    actions: { action_id: number; sequence_no: number; description: string; evidence_to_collect: string[]; state: string }[] } | null;
};
export async function getStaffCase(ticketId: number): Promise<StaffCase> {
  const response = await fetch(`${apiBase}/api/v1/staff/cases/${ticketId}`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'case_unavailable');
  const detail = await response.json() as Partial<StaffCase>;
  // Keep older and partial server responses from crashing the case screen.
  return {
    ...detail,
    status_history: Array.isArray(detail.status_history) ? detail.status_history : [],
    comments: Array.isArray(detail.comments) ? detail.comments : [],
    attachments: Array.isArray(detail.attachments) ? detail.attachments : [],
  } as StaffCase;
}
export async function setStaffAvailability(status: 'AVAILABLE'|'UNAVAILABLE') {
  return await identityPost('/api/v1/staff/availability', { status });
}
export async function reviewStaffActionPlan(ticketId: number, planId: number, decision: 'APPROVE'|'REJECT', note?: string) {
  const response = await fetch(`${apiBase}/api/v1/staff/cases/${ticketId}/action-plans/${planId}/review`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision, note: note ?? null }),
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'review_unavailable');
  return await response.json() as { plan_id: number; state: string };
}
export async function startStaffWork(ticketId: number) {
  const response = await fetch(`${apiBase}/api/v1/staff/cases/${ticketId}/start-work`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}',
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'start_unavailable');
  return await response.json() as { current_status: string };
}
export async function addStaffComment(ticketId: number, commentText: string, visibility: 'PUBLIC'|'INTERNAL') {
  const response = await fetch(`${apiBase}/api/v1/staff/cases/${ticketId}/comments`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment_text: commentText, visibility }),
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'update_unavailable');
}
export async function updatePreferredLanguage(language: 'en'|'te') {
  await identityPost('/api/v1/identity/language', { language });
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
  location_query: string | null;
  location_candidate_ids: number[];
  issue_category_id: number | null;
  priority_recommendation: string | null;
  location_matches: IncidentLocation[];
  draft_id: string;
  transcript: string;
};

export type ClarificationExchange = { question: string; answer: string };

export type IncidentLocation = {
  area_id: number;
  country_id: number;
  parent_area_id: number | null;
  area_kind: string;
  label: string;
  parent_path: string;
  official_code: string | null;
};

export type GrievanceRecord = {
  ticket_id: number;
  ticket_number: string;
  title: string;
  current_status: string;
  created_at: string;
  description: string;
  language_code: string;
  priority: string | null;
  incident_area_id: number | null;
  area_label: string;
  summary: string | null;
  department_name: string | null;
  officer_name: string | null;
  officer_designation: string | null;
  officer_public_email: string | null;
  routing_state: string | null;
  routing_reason: string | null;
  status_history: { status: string; changed_at: string }[];
};

export async function understandIntake(text: string, language: 'en' | 'te', externalAiConsent: boolean,
  clarificationHistory: ClarificationExchange[] = []): Promise<AIIntakeUnderstanding> {
  const response = await fetch(`${apiBase}/api/v1/ai/intake/understanding`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language, external_ai_consent: externalAiConsent, clarification_history: clarificationHistory }),
  });
  if (!response.ok) throw new Error(response.status === 429 ? 'rate_limit' : response.status === 428 ? 'consent_required' : 'ai_unavailable');
  return await response.json() as AIIntakeUnderstanding;
}

export async function understandVoiceIntake(input: { audio_base64: string; audio_format: 'webm'|'m4a'|'mp4'|'wav'|'mp3'; language: 'en'|'te'; external_ai_consent: boolean }) {
  const response = await fetch(`${apiBase}/api/v1/ai/intake/voice`, { method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  if (!response.ok) throw new Error(response.status === 429 ? 'rate_limit' : response.status === 428 ? 'consent_required' : 'ai_unavailable');
  return await response.json() as AIIntakeUnderstanding;
}

export async function synthesizeSpeech(text: string, language: 'en'|'te', externalAiConsent: boolean): Promise<ArrayBuffer> {
  const response = await fetch(`${apiBase}/api/v1/ai/speech`, { method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, language, external_ai_consent: externalAiConsent }) });
  if (!response.ok) throw new Error(response.status === 429 ? 'rate_limit' : 'speech_unavailable');
  return await response.arrayBuffer();
}

export async function searchIncidentLocations(query: string, language: 'en'|'te'): Promise<IncidentLocation[]> {
  const params = new URLSearchParams({ query, language });
  const response = await fetch(`${apiBase}/api/v1/geography/search?${params.toString()}`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'location_unavailable');
  return await response.json() as IncidentLocation[];
}

type GrievanceSubmitBase = { idempotency_key: string; language: 'en'|'te'; external_ai_consent: boolean;
  source_channel: 'WEB'|'MOBILE'; attachment?: { file_name: string; content_type: 'image/jpeg'|'image/png'|'application/pdf'; content_base64: string } };
type GrievanceTextSubmit = GrievanceSubmitBase & { input_mode: 'TEXT'; description: string };
type GrievanceVoiceSubmit = GrievanceSubmitBase & { input_mode: 'VOICE'; audio_base64: string; audio_format: 'webm'|'m4a' };

export async function submitGrievance(input: GrievanceTextSubmit | GrievanceVoiceSubmit) {
  const response = await fetch(`${apiBase}/api/v1/grievances`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (response.status === 401) throw new Error('session_expired');
  if (response.status === 409) throw new Error('submission_conflict');
  if (!response.ok) throw new Error('submit_unavailable');
  if (input.attachment && (response.status === 413 || response.status === 422)) throw new Error('attachment_invalid');
  return await response.json() as { ticket_id: number; ticket_number: string; created: boolean; status: string; routing_state: string; attachment_stored: boolean };
}

export async function confirmGrievanceLocation(ticketId: number, areaId: number): Promise<void> {
  const response = await fetch(`${apiBase}/api/v1/grievances/${ticketId}/location`, { method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ area_id: areaId }) });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'location_unavailable');
}

export async function addGrievanceAttachment(ticketId: number, fileName: string, contentType: 'image/jpeg'|'image/png'|'application/pdf', contentBase64: string) {
  const response = await fetch(`${apiBase}/api/v1/grievances/${ticketId}/attachments`, { method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_name: fileName, content_type: contentType, content_base64: contentBase64 }) });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'attachment_unavailable');
  return await response.json() as { status: 'stored'; attachment_id: number };
}

export type CitizenMessage = { ticket_id: number; ticket_number: string; comment_text: string; created_at: string };
export async function getCitizenMessages(): Promise<CitizenMessage[]> {
  const response = await fetch(`${apiBase}/api/v1/identity/messages`, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'messages_unavailable');
  return await response.json() as CitizenMessage[];
}

export function bytesToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const hasB = i + 1 < bytes.length;
    const hasC = i + 2 < bytes.length;
    const b = hasB ? bytes[i + 1] : 0;
    const c = hasC ? bytes[i + 2] : 0;
    result += alphabet[a >> 2];
    result += alphabet[((a & 3) << 4) | (b >> 4)];
    result += hasB ? alphabet[((b & 15) << 2) | (c >> 6)] : '=';
    result += hasC ? alphabet[c & 63] : '=';
  }
  return result;
}

export async function getGrievances(language: 'en' | 'te'): Promise<GrievanceRecord[]> {
  const response = await fetch(`${apiBase}/api/v1/grievances?language=${language}`, {
    credentials: 'include', cache: 'no-store',
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'session_expired' : 'list_unavailable');
  return await response.json() as GrievanceRecord[];
}
