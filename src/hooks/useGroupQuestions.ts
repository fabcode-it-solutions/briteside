/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { apiClient } from '@/lib/api-client';
import { DraftQuestion, GroupQuestion } from '@/types/group';

// ─── Join Requests (admin view) ──────────────────────────────────────────────

export interface JoinRequestAnswer {
  questionId: string;
  questionText: string;
  answer: string;
  meta?: { type: string };
}

export interface JoinRequestItem {
  id: string;
  userId: string;
  status: 'pending' | 'approved' | 'rejected';
  message?: string | null;
  answers: JoinRequestAnswer[];
  isCompleted: boolean;
  createdAt: string;
  respondedAt?: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image?: string | null;
    username?: string;
  };
}

export interface PaidMemberItem {
  id: string;
  userId: string;
  role: string;
  joinedAt: string;
  message?: string | null;
  answers: JoinRequestAnswer[];
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image?: string | null;
    username?: string;
  };
}

export type JoinRequestsResponse =
  | { type: 'join_requests'; requests: JoinRequestItem[] }
  | { type: 'members'; members: PaidMemberItem[] };

export interface UseGroupJoinRequestsReturn {
  data: JoinRequestsResponse | null;
  loading: boolean;
  error: string | null;
  statusFilter: 'pending' | 'approved' | 'rejected' | '';
  setStatusFilter: (s: 'pending' | 'approved' | 'rejected' | '') => void;
  refetch: () => void;
}

export function useGroupJoinRequests(
  groupId: string | null | undefined
): UseGroupJoinRequestsReturn {
  const [data, setData] = useState<JoinRequestsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('');

  const fetch = useCallback(() => {
    if (!groupId) return;
    setLoading(true);
    setError(null);
    const params: Record<string, string> = { page: '1', limit: '50' };
    if (statusFilter) params.status = statusFilter;
    apiClient
      .get(`/groupQuestions/${groupId}/join-requests`, params)
      .then(res => setData(res.data ?? null))
      .catch(() => setError('Failed to load responses.'))
      .finally(() => setLoading(false));
  }, [groupId, statusFilter]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, statusFilter, setStatusFilter, refetch: fetch };
}

// ─── Shared helper ────────────────────────────────────────────────────────────

function toDraft(q: GroupQuestion): DraftQuestion {
  return {
    localId: q.id,
    questionText: q.questionText,
    sortOrder: q.sortOrder,
    isActive: q.isActive,
    meta: q.meta,
  };
}

// ─── useGroupQuestions (admin mode) ──────────────────────────────────────────
// Full CRUD: fetch, edit drafts, save (create/patch/delete).

export interface UseGroupQuestionsAdminReturn {
  questions: DraftQuestion[];
  loading: boolean;
  isSaving: boolean;
  setQuestions: (questions: DraftQuestion[]) => void;
  save: () => Promise<void>;
}

export function useGroupQuestionsAdmin(
  groupId: string | null | undefined,
  onSaveSuccess?: () => void,
  onSaveError?: () => void
): UseGroupQuestionsAdminReturn {
  const [questions, setQuestions] = useState<DraftQuestion[]>([]);
  const [originalIds, setOriginalIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Fetch on groupId change
  useEffect(() => {
    if (!groupId) return;
    setLoading(true);
    apiClient
      .get(`/groupQuestions/${groupId}/questions`)
      .then(res => {
        const list: GroupQuestion[] = res.data?.questions ?? [];
        setQuestions(list.map(toDraft));
        setOriginalIds(new Set(list.map(q => q.id)));
      })
      .finally(() => setLoading(false));
  }, [groupId]);

  const save = useCallback((): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      if (!groupId) {
        reject(new Error('No groupId'));
        return;
      }
      startTransition(async () => {
        try {
          // Determine which original ids are still present
          const currentIds = new Set(
            questions.filter(q => originalIds.has(q.localId)).map(q => q.localId)
          );

          // 1. Delete removed questions in parallel (async-parallel rule)
          const deletedIds = [...originalIds].filter(id => !currentIds.has(id));
          await Promise.all(
            deletedIds.map(id => apiClient.delete(`/groupQuestions/${groupId}/questions/${id}`))
          );

          // 2. Upsert sequentially to preserve sort order
          for (const q of questions) {
            const body = {
              questionText: q.questionText.trim(),
              sortOrder: q.sortOrder,
              isActive: q.isActive,
              meta: q.meta,
            };
            if (originalIds.has(q.localId)) {
              await apiClient.put(`/groupQuestions/${groupId}/questions/${q.localId}`, body);
            } else {
              const res = await apiClient.post(`/groupQuestions/${groupId}/questions`, body);
              const created: GroupQuestion = res.data?.question ?? res.data?.question;
              if (created) {
                // Use functional setState for stable callback (rerender-functional-setstate rule)
                setOriginalIds(prev => new Set([...prev, created.id]));
              }
            }
          }

          onSaveSuccess?.();
          resolve();
        } catch (err) {
          onSaveError?.();
          reject(err);
        }
      });
    });
  }, [groupId, questions, originalIds, onSaveSuccess, onSaveError]);

  return { questions, loading, isSaving: isPending, setQuestions, save };
}

// ─── useGroupQuestionsReadOnly (join modal) ───────────────────────────────────
// Fetches active questions once per groupId. Uses fetchedForRef so opening the
// modal multiple times does NOT re-fetch (async-parallel / dedup pattern).

export interface UseGroupQuestionsReadOnlyReturn {
  questions: GroupQuestion[];
  loading: boolean;
}

export function useGroupQuestionsReadOnly(
  groupId: string | null | undefined,
  enabled: boolean
): UseGroupQuestionsReadOnlyReturn {
  const [questions, setQuestions] = useState<GroupQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  // Track which groupId we have already fetched to avoid re-fetching on each open
  // (mirrors the fetchedForRef pattern used in the original GroupModal)
  const fetchedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !groupId) return;
    if (fetchedForRef.current === groupId) return; // already fetched
    fetchedForRef.current = groupId;

    setLoading(true);
    apiClient
      .get(`/groupQuestions/${groupId}/questions`)
      .then(res => {
        const list: GroupQuestion[] = res.data?.questions ?? [];
        setQuestions(list.filter(q => q.isActive));
      })
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [enabled, groupId]);

  return { questions, loading };
}
