'use client';

import { apiClient } from '@/lib/api-client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { useToast } from '@/contexts/ToastContext';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface StoredAnswer {
  questionId: string;
  questionText: string;
  answer: string;
  meta?: { type: string };
}

interface JoinRequest {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  userId: string;
  groupId: string;
  firstName: string;
  lastName: string;
  email: string;
  image: string | null;
  answers?: StoredAnswer[];
}

type PendingAction = {
  request: JoinRequest;
  status: 'approved' | 'rejected';
} | null;

function AnswersList({ answers }: { answers: StoredAnswer[] }) {
  if (!answers.length) return null;
  return (
    <div className="mt-3 ml-12 space-y-2 rounded-lg border border-border bg-muted/30 p-3">
      {answers.map(a => (
        <div key={a.questionId} className="space-y-0.5">
          <p className="text-xs font-medium text-muted-foreground">{a.questionText}</p>
          <p className="text-sm">
            {a.answer || <span className="italic text-muted-foreground">No answer</span>}
          </p>
        </div>
      ))}
    </div>
  );
}

export function JoinRequestsSection({ groupId }: { groupId: string }) {
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const toast = useToast();

  const fetchJoinRequests = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/groups/joinRequests/${groupId}`);
      const requests = res.data?.data?.data?.requests || res.data?.data?.requests || [];
      setJoinRequests(requests);
    } catch (error) {
      console.error('Error fetching join requests:', error);
      toast.error('Failed to load join requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (
    userId: string,
    requestId: string,
    status: 'approved' | 'rejected'
  ) => {
    try {
      setUpdatingId(`${requestId}-${status}`);
      await apiClient.patch(`/groups/updateJoinRequestStatus/${requestId}`, {
        userId,
        status,
      });
      setJoinRequests(prev => prev.map(req => (req.userId === userId ? { ...req, status } : req)));
      toast.success(status === 'approved' ? 'Request accepted successfully.' : 'Request rejected.');
    } catch (error) {
      console.error('Error updating join request status:', error);
      toast.error(
        status === 'approved'
          ? 'Failed to accept request. Please try again.'
          : 'Failed to reject request. Please try again.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    await handleUpdateStatus(
      pendingAction.request.userId,
      pendingAction.request.id,
      pendingAction.status
    );
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (groupId) fetchJoinRequests();
  }, [groupId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loading && joinRequests.length === 0) {
    return null;
  }

  return (
    <section className="p-4 border rounded-lg space-y-4 shadow-sm">
      <h2 className="text-lg font-medium">Join Requests</h2>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading requests...</p>
      ) : (
        <ul className="">
          {joinRequests.map(r => {
            console.log('Join request:', r);
            const hasAnswers = Array.isArray(r.answers) && r.answers.length > 0;
            const isExpanded = expandedIds.has(r.id);
            return (
              <li key={r.id} className="py-3 border-b last:border-0 border-border">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    {r.image ? (
                      <Image
                        src={r.image}
                        alt={`${r.firstName} ${r.lastName}`}
                        width={36}
                        height={36}
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-sm">
                        {r.firstName?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium">
                          {r.firstName} {r.lastName}
                        </p>
                        {hasAnswers && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(r.id)}
                            className="text-muted-foreground hover:text-foreground transition"
                            aria-label={isExpanded ? 'Hide answers' : 'Show answers'}
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{r.email}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {r.status === 'pending' ? (
                      <>
                        <button
                          onClick={() => setPendingAction({ request: r, status: 'approved' })}
                          disabled={updatingId === `${r.id}-approved`}
                          className="inline-flex items-center  text-primary dark:text-white dark:text-white justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary hover:bg-primary/90 h-10 px-4 py-2 flex-1"
                        >
                          {updatingId === `${r.id}-approved` ? 'Accepting...' : 'Accept'}
                        </button>
                        <button
                          onClick={() => setPendingAction({ request: r, status: 'rejected' })}
                          disabled={updatingId === `${r.id}-rejected`}
                          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                        >
                          {updatingId === `${r.id}-rejected` ? 'Rejecting...' : 'Reject'}
                        </button>
                      </>
                    ) : (
                      <span
                        className={`text-sm font-medium ${
                          r.status === 'approved' ? 'text-green-600' : 'text-red-500'
                        }`}
                      >
                        {r.status === 'approved' ? 'Approved' : 'Rejected'}
                      </span>
                    )}
                  </div>
                </div>

                {hasAnswers && isExpanded && <AnswersList answers={r.answers!} />}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmationModal
        isOpen={!!pendingAction}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
        title={pendingAction?.status === 'approved' ? 'Accept Request' : 'Reject Request'}
        message={
          pendingAction?.status === 'approved'
            ? `Are you sure you want to accept ${pendingAction.request.firstName} ${pendingAction.request.lastName}'s request to join the group?`
            : `Are you sure you want to reject ${pendingAction?.request.firstName} ${pendingAction?.request.lastName}'s request? They will not be able to join.`
        }
        confirmButtonText={pendingAction?.status === 'approved' ? 'Accept' : 'Reject'}
        cancelButtonText="Cancel"
        variant={pendingAction?.status === 'approved' ? 'info' : 'danger'}
      />
    </section>
  );
}
