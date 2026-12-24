export type ReportEntity = 'USER' | 'GROUP' | 'MESSAGE';
export const MAX_DESCRIPTION = 1000;

// Values must match the enums accepted by src/routes/reports.ts.
export const REPORT_REASONS: Record<ReportEntity, Array<[string, string]>> = {
  USER: [['HARASSMENT', 'Harassment'], ['SPAM', 'Spam'], ['IMPERSONATION', 'Impersonation'], ['INAPPROPRIATE', 'Inappropriate behaviour'], ['OTHER', 'Other']],
  GROUP: [['INAPPROPRIATE', 'Inappropriate content'], ['HARASSMENT', 'Harassment'], ['SPAM', 'Spam'], ['SUSPICIOUS', 'Suspicious activity'], ['OTHER', 'Other']],
  MESSAGE: [['HARASSMENT', 'Harassment'], ['HATE', 'Hate speech'], ['SPAM', 'Spam'], ['INAPPROPRIATE', 'Inappropriate content'], ['OTHER', 'Other']],
};

const ERRORS: Record<number, string> = {
  400: 'Please check your report and try again.',
  401: 'Your session has expired. Please sign in again.',
  404: 'This item is no longer available to report.',
  429: 'You have sent too many reports. Please try again later.',
};

export async function submitReport(report: { entityType: ReportEntity; targetId: string | number; reason: string; description: string }) {
  let response: Response;
  try {
    response = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(report) });
  } catch {
    throw new Error('Network problem. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.received) throw new Error(ERRORS[response.status] ?? 'The server could not save your report. Please try again.');
  return { duplicate: Boolean(data.duplicate) };
}
