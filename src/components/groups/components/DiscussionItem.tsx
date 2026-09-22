/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import DiscussionReplies from './DiscussionReplies';
import { Discussion } from '@/types/group';
import Image from 'next/image';

interface Props {
  discussion: Discussion;
  isOwner: boolean;
  liking: boolean;
  onLike: () => void;
  onDelete: () => void;
  mediaUrl?: string;
  currentUserId?: string;
}

export function DiscussionItem({
  discussion,
  isOwner,
  liking,
  onLike,
  onDelete,
  currentUserId,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex items-start p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md transition"
    >
      {/* Delete */}
      {isOwner && (
        <button
          onClick={onDelete}
          className="absolute top-3 right-3 p-1 rounded-full hover:bg-red-50"
        >
          <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-600" />
        </button>
      )}

      {/* Avatar */}
      <div className="mr-4">
        {discussion.user.profileImage ? (
          <div className="relative">
            {/* Story indicator wrapper */}
            <div
              className={`rounded-full ${discussion.user.hasStory ? 'p-[2px] bg-gradient-to-tr from-orange-500 to-orange-400' : ''}`}
            >
              <Image
                src={discussion.user.profileImage}
                alt={discussion.user.name}
                width={40}
                height={40}
                className={`rounded-full object-cover ${
                  discussion.user.hasStory ? 'border-2 border-background' : ''
                }`}
              />
            </div>
          </div>
        ) : (
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              discussion.user.hasStory
                ? 'p-[3px] bg-gradient-to-tr from-orange-500 to-orange-400'
                : 'bg-white/5'
            }`}
          >
            <div
              className={`rounded-full flex items-center justify-center ${
                discussion.user.hasStory ? 'w-full h-full bg-card' : 'w-full h-full bg-white/5'
              }`}
            >
              <span className="font-semibold text-foreground">
                {discussion.user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-grow">
        <h4 className="font-semibold text-gray-800">{discussion.title}</h4>

        <p className="text-gray-600 text-sm mb-2">{discussion.description}</p>

        {Array.isArray(discussion.mediaUrls) && discussion.mediaUrls.length > 0 && (
          <div
            className={`gap-1 ${discussion.mediaUrls.length === 1 ? 'flex' : 'grid grid-cols-2'}`}
          >
            {discussion.mediaUrls.map((url: string, i: number) => (
              <img key={i} src={url} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{discussion.user.name}</span>

          <button
            onClick={onLike}
            disabled={liking}
            className={`flex items-center gap-1 ${
              discussion.isLiked ? 'text-emerald-500' : 'hover:text-emerald-400'
            }`}
          >
            ❤️ {discussion.likeCount}
          </button>
        </div>

        {/* Replies */}
        <DiscussionReplies
          discussionId={discussion.id}
          replyCount={discussion.replyCount}
          currentUserId={currentUserId ?? undefined}
          discussion={{
            title: discussion.title,
            description: discussion.description,
            user: {
              name: discussion.user?.name || 'Unknown',
              profileImage: discussion.user?.profileImage,
              hasStory: discussion.user?.hasStory,
            },
            createdAt: discussion.createdAt,
          }}
        />
      </div>
    </motion.div>
  );
}
