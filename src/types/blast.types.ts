export interface BlastStats {
  sms: { used: number; limit: number };
  email: { used: number; limit: number };
}

export interface Blast {
  id: string;
  eventId: string;
  type: 'sms' | 'email';
  message: string;
  subject: string | null;
  recipientCount: number;
  successCount: number;
  failureCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  sentBy: string | null;
  sentByTeamMember: string | null;
  createdAt: string;
}

export interface SendSmsPayload {
  message: string;
}

export interface SendEmailPayload {
  subject?: string;
  message: string;
}
