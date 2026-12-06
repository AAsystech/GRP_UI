import type { IntakePreview, RuntimeStatus, WorkflowResult } from './schema';
import { Platform } from 'react-native';

const defaultBase = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';
const apiBase = process.env.EXPO_PUBLIC_API_URL ?? defaultBase;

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
