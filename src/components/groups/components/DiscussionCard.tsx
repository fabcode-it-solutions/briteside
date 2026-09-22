/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  ThumbsUp,
  Trash2,
  Flag,
  ShieldAlert,
  MoreHorizontal,
  Pencil,
  X,
  Check,
} from 'lucide-react';

import DiscussionReplies from './DiscussionReplies';
import { Discussion } from '@/types/group';
import { ReadMore } from '@/components/ui/ReadMore';
import { formatRelativeTime } from '@/lib/formatTime';
import { useAuth } from '@/contexts/AuthContext';
import { ReportModal } from '@/components/ui/ReportModal';

interface Props {
  discussion: Discussion;
  currentUserId?: string | null;
  toggleLike: (id: string) => void;
  likingId?: string | null;
  onDeleteRequest: (id: string) => void;
  onUpdateRequest?: (id: string, data: { title: string; content: string }) => Promise<void>;
  onReplyCountChange?: (delta: number) => void;
  currentUserRole?: string | null;
}

export function DiscussionCard({
  discussion,
  currentUserId,
  toggleLike,
  likingId,
  onDeleteRequest,
  onUpdateRequest,
  onReplyCountChange,
  currentUserRole,
}: Props) {
  const bodyText = discussion.content ?? discussion.description ?? '';

  const mediaUrls: string[] = Array.isArray(discussion.mediaUrls)
    ? (discussion.mediaUrls as string[]).filter(Boolean)
    : typeof discussion.mediaUrls === 'string' && discussion.mediaUrls
      ? [discussion.mediaUrls as string]
      : [];

  const { user } = useAuth();

  const isOwner = currentUserId === discussion.user?.id;
  const isModerator = !isOwner && (currentUserRole === 'admin' || currentUserRole === 'moderator');
  const canDelete = isOwner || isModerator;

  const [reportOpen, setReportOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Edit state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(discussion.title);
  const [editContent, setEditContent] = useState(bodyText);
  const [saving, setSaving] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleEditStart = () => {
    setEditTitle(discussion.title);
    setEditContent(bodyText);
    setEditing(true);
    setDropdownOpen(false);
  };

  const handleEditCancel = () => {
    setEditing(false);
    setEditTitle(discussion.title);
    setEditContent(bodyText);
  };

  const handleEditSave = async () => {
    const trimmedTitle = editTitle.trim();
    const trimmedContent = editContent.trim();
    if (!trimmedTitle || saving) return;
    setSaving(true);
    try {
      await onUpdateRequest?.(discussion.id, {
        title: trimmedTitle,
        content: trimmedContent,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const hasMenuActions = !!user;

  return (
    <>
      <Card className="overflow-hidden hover:shadow-md transition border border-input rounded-lg">
        <CardContent className="p-6 flex flex-row">
          <div className="flex items-start gap-3 w-full">
            <Avatar>
              <AvatarImage src={discussion.user?.image ?? undefined} />
              <AvatarFallback>
                {discussion.user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col gap-2 w-full">
              {/* Author + timestamp + three-dot menu */}
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm text-foreground">
                  {discussion.user?.name || 'Unknown'}
                </p>
                <span className="text-xs text-muted-foreground shrink-0 flex gap-2">
                  <p>•</p>
                  {formatRelativeTime(discussion.createdAt)}
                </span>

                {/* Three-dot menu */}
                {hasMenuActions && !editing && (
                  <div className="relative ml-auto" ref={dropdownRef}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 rounded-full hover:bg-muted"
                      onClick={() => setDropdownOpen(prev => !prev)}
                      aria-label="More options"
                    >
                      <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </Button>

                    {dropdownOpen && (
                      <div className="absolute right-0 top-8 z-50 min-w-[160px] rounded-lg border border-input bg-popover shadow-lg py-1 animate-in fade-in-0 zoom-in-95">
                        {/* Edit — owner only */}
                        {isOwner && onUpdateRequest && (
                          <button
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                            onClick={handleEditStart}
                          >
                            <Pencil className="h-4 w-4 shrink-0" />
                            Edit
                          </button>
                        )}

                        {/* Report — logged-in non-owners/non-mods */}
                        {user && !canDelete && (
                          <button
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-red-400 transition-colors"
                            onClick={() => {
                              setDropdownOpen(false);
                              setReportOpen(true);
                            }}
                          >
                            <Flag className="h-4 w-4 shrink-0" />
                            Report
                          </button>
                        )}

                        {/* Owner delete */}
                        {isOwner && (
                          <button
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:bg-red-900/20 transition-colors"
                            onClick={() => {
                              setDropdownOpen(false);
                              onDeleteRequest(discussion.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4 shrink-0" />
                            Delete
                          </button>
                        )}

                        {/* Moderator remove */}
                        {isModerator && (
                          <button
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-amber-400 hover:bg-amber-900/20 transition-colors"
                            onClick={() => {
                              setDropdownOpen(false);
                              onDeleteRequest(discussion.id);
                            }}
                          >
                            <ShieldAlert className="h-4 w-4 shrink-0" />
                            Remove post
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── Edit mode ── */}
              {editing ? (
                <div className="flex flex-col gap-2 w-full">
                  <input
                    className="w-full rounded-lg px-3 py-2 text-sm font-semibold bg-muted border border-input outline-none focus:border-emerald-500 transition-colors text-foreground"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    placeholder="Discussion title"
                    maxLength={200}
                    disabled={saving}
                  />
                  <textarea
                    className="w-full rounded-lg px-3 py-2 text-sm bg-muted border border-input outline-none focus:border-emerald-500 transition-colors resize-none text-foreground"
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    placeholder="What's on your mind?"
                    rows={3}
                    maxLength={5000}
                    disabled={saving}
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleEditCancel}
                      disabled={saving}
                      className="h-7 gap-1.5 text-xs text-muted-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleEditSave}
                      disabled={saving || !editTitle.trim()}
                      className="h-7 gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-primary"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {saving ? 'Saving…' : 'Save'}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <h4 className="font-semibold text-base text-foreground">{discussion.title}</h4>
                  {bodyText && <ReadMore text={bodyText} wordLimit={30} />}
                </>
              )}

              {/* Media grid — hidden while editing */}
              {!editing && mediaUrls.length > 0 && (
                <div
                  className={`mt-1 gap-1 w-full ${
                    mediaUrls.length === 1
                      ? 'flex'
                      : 'flex flex-wrap lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-4 justify-start'
                  }`}
                >
                  {mediaUrls.map((url, i) => {
                    const isVideo = url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i);
                    return isVideo ? (
                      <video
                        key={i}
                        src={url}
                        controls
                        className="w-full rounded-lg border border-input object-cover max-h-75 min-h-75 max-w-111.75 cursor-pointer"
                      />
                    ) : (
                      <img
                        key={i}
                        src={url}
                        alt={`media ${i + 1}`}
                        className={`w-full rounded-lg border border-input object-cover cursor-pointer min-h-75 hover:opacity-90 transition ${
                          mediaUrls.length === 1 ? 'max-h-75 max-w-111.75' : 'max-w-111.75 max-h-75'
                        }`}
                        onClick={() => window.open(url, '_blank')}
                      />
                    );
                  })}
                </div>
              )}

              {/* Action bar — hidden while editing */}
              {!editing && (
                <div className="flex flex-row items-center gap-2 mt-2 flex-wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleLike(discussion.id)}
                    disabled={likingId === discussion.id}
                    className={
                      discussion.isLiked
                        ? 'text-emerald-500 hover:text-emerald-600'
                        : 'hover:text-emerald-400'
                    }
                  >
                    <ThumbsUp className="h-4 w-4 mr-1" />
                    {discussion.likeCount}
                  </Button>

                  <DiscussionReplies
                    discussionId={discussion.id}
                    replyCount={discussion.replyCount}
                    onReplyAdded={() => onReplyCountChange?.(+1)}
                    onReplyDeleted={() => onReplyCountChange?.(-1)}
                    currentUserId={user?.id}
                    discussion={{
                      title: discussion.title,
                      description: bodyText,
                      user: {
                        name: discussion.user?.name || 'Unknown',
                        profileImage: discussion.user?.profileImage,
                        hasStory: discussion.user?.hasStory,
                      },
                      createdAt: discussion.createdAt,
                    }}
                  />

                  {discussion.metadata?.location && (
                    <div
                      className="flex items-center gap-1 text-xs w-fit rounded-lg px-2 py-1"
                      style={{
                        color: '#86efac',
                        background: 'rgba(34,197,94,0.08)',
                        border: '1px solid rgba(34,197,94,0.2)',
                      }}
                    >
                      📍 {discussion.metadata.location.address}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <ReportModal
        open={reportOpen}
        onOpenChange={setReportOpen}
        type="discussion"
        discussionId={discussion.id}
      />
    </>
  );
}
