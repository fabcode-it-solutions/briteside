'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { apiClient } from '@/lib/api-client';
import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, X } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import { GroupQuestion, QuestionAnswer } from '@/types/group';
import { useGroupQuestionsReadOnly } from '@/hooks/useGroupQuestions';
import { startDirectGroupCheckout } from '@/utils/groupCheckout';

interface GroupJoinModalProps {
  groupId: string;
  groupSlug?: string;
  groupName?: string;
  isPaid?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
      statusCode?: number;
      details?: { missing?: { id: string; questionText: string }[] };
    };
  };
  message?: string;
}

function AnswerInput({
  question,
  value,
  hasError,
  onChange,
}: {
  question: GroupQuestion;
  value: string;
  hasError: boolean;
  onChange: (v: string) => void;
}) {
  const baseClass = `w-full rounded-lg border bg-white/5 px-3 py-2 text-sm  text-primary dark:text-white placeholder:text-primary/40 focus:outline-none focus:border-emerald-500 transition ${hasError ? 'border-red-500/60' : 'border-white/15'}`;

  if (question.meta.type === 'yes_no') {
    return (
      <div className="flex gap-3">
        {(['yes', 'no'] as const).map(opt => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`flex-1 rounded-lg border py-2 text-sm font-medium capitalize transition ${value === opt ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400' : `border-white/15 text-primary/70 hover:border-white/30 ${hasError ? 'border-red-500/60' : ''}`}`}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  if (question.meta.type === 'single_choice') {
    return (
      <div className="flex flex-col gap-2">
        {question.meta.options.map(opt => (
          <label
            key={opt}
            className="flex items-center gap-2 cursor-pointer text-sm text-primary/80"
          >
            <input
              type="radio"
              name={question.id}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="accent-emerald-500"
            />
            {opt}
          </label>
        ))}
      </div>
    );
  }

  if (question.meta.type === 'multi_choice') {
    const selected = value ? value.split(',').filter(Boolean) : [];
    const toggle = (opt: string) => {
      const next = selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt];
      onChange(next.join(','));
    };
    return (
      <div className="flex flex-col gap-2">
        {question.meta.options.map(opt => (
          <label
            key={opt}
            className="flex items-center gap-2 cursor-pointer text-sm text-primary/80"
          >
            <input
              type="checkbox"
              value={opt}
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
              className="accent-emerald-500"
            />
            {opt}
          </label>
        ))}
      </div>
    );
  }

  // text
  return (
    <textarea
      rows={2}
      placeholder={question.meta.placeholder ?? 'Your answer…'}
      value={value}
      onChange={e => onChange(e.target.value)}
      className={`${baseClass} resize-none`}
    />
  );
}

const GroupJoinModal = ({
  groupId,
  groupSlug,
  groupName = 'this group',
  isPaid = false,
  isOpen,
  onClose,
  onSuccess,
}: GroupJoinModalProps) => {
  const toast = useToast();
  const router = useRouter();

  // fetch active questions once per groupId; hook deduplicates via ref
  const { questions, loading: questionsLoading } = useGroupQuestionsReadOnly(groupId, isOpen);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errorIds, setErrorIds] = useState<Set<string>>(new Set());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinStatus, setJoinStatus] = useState<'idle' | 'pending' | null>(null);

  // Reset answers/state when modal opens for a new session
  useEffect(() => {
    if (isOpen) {
      setAnswers({});
      setErrorIds(new Set());
      setError(null);
      setLoading(false);
      setJoinStatus(null);
    }
  }, [isOpen]);

  const setAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setErrorIds(prev => {
      if (!prev.has(questionId)) return prev;
      const next = new Set(prev);
      next.delete(questionId);
      return next;
    });
  };

  const handleJoin = async () => {
    setLoading(true);
    setError(null);

    const builtAnswers: QuestionAnswer[] = questions.map(q => ({
      questionId: q.id,
      answer: answers[q.id] ?? '',
      meta: q.meta,
    }));

    try {
      const result = await apiClient.post(`/groups/join/${groupId}`, { answers: builtAnswers });
      const status = result?.data?.data?.status ?? result?.data?.status;

      if (status === 'joined') {
        toast.success(`Welcome to ${groupName}!`, 'You have successfully joined the group.');
        onSuccess?.();
        onClose();
      } else if (status === 'awaiting_payment') {
        if (isPaid) {
          await startDirectGroupCheckout(groupId, groupSlug ?? groupId, setLoading);
          return;
        }

        const redirectTo = result?.data?.data?.redirectTo;
        if (typeof redirectTo === 'string' && redirectTo.length > 0) {
          onClose();
          if (/^https?:\/\//i.test(redirectTo)) {
            window.location.href = redirectTo;
          } else {
            router.push(redirectTo);
          }
          return;
        }

        onClose();
        router.push(
          groupSlug ? `/groups/${groupSlug}/subscription` : `/groups/${groupId}/subscription`
        );
      } else {
        // pending
        setJoinStatus('pending');
      }
    } catch (err) {
      const apiError = err as ApiError;
      const missing = apiError.response?.data?.details?.missing;
      if (missing?.length) {
        setErrorIds(new Set(missing.map(m => m.id)));
        setError('Please answer all required questions.');
      } else {
        setError(
          apiError.response?.data?.message ?? apiError.message ?? 'Failed to send join request.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const hasQuestions = questions.length > 0;

  return (
    <Dialog.Root open={isOpen} onOpenChange={open => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" />

        <Dialog.Content className="fixed z-50 left-1/2 top-1/2 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-black border border-white/10 p-6  text-primary dark:text-white shadow-xl focus:outline-none max-h-[85vh] overflow-y-auto">
          <Dialog.Close asChild>
            <button
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-1 text-primary/60 hover: text-primary dark:text-white hover:bg-white/10 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </Dialog.Close>

          {joinStatus === 'pending' ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <Clock className="h-10 w-10 text-amber-400" />
              <Dialog.Title className="text-xl font-semibold">Request Submitted</Dialog.Title>
              <p className="text-sm text-primary/70">
                Your request to join <span className="font-semibold text-primary">{groupName}</span>{' '}
                has been submitted. You&rsquo;ll be notified once an admin reviews it.
              </p>
              <button
                onClick={() => {
                  onSuccess?.();
                  onClose();
                }}
                className="mt-2 rounded-xl bg-emerald-500 px-6 py-2 text-sm font-semibold text-black hover:bg-emerald-600 transition"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <Dialog.Title className="text-xl font-semibold pr-8">
                {isPaid ? 'Subscribe to Group' : 'Join Group'}
              </Dialog.Title>

              {questionsLoading ? (
                <div className="mt-4 space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-14 rounded-lg bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : hasQuestions ? (
                <div className="mt-4 space-y-5">
                  <p className="text-sm text-primary/70">
                    Please answer the following questions to {isPaid ? 'subscribe to' : 'join'}{' '}
                    <span className="font-semibold text-primary">{groupName}</span>.
                  </p>
                  {questions.map(q => (
                    <div key={q.id} className="space-y-1.5">
                      <label
                        className={`text-sm font-medium ${errorIds.has(q.id) ? 'text-red-400' : 'text-primary/90'}`}
                      >
                        {q.questionText}
                        {errorIds.has(q.id) && (
                          <span className="ml-1 text-xs text-red-400">Required</span>
                        )}
                      </label>
                      <AnswerInput
                        question={q}
                        value={answers[q.id] ?? ''}
                        hasError={errorIds.has(q.id)}
                        onChange={v => setAnswer(q.id, v)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-primary/70">
                  {isPaid ? (
                    <>
                      Continue to checkout to complete your subscription for{' '}
                      <span className="font-semibold text-primary">{groupName}</span>.
                    </>
                  ) : (
                    <>
                      Are you sure you want to send a request to join{' '}
                      <span className="font-semibold text-primary">{groupName}</span>?
                    </>
                  )}
                </p>
              )}

              {error && (
                <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                  {error}
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <Dialog.Close asChild>
                  <button
                    disabled={loading}
                    className="flex-1 rounded-xl border border-white/20 py-2 text-sm font-medium text-primary/80 hover:bg-white/5 transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </Dialog.Close>

                <button
                  onClick={handleJoin}
                  disabled={loading || questionsLoading}
                  className="flex-1 rounded-xl bg-emerald-500 py-2 text-sm font-semibold text-black hover:bg-emerald-600 transition disabled:opacity-60"
                >
                  {loading ? 'Submitting…' : isPaid ? 'Continue to Checkout' : 'Confirm'}
                </button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default GroupJoinModal;
