/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { motion } from 'framer-motion';
import { Loader2, MessageSquare, ThumbsUp, Bell, Share } from 'lucide-react';
import { useParams } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { useUserStore } from '@/stores/userStore';
import DiscussionReplies from './DiscussionReplies';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { formatRelativeTime } from '@/lib/formatTime';
import { Card } from '@/components/ui/Card';
import DiscussionShareModal from './ShareDiscussionModal';
import { useDiscussion, Discussion } from '@/hooks/useDiscussion';
import { ReadMore } from '@/components/ui/ReadMore';
import Image from 'next/image';

interface Category {
  id: string;
  name: string;
}

interface PublicDiscussionsViewProps {
  onDeleteRequest?: (id: string) => void;
  onReplyCountChange?: (delta: number) => void;
}

// ─── Skeletons ────────────────────────────────────────────────────────────────

const DiscussionCardSkeleton = () => (
  <div className="bg-card border border-border rounded-lg shadow-sm p-6 animate-pulse">
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-full bg-muted" />
      <div className="flex-1 space-y-3">
        <div className="h-4 w-2/3 bg-muted rounded" />
        <div className="space-y-2">
          <div className="h-3 w-full bg-muted rounded" />
          <div className="h-3 w-5/6 bg-muted rounded" />
        </div>
        <div className="h-3 w-1/3 bg-muted rounded" />
        <div className="flex gap-4 pt-2">
          <div className="h-8 w-20 bg-muted rounded-md" />
          <div className="h-8 w-24 bg-muted rounded-md" />
          <div className="h-8 w-20 bg-muted rounded-md" />
          <div className="h-8 w-20 bg-muted rounded-md" />
        </div>
      </div>
    </div>
  </div>
);

const DiscussionsSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <DiscussionCardSkeleton key={i} />
    ))}
  </div>
);

// ─── Per-card component using the hook ───────────────────────────────────────

function DiscussionCard({
  initial,
  currentUserId,
  onDelete,
}: {
  initial: Discussion;
  currentUserId?: string;
  onDelete: (id: string) => void;
}) {
  const { discussion, toggleLike, toggleSubscribe, updateReplyCount } = useDiscussion(initial.id);

  // Use hook data if loaded, otherwise fall back to the initial prop data
  const d = discussion ?? initial;

  // Share modal state local to card
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <>
      <Card>
        <motion.div
          className="relative flex items-start p-6 hover:shadow-md transition"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Delete button */}
          {currentUserId === d.user.id && (
            <button
              onClick={() => onDelete(d.id)}
              className="absolute top-3 right-3 rounded-full transition-colors bg-transparent"
              title="Delete Discussion"
              style={{ zIndex: 2 }}
            >
              <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-500 transition-colors" />
            </button>
          )}

          {/* Avatar */}
          <div className="flex-shrink-0 mr-4">
            {d.user.profileImage ? (
              <div className="relative">
                {/* Story indicator wrapper */}
                <div
                  className={`rounded-full ${d.user.hasStory ? 'p-[2px] bg-gradient-to-tr from-orange-500 to-orange-400' : ''}`}
                >
                  <Image
                    src={d.user.profileImage || ''}
                    alt={d.user.name}
                    width={40}
                    height={40}
                    className={`rounded-full object-cover ${
                      d.user.hasStory ? 'border-2 border-background' : ''
                    }`}
                  />
                </div>
              </div>
            ) : (
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  d.user.hasStory
                    ? 'p-[3px] bg-gradient-to-tr from-orange-500 to-orange-400'
                    : 'bg-accent'
                }`}
              >
                <div
                  className={`rounded-full flex items-center justify-center ${
                    d.user.hasStory ? 'w-full h-full bg-card' : 'w-full h-full bg-accent'
                  }`}
                >
                  <span className="text-foreground font-semibold">
                    {d.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-semibold  text-primary dark:text-white hover:text-primary/90 transition-colors cursor-pointer">
                {d.title}
              </h4>
              {d.groupName && (
                <span className="text-xs bg-accent text-foreground px-2 py-1 rounded-full">
                  {d.groupName}
                </span>
              )}
            </div>

            {/* <p className="text-muted-foreground text-sm mb-2">{d.description}</p> */}
            <ReadMore
              text={d.description ?? ''}
              wordLimit={45}
              className="text-md text-muted-foreground mb-4"
            />

            <div className="flex items-center gap-2 mb-2 text-sm text-[#A6A6A6]">
              <span>{d.user.name}</span>
              <span>•</span>
              {formatRelativeTime(d.createdAt)}
            </div>

            {/* Action bar */}
            <div className="flex flex-row gap-2 items-center flex-wrap">
              {/* Like */}
              <button
                onClick={toggleLike}
                className={`flex items-center gap-1 transition-colors hover:bg-accent h-9 rounded-md px-3 ${
                  d.isLiked ? 'text-emerald-500' : 'text-gray-500 hover:text-emerald-400'
                }`}
              >
                <ThumbsUp fill={d.isLiked ? 'currentColor' : 'none'} className="h-4 w-4" />
                <span>{d.likeCount}</span>
              </button>

              {/* Replies */}
              <DiscussionReplies
                discussionId={d.id}
                replyCount={d.replyCount}
                currentUserId={currentUserId}
                onReplyAdded={() => updateReplyCount(+1)}
                onReplyDeleted={() => updateReplyCount(-1)}
                discussion={{
                  title: d.title,
                  description: d.description,
                  user: {
                    name: d.user.name,
                    profileImage: d.user.profileImage,
                    hasStory: d.user.hasStory,
                  },
                  createdAt: d.createdAt,
                }}
              />

              {/* Share */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShareOpen(true)}
                className="flex items-center gap-1 text-muted-foreground hover:text-emerald-500 transition-colors"
                title="Share this discussion"
              >
                <Share className="h-4 w-4" />
                <span>Share</span>
              </Button>

              {/* Subscribe */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSubscribe}
                className={`flex items-center gap-1 ${
                  d.isSubscribed ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {d.isSubscribed ? (
                  <>
                    <Bell className="h-4 w-4 fill-current" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <Bell className="h-4 w-4" />
                    <span>Follow</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </Card>

      {shareOpen && (
        <DiscussionShareModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          discussionId={d.id}
          discussionTitle={d.title}
        />
      )}
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PublicDiscussionsView({
  onDeleteRequest,
  onReplyCountChange,
}: PublicDiscussionsViewProps = {}) {
  const params = useParams();
  const groupId = typeof params?.groupId === 'string' ? params.groupId : null;

  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUserId = useUserStore(state => state.user?.id);
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<(() => void) | null>(null);
  const [modalMessage, setModalMessage] = useState('');
  const [modalConfirmText, setModalConfirmText] = useState('');
  const [availableCategories, setAvailableCategories] = useState<Category[]>([]);
  const [discussionCategoryFilter, setDiscussionCategoryFilter] = useState<string | null>(null);

  const fetchAvailableCategories = async () => {
    try {
      const res = await apiClient.get('/categories');
      setAvailableCategories(res?.data?.categories ?? []);
    } catch (err: any) {
      console.error('Error loading categories', err);
      toast.error(err?.response?.data?.message || 'Failed to load categories');
    }
  };

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      let endpoint = groupId ? `/groups/${groupId}/discussions` : '/groups/getPublicDiscussions';
      const queryParams = new URLSearchParams();
      if (discussionCategoryFilter) queryParams.append('categoryIds', discussionCategoryFilter);
      if (queryParams.toString()) endpoint += `?${queryParams.toString()}`;

      const res = await apiClient.get(endpoint);
      let data = res?.data?.discussions?.data ?? res?.data?.discussions ?? res?.data?.data ?? [];

      if (discussionCategoryFilter && data.length > 0) {
        data = data.filter((d: any) => {
          if (d.categories && Array.isArray(d.categories)) {
            return d.categories.some((cat: any) => cat.id === discussionCategoryFilter);
          }
          return (
            d.category_id === discussionCategoryFilter || d.categoryId === discussionCategoryFilter
          );
        });
      }

      setDiscussions(data);
    } catch (err: any) {
      console.error('Error loading discussions', err);
      toast.error(err?.response?.data?.message || 'Failed to load discussions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, [groupId, discussionCategoryFilter]);
  useEffect(() => {
    fetchAvailableCategories();
  }, []);

  const openConfirmationModal = (action: () => void, message: string, confirmText: string) => {
    setModalAction(() => action);
    setModalMessage(message);
    setModalConfirmText(confirmText);
    setIsModalOpen(true);
  };

  const handleDeleteDiscussion = async (discussionId: string) => {
    openConfirmationModal(
      async () => {
        try {
          setLoading(true);
          const res = await apiClient.delete(`/groups/discussion/${discussionId}`);
          toast.success(res?.data?.message || 'Discussion deleted successfully');
          onDeleteRequest?.(discussionId);
          fetchDiscussions();
        } catch (err: any) {
          toast.error(err?.response?.data?.message || 'Failed to delete discussion');
        } finally {
          setLoading(false);
        }
      },
      'Are you sure you want to delete this discussion? This will also delete all replies.',
      'Delete Discussion'
    );
  };
  const handleCategoryChange = (value: string) => {
    setDiscussionCategoryFilter(value === 'all' ? null : value);
  };

  return (
    <div className="rounded-lg text-card-foreground shadow-sm">
      <div className="mt-4">
        {/* Header row */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-semibold">
            Recent Discussions
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              (Showing {discussions.length})
            </span>
          </h3>
          <div className="flex items-center gap-2">
            <Select value={discussionCategoryFilter || 'all'} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {availableCategories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {discussions.length} discussion{discussions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Discussion list */}
        <div className="mt-4">
          {loading ? (
            <DiscussionsSkeleton />
          ) : discussions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="w-10 h-10 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {discussionCategoryFilter
                  ? 'No discussions in this category'
                  : 'No discussions yet'}
              </h3>
              <p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
                {discussionCategoryFilter
                  ? 'Try selecting a different category or be the first to start a discussion here.'
                  : 'Be the first to start a conversation! Share your thoughts and engage with the community.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4" key={`discussions-${discussionCategoryFilter || 'all'}`}>
              {discussions.map(d => (
                <DiscussionCard
                  key={d.id}
                  initial={d}
                  currentUserId={currentUserId}
                  onDelete={handleDeleteDiscussion}
                />
              ))}
            </div>
          )}

          <ConfirmationModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onConfirm={() => {
              if (modalAction) modalAction();
              setIsModalOpen(false);
            }}
            title="Confirm Delete"
            message={modalMessage}
            confirmButtonText={modalConfirmText}
            cancelButtonText="Cancel"
            variant="danger"
          />
        </div>
      </div>
    </div>
  );
}
