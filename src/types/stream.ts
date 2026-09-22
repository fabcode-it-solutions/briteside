export interface Participant {
  user_id: string;
  role?: string;
}

export interface Call {
  id: string;
  cid?: string;
  type?: string;
  created_by_user_id?: string;
  members?: Participant[];
  ongoing?: boolean;
  custom?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
  ended_at?: string;
}

export interface CallCreateInput {
  cid?: string;
  type?: string;
  members?: Participant[];
  custom?: Record<string, unknown>;
}

export interface InitiateCallInput {
  callType: string;
  members?: Participant[];
  custom?: Record<string, unknown>;
  callId?: string;
}

export interface CallStatusUpdate {
  ongoing?: boolean;
  ended_at?: string;
  updated_at?: string;
}

export interface CallEvent {
  event: string;
  user_id?: string;
  metadata?: Record<string, unknown>;
  timestamp?: string;
}

export interface CallToken {
  token: string;
}

export interface ListCallsFilters {
  created_by_user_id?: string;
}

export type StreamAPIResponse<T = unknown> = {
  success: boolean;
  data: T;
};
