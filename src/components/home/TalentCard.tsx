'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  Video,
  Star,
  MapPin,
  DollarSign,
  Check,
  MessageCircle,
  Heart,
  User,
  Loader2,
  Plus,
  X,
  Sparkles,
  Play,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ReadMore } from '../ui/ReadMore';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Textarea } from '../ui/TextArea';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { usePriorityMessage } from '@/hooks/usePriorityMessage';
import Link from 'next/link';
import { ScrollArea, ScrollBar } from '../ui/SocialArea';

// ─── Types ────────────────────────────────────────────────────────────────────

interface MessageEntry {
  message: string;
}

interface TalentCardProps {
  talent: {
    id: string;
    userId: string;
    name: string;
    username: string;
    avatar: string;
    isVerified: boolean;
    category: string;
    title: string;
    location: string;
    rating: number;
    reviewCount: number;
    price: number;
    /** Priority message fee in dollars (e.g. 5). */
    priorityMessageFee?: number;
    availability: string;
    description: string;
    introVideo?: string;
    languages?: string[];
    media?: string[];
  };
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

// ─── TalentCard ───────────────────────────────────────────────────────────────

export const TalentCard = ({ talent, isFavorite = false, onToggleFavorite }: TalentCardProps) => {
  const router = useRouter();
  const { error: toastError } = useToast();
  const { user: currentUser } = useAuth();
  const { createCheckout, loading: checkoutLoading } = usePriorityMessage();

  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);

  // Multi-message dialog state
  const [subject, setSubject] = useState('');
  const [messages, setMessages] = useState<MessageEntry[]>([{ message: '' }]);

  const isOwnProfile = !!currentUser && currentUser.id === talent.userId;
  const fee = talent.priorityMessageFee ?? 5;
  const totalAmount = messages.length * fee;
  const allMessagesValid = subject.trim() !== '' && messages.every(m => m.message.trim() !== '');

  const messageButtonLabel = `Message ($${fee})`;

  // ── Message dialog helpers ──────────────────────────────────────────────────

  const updateMessage = (index: number, value: string) => {
    setMessages(prev => prev.map((m, i) => (i === index ? { message: value } : m)));
  };

  const addMessage = () => {
    setMessages(prev => [...prev, { message: '' }]);
  };

  const removeMessage = (index: number) => {
    if (messages.length <= 1) return;
    setMessages(prev => prev.filter((_, i) => i !== index));
  };

  const handleCloseMessageDialog = () => {
    if (checkoutLoading) return;
    setSubject('');
    setMessages([{ message: '' }]);
    setIsMessageDialogOpen(false);
  };

  const handleSendMessages = async () => {
    if (!allMessagesValid) {
      toastError('Missing Information', 'Please fill in the subject and all message fields.');
      return;
    }

    try {
      const { checkoutUrl } = await createCheckout({
        talentProfileId: talent.id,
        subject: subject.trim() || undefined,
        messages: messages.map(m => ({ messageContent: m.message.trim() })),
        messageContent: '',
      });

      sessionStorage.setItem('pm_talent_name', talent.name);
      window.location.href = checkoutUrl;
    } catch {
      toastError('Payment Error', 'Unable to start checkout. Please try again.');
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Card ───────────────────────────────────────────────────────────── */}
      <Card
        className="overflow-hidden hover:shadow-lg transition-all duration-300 border-border/50 cursor-pointer"
        onClick={() => router.push(`/talent/${talent.id}`)}
      >
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-3 md:gap-4">
            {/* Avatar + Mobile Info Row */}
            <div className="flex gap-3 md:gap-4">
              {/* Avatar */}
              <div className="relative shrink-0">
                <Avatar className="h-14 w-14 md:h-20 md:w-20 border-2 border-primary/20">
                  <AvatarImage src={talent.avatar} alt={talent.name} />
                  <AvatarFallback>{talent.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                {talent.isVerified && (
                  <div className="absolute top-2 right-0 bg-primary rounded-full p-0.5 md:p-1">
                    <Check className="h-2.5 w-2.5 md:h-3 md:w-3 text-primary-foreground" />
                  </div>
                )}
              </div>

              {/* Name / Category */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base md:text-lg truncate">{talent.name}</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">@{talent.username}</p>
                  </div>
                  <div className="flex items-center gap-1 md:gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs px-2 py-0.5">
                      {talent.category}
                    </Badge>
                    {onToggleFavorite && !isOwnProfile && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 md:h-8 md:w-8"
                        onClick={e => {
                          e.stopPropagation();
                          onToggleFavorite(talent.id);
                        }}
                      >
                        <Heart
                          className={cn(
                            'h-4 w-4 md:h-5 md:w-5 transition-colors',
                            isFavorite
                              ? 'fill-red-500 text-red-500'
                              : 'text-muted-foreground hover:text-red-500'
                          )}
                        />
                      </Button>
                    )}
                  </div>
                </div>

                <p className="text-xs md:text-sm font-medium mt-1 truncate">{talent.title}</p>

                {/* Mobile stats */}
                <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs text-muted-foreground mt-1.5 md:hidden">
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium text-foreground">{talent.rating}</span>
                    <span>({talent.reviewCount})</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    <span className="font-medium text-foreground">${talent.price}/session</span>
                  </div>
                </div>

                {/* Mobile action buttons */}
                <div className="flex items-center gap-2 mt-2 md:hidden">
                  {isOwnProfile ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={e => {
                        e.stopPropagation();
                        router.push(`/profile/${talent.username}`);
                      }}
                    >
                      <User className="h-3.5 w-3.5 mr-1.5" />
                      View My Profile
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={e => {
                          e.stopPropagation();
                          router.push(`/book-1-on-1?talentId=${talent.id}`);
                        }}
                      >
                        <Video className="h-3.5 w-3.5 mr-1.5" />
                        Book
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs"
                        onClick={e => {
                          e.stopPropagation();
                          setIsMessageDialogOpen(true);
                        }}
                      >
                        <MessageCircle className="h-3.5 w-3.5 mr-1.5" />
                        {messageButtonLabel}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Details */}
            <div className="hidden md:block flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{talent.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium text-foreground">{talent.rating}</span>
                  <span>({talent.reviewCount})</span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">${talent.price}/session</span>
                </div>
              </div>

              <div className="text-sm text-muted-foreground mb-4">
                <span>
                  {talent.description.length > 200
                    ? `${talent.description.slice(0, 200)}...`
                    : talent.description}
                </span>
                {talent.description.length > 200 && (
                  // <button
                  //   className=" text-primary dark:text-white hover:underline ml-1 font-medium"
                  //   onClick={e => {
                  //     e.stopPropagation();
                  //     setIsProfileDialogOpen(true);
                  //   }}
                  // >
                  //
                  // </button>
                  <Link
                    href={`/talent/${talent.id}`}
                    className=" text-primary dark:text-white hover:underline ml-1 font-medium"
                  >
                    Show more
                  </Link>
                )}
              </div>

              {/* Desktop action buttons */}
              <div className="flex items-center gap-2">
                {isOwnProfile ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={e => {
                      e.stopPropagation();
                      router.push(`/profile/${talent.username}`);
                    }}
                  >
                    <User className="h-4 w-4 mr-2" />
                    View My Profile
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={e => {
                        e.stopPropagation();
                        router.push(`/book-1-on-1?talentId=${talent.id}`);
                      }}
                    >
                      <Video className="h-4 w-4 mr-2" />
                      Book Session
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={e => {
                        e.stopPropagation();
                        setIsMessageDialogOpen(true);
                      }}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      {messageButtonLabel}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Priority Message Dialog ─────────────────────────────────────────── */}
      <Dialog open={isMessageDialogOpen} onOpenChange={handleCloseMessageDialog}>
        <DialogContent className="max-h-[90vh] p-0 overflow-visible flex flex-col">
          <div className="flex-1 overflow-y-auto overflow-x-visible p-6">
            <DialogHeader>
              <DialogTitle>Send priority message</DialogTitle>
              <DialogDescription>
                Receiver has 48 hours to respond or your money back.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Talent info card */}
              <div className="bg-muted/40 rounded-lg p-3 flex items-center gap-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={talent.avatar} alt={talent.name} />
                  <AvatarFallback>{talent.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{talent.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{talent.title}</p>
                </div>
                <div className="flex gap-4 shrink-0 text-right">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Reply rate</p>
                    <p className="text-sm font-medium">95%</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Fee</p>
                    <p className="text-sm font-medium">${fee}/msg</p>
                  </div>
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <Label htmlFor="pm-subject">Subject</Label>
                <Input
                  id="pm-subject"
                  placeholder="Enter subject"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  disabled={checkoutLoading}
                />
              </div>

              {/* Message blocks */}
              <div className="space-y-3">
                {messages.map((entry, index) => (
                  <div key={index} className="border border-border rounded-lg p-3 space-y-2">
                    {messages.length > 1 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Message {index + 1}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => removeMessage(index)}
                          disabled={checkoutLoading}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <Label htmlFor={`pm-message-${index}`}>Message</Label>
                      <Textarea
                        id={`pm-message-${index}`}
                        placeholder="Enter your message"
                        value={entry.message}
                        onChange={e => {
                          if (e.target.value.length <= 280) updateMessage(index, e.target.value);
                        }}
                        rows={3}
                        disabled={checkoutLoading}
                        maxLength={280}
                      />
                      <p
                        className={`text-xs text-right ${entry.message.length >= 280 ? 'text-destructive' : 'text-muted-foreground'}`}
                      >
                        {entry.message.length}/280
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add message */}
              <Button
                variant="outline"
                size="sm"
                className="w-full border-dashed hover:border-primary hover:bg-transparent"
                onClick={addMessage}
                disabled={checkoutLoading}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add another message (+${fee})
              </Button>
            </div>
          </div>

          {/* 2. Fixed Footer: Outside the scroll div so it stays visible */}
          <div className="p-6 pt-0 flex items-center gap-3 bg-background">
            <Button
              variant="outline"
              onClick={handleCloseMessageDialog}
              disabled={checkoutLoading}
              className="shrink-0"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleSendMessages}
              disabled={checkoutLoading || !allMessagesValid}
            >
              {checkoutLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Redirecting…
                </>
              ) : (
                `Send ${messages.length} message${messages.length > 1 ? 's' : ''} · $${totalAmount}`
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Profile Detail Dialog ───────────────────────────────────────────── */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0">
          <div className="flex items-center justify-between gap-2 p-4 border-b flex-wrap">
            <DialogTitle className="text-base font-semibold">{talent.name}</DialogTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsProfileDialogOpen(false);
                  router.push(`/profile/${talent.username}`);
                }}
              >
                <User className="h-4 w-4 mr-2" />
                View Profile
              </Button>
              {!isOwnProfile && (
                <>
                  <Button
                    size="sm"
                    onClick={() => {
                      setIsProfileDialogOpen(false);
                      router.push(`/book-1-on-1?talentId=${talent.id}`);
                    }}
                  >
                    <Video className="h-4 w-4 mr-2" />
                    Book Session
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setIsProfileDialogOpen(false);
                      setIsMessageDialogOpen(true);
                    }}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    {messageButtonLabel}
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
            <div className="flex gap-4">
              <div className="relative">
                <Avatar className="h-20 w-20 border-2 border-primary/20">
                  <AvatarImage src={talent.avatar} alt={talent.name} />
                  <AvatarFallback>{talent.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                {talent.isVerified && (
                  <div className="absolute top-2 right-0 bg-primary rounded-full p-1">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-lg">{talent.name}</h3>
                  {isOwnProfile && (
                    <Badge variant="secondary" className="text-xs">
                      Your Profile
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">@{talent.username}</p>
                {talent.languages && talent.languages.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Speaks: {talent.languages.join(', ')}
                  </p>
                )}
                <Badge variant="secondary" className="mt-2">
                  {talent.category}
                </Badge>
              </div>
            </div>

            <p className="text-sm font-medium text-foreground">{talent.title}</p>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span>{talent.location}</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">{talent.rating}</span>
                <span>({talent.reviewCount})</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5" />
                <span className="font-medium text-foreground">${talent.price}/session</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">About</h4>
              <ReadMore
                text={talent.description}
                wordLimit={60}
                className="mb-3 text-sm text-muted-foreground"
              />
            </div>

            {talent.introVideo && (
              <div>
                <h4 className="font-semibold mb-2">Introduction</h4>
                <div className="rounded-lg overflow-hidden border max-w-sm">
                  <video src={talent.introVideo} className="w-full" controls playsInline />
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
