// reportReasons.ts
export const REPORT_REASONS = [
  'Spam or misleading',
  'Harassment or bullying',
  'Hate speech or discrimination',
  'Violence or dangerous content',
  'Nudity or sexual content',
  'False information',
  'Copyright or intellectual property violation',
  'Other',
] as const;

export type ReportType = 'user' | 'post' | 'group' | 'event' | 'social_chat' | 'discussion';

export type ReportReason = (typeof REPORT_REASONS)[number];
