import { useState, useEffect } from 'react';

import { Send, X, Loader2, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDiscussionReplies } from '@/hooks/useDiscussionReplies';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Separator } from '@/components/ui/Separator';
import { ScrollArea } from '@/components/ui/SocialArea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { Button } from '@/components/ui/Button';

interface Discussion {
  id: number;
  author: string;
  authorAvatar: string;
  title: string;
  content: string;
  timestamp: string;
  likes: number;
  replies: number;
  groupName: string;
}

interface DiscussionRepliesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  discussion: Discussion | null;
  currentUserId?: string;
}

export default function DiscussionRepliesDialog({
  open,
  onOpenChange,
  discussion,
  currentUserId,
}: DiscussionRepliesDialogProps) {
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  // Use the hook to fetch replies dynamically
  const { replies, loading, posting, postReply, updateReply, deleteReply } = useDiscussionReplies(
    open && discussion ? discussion.id.toString() : undefined
  );

  const handleReplyToUser = (authorName: string) => {
    setReplyingTo(authorName);
    setReplyText(`@${authorName} `);
  };

  const handleCancelReplyTo = () => {
    setReplyingTo(null);
    setReplyText('');
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !discussion) return;

    try {
      await postReply(replyText);
      setReplyText('');
      setReplyingTo(null);
      toast.success('Reply posted!');
    } catch (error) {
      toast.error('Failed to post reply');
    }
  };

  const handleEditReply = (replyId: string, content: string) => {
    setEditingId(replyId);
    setEditContent(content);
  };

  const handleSaveEdit = async (replyId: string) => {
    try {
      await updateReply(replyId, editContent);
      setEditingId(null);
      setEditContent('');
      toast.success('Reply updated!');
    } catch (error) {
      toast.error('Failed to update reply');
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    try {
      await deleteReply(replyId);
      toast.success('Reply deleted!');
    } catch (error) {
      toast.error('Failed to delete reply');
    }
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setReplyingTo(null);
      setReplyText('');
      setEditingId(null);
      setEditContent('');
    }
  }, [open]);

  if (!discussion) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-lg">{discussion.title}</DialogTitle>
          <div className="flex items-center gap-2 pt-1">
            <Avatar className="h-6 w-6">
              <AvatarImage src={discussion.authorAvatar} alt={discussion.author} />
              <AvatarFallback>{discussion.author[0]}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{discussion.author}</span>
            <span className="text-xs text-muted-foreground">• {discussion.timestamp}</span>
          </div>
          <p className="text-sm text-muted-foreground pt-2">{discussion.content}</p>
        </DialogHeader>

        <Separator />

        <ScrollArea className="flex-1 px-6 py-3 min-h-0">
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              {replies.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-8">
                  No replies yet. Be the first to comment!
                </p>
              ) : (
                replies.map(reply => (
                  <div key={reply.id} className="flex gap-3">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback>{reply.user.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="bg-muted rounded-xl px-3 py-2">
                        <div className="flex justify-between gap-2 items-start">
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-semibold">{reply.user.name}</span>

                            {/* {editingId === reply.id ? (
                              <div className="mt-2 space-y-2">
                                <MentionInput
                                  value={editContent}
                                  onChange={setEditContent}
                                  placeholder="Edit your reply..."
                                  rows={2}
                                  className="bg-background"
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleSaveEdit(reply.id)}
                                  >
                                    Save
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    onClick={() => {
                                      setEditingId(null);
                                      setEditContent("");
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm mt-1">{renderTextWithMentions(reply.content)}</p>
                            )} */}
                          </div>

                          {reply.user.id === currentUserId && editingId !== reply.id && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="icon" variant="ghost" className="h-6 w-6">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleEditReply(reply.id, reply.content)}
                                >
                                  <Edit2 className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteReply(reply.id)}
                                  className="text-red-500"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </div>

                      {editingId !== reply.id && (
                        <div className="flex items-center gap-3 mt-1 px-1">
                          <span className="text-xs text-muted-foreground">
                            {new Date(reply.createdAt).toLocaleString()}
                            {reply.updatedAt && reply.updatedAt !== reply.createdAt && (
                              <span className="italic"> · edited</span>
                            )}
                          </span>
                          <button
                            onClick={() => handleReplyToUser(reply.user.name)}
                            className="text-xs text-muted-foreground hover: text-primary dark:text-white transition-colors font-medium"
                          >
                            Reply
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </ScrollArea>

        <Separator />

        <div className="px-4 pt-2 pb-4 space-y-2">
          {replyingTo && (
            <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-1.5">
              <span className="text-xs text-muted-foreground">
                Replying to{' '}
                <span className=" text-primary dark:text-white font-medium">@{replyingTo}</span>
              </span>
              <button
                onClick={handleCancelReplyTo}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80" />
              <AvatarFallback>Y</AvatarFallback>
            </Avatar>
            {/* <div className="flex-1 flex items-end gap-2 bg-muted rounded-xl px-3 py-2">
              <MentionInput
                value={replyText}
                onChange={setReplyText}
                placeholder={replyingTo ? `Reply to @${replyingTo}...` : "Write a reply..."}
                className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 min-h-[36px] max-h-[100px] resize-none text-sm p-0"
                onKeyDown={(e) => {
                  if (e.ctrlKey && e.key === 'Enter' && !posting && replyText.trim()) {
                    handleSendReply();
                  }
                }}
              />
            </div> */}
            <Button
              size="icon"
              variant="ghost"
              onClick={handleSendReply}
              disabled={posting || !replyText.trim()}
              className="flex-shrink-0  text-primary dark:text-white hover:text-primary"
            >
              {posting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-right">Ctrl + Enter to send</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
