'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { MembershipQuestionsCard } from '@/components/groups/forms/groupForm/MembershipQuestionsCard';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/contexts/ToastContext';
import { ArrowLeft, Save, ChevronDown, ChevronUp, Filter, Users, FileText } from 'lucide-react';
import { useGroupBySlug } from '@/hooks/useGroups';
import {
  useGroupQuestionsAdmin,
  useGroupJoinRequests,
  type JoinRequestItem,
  type JoinRequestAnswer,
  type PaidMemberItem,
} from '@/hooks/useGroupQuestions';
import { cn } from '@/lib/utils';

// ─── Inline sub-components ──────────────────────────────────────────────────

function AnswerCard({ answer }: { answer: JoinRequestAnswer }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium text-muted-foreground">{answer.questionText}</p>
      <p className="text-sm">
        {answer.answer || <span className="italic text-muted-foreground">No answer</span>}
      </p>
    </div>
  );
}

function RequestRow({ request }: { request: JoinRequestItem }) {
  const [expanded, setExpanded] = useState(false);
  const hasAnswers = request.answers.length > 0;
  const { user } = request;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/15 text-yellow-600 border-yellow-500/30',
    approved: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
    rejected: 'bg-red-500/15 text-red-600 border-red-500/30',
  };

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        onClick={() => hasAnswers && setExpanded(p => !p)}
        className={cn(
          'w-full flex items-center gap-3 p-3 text-left transition-colors',
          hasAnswers && 'hover:bg-muted/40 cursor-pointer'
        )}
        disabled={!hasAnswers}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={`${user.firstName} ${user.lastName}`}
            width={36}
            height={36}
            className="rounded-full object-cover shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm font-medium shrink-0">
            {user.firstName?.[0]?.toUpperCase() ?? '?'}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">
              {user.firstName} {user.lastName}
            </span>
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.5 rounded-full border font-semibold capitalize',
                statusColors[request.status] ?? ''
              )}
            >
              {request.status}
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasAnswers && (
            <span className="text-xs text-muted-foreground">
              {request.answers.length} answer{request.answers.length !== 1 ? 's' : ''}
            </span>
          )}
          {hasAnswers &&
            (expanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ))}
        </div>
      </button>

      {expanded && hasAnswers && (
        <div className="border-t border-border bg-muted/20 p-3 space-y-3">
          {request.answers.map(a => (
            <AnswerCard key={a.questionId} answer={a} />
          ))}
        </div>
      )}
    </div>
  );
}

function MemberRow({ member }: { member: PaidMemberItem }) {
  const [expanded, setExpanded] = useState(false);
  const hasAnswers = member.answers.length > 0;
  const { user } = member;
  console.log('Member item:', member);
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => hasAnswers && setExpanded(p => !p)}
        className={cn(
          'w-full flex items-center gap-3 p-3 text-left transition-colors',
          hasAnswers && 'hover:bg-muted/40 cursor-pointer'
        )}
        disabled={!hasAnswers}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={`${user.firstName} ${user.lastName}`}
            width={36}
            height={36}
            className="rounded-full object-cover shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm font-medium shrink-0">
            {user.firstName?.[0]?.toUpperCase() ?? '?'}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground capitalize">{member.role}</span>
          {hasAnswers && (
            <>
              <span className="text-xs text-muted-foreground">
                {member.answers.length} answer{member.answers.length !== 1 ? 's' : ''}
              </span>
              {expanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </>
          )}
        </div>
      </button>

      {expanded && hasAnswers && (
        <div className="border-t border-border bg-muted/20 p-3 space-y-3">
          {member.answers.map(a => (
            <AnswerCard key={a.questionId} answer={a} />
          ))}
        </div>
      )}
    </div>
  );
}

const STATUS_OPTIONS = [
  { label: 'All', value: '' as const },
  { label: 'Pending', value: 'pending' as const },
  { label: 'Approved', value: 'approved' as const },
  { label: 'Rejected', value: 'rejected' as const },
];

function ResponsesTab({ groupId }: { groupId: string }) {
  const { data, loading, error, statusFilter, setStatusFilter } = useGroupJoinRequests(groupId);
  console.log('Join requests data:', data, 'Status filter:', statusFilter);
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 w-full bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!data) return null;

  // Paid group → show members list with answers
  if (data.type === 'members') {
    const { members } = data;
    console.log('Paid members:', members);
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          This is a paid group — members join automatically after checkout.
        </p>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No members yet.</p>
        ) : (
          <div className="space-y-2">
            {members.map(m => (
              <MemberRow key={m.id} member={m} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Free group → show join requests with status filter
  const { requests } = data;
  return (
    <div className="space-y-4">
      {/* Status filter pills */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
        {STATUS_OPTIONS.map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={cn(
              'text-xs px-3 py-1 rounded-full border font-medium transition-colors',
              statusFilter === opt.value
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-transparent text-muted-foreground border-border hover:border-foreground/30'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-10">
          <Users className="h-10 w-10 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {statusFilter ? `No ${statusFilter} requests.` : 'No join requests yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {requests.map(r => (
            <RequestRow key={r.id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function GroupQuestionsPage() {
  const params = useParams();
  const groupSlug = params.groupId as string;
  const { groupId, group, loading: groupLoading } = useGroupBySlug(groupSlug);
  const router = useRouter();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('questions');

  const {
    questions,
    loading: questionsLoading,
    isSaving,
    setQuestions,
    save,
  } = useGroupQuestionsAdmin(
    groupId,
    () => toast.success('Questions saved successfully.'),
    () => toast.error('Failed to save questions. Please try again.')
  );

  // Access guard
  useEffect(() => {
    if (groupLoading || !group) return;
    const membership = group.currentUserMembership;
    if (!membership?.isJoined || membership.role !== 'admin') {
      router.replace(`/groups/${groupSlug}`);
    }
  }, [group, groupLoading, groupSlug, router]);

  const loading = groupLoading || questionsLoading;

  return (
    <div className="max-w-2xl mx-auto sm:p-6 space-y-6 mb-14 sm:mb-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/groups/${groupSlug}/settings`)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Settings
          </Button>
          <h1 className="text-2xl font-bold">Membership Questions</h1>
        </div>

        {activeTab === 'questions' && (
          <Button size="sm" disabled={isSaving || loading} onClick={() => save()}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving…' : 'Save'}
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="w-full">
          <TabsTrigger value="questions" className="flex-1 gap-1.5">
            <FileText className="h-4 w-4" />
            Questions
          </TabsTrigger>
          <TabsTrigger value="responses" className="flex-1 gap-1.5">
            <Users className="h-4 w-4" />
            Responses
          </TabsTrigger>
        </TabsList>

        {/* ── Questions tab ─── */}
        <TabsContent value="questions" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            These questions are shown to users who request to join or subscribe. Only available for
            private or paid groups.
          </p>

          {loading ? (
            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-14 w-full bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <MembershipQuestionsCard
              questions={questions}
              disabled={isSaving}
              onChange={setQuestions}
            />
          )}
        </TabsContent>

        {/* ── Responses tab ─── */}
        <TabsContent value="responses">
          {groupId ? (
            <ResponsesTab groupId={groupId} />
          ) : (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 w-full bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
