'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/TextArea';
import { ReadMore } from '@/components/ui/ReadMore';
import { useAuth } from '@/contexts/AuthContext';
import { useTalentSession, TalentProfile } from '@/hooks/useTalentSession';
import { usePriorityMessage } from '@/hooks/usePriorityMessage';
import {
  MapPin,
  Star,
  DollarSign,
  Check,
  Video,
  MessageCircle,
  User,
  Send,
  ArrowLeft,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { ScrollArea, ScrollBar } from '../ui/SocialArea';

export default function TalentDetailPage() {
  const { talentId } = useParams<{ talentId: string }>();
  const router = useRouter();
  const { success: toastSuccess, error: toastError } = useToast();
  const { user: currentUser } = useAuth();
  const { getTalentProfile } = useTalentSession();
  const { createCheckout, loading: checkoutLoading } = usePriorityMessage();

  const [talent, setTalent] = useState<TalentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getTalentProfile(talentId)
      .then(setTalent)
      .catch(() => toastError('Not found', 'Talent profile could not be loaded.'))
      .finally(() => setLoading(false));
  }, [talentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!talent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-muted-foreground">Talent not found.</p>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const name = `${talent.user.firstName} ${talent.user.lastName}`;
  const isOwnProfile = !!currentUser && currentUser.id === talent.userId;
  const price = Math.min(...Object.values(talent.rates as Record<string, number>));

  // Fee in dollars — backend stores cents, hook exposes dollars already
  const fee = talent.priorityMessageFee ?? 5;
  const messageButtonLabel = `Send Message ($${fee})`;

  const handleSendMessage = async () => {
    if (!message.trim()) {
      toastError('Missing Information', 'Please enter a message.');
      return;
    }

    try {
      const { checkoutUrl } = await createCheckout({
        talentProfileId: talent.id,
        subject: subject.trim() || undefined,
        messageContent: message.trim(),
      });

      // Persist talent name so the success page can show a confirmation
      sessionStorage.setItem('pm_talent_name', name);

      // Hand off to Stripe Checkout
      window.location.href = checkoutUrl;
    } catch {
      toastError('Payment Error', 'Unable to start checkout. Please try again.');
    }
  };

  return (
    <>
      <div className="px-4 py-6 max-w-3xl mx-auto space-y-6 ">
        {/* Back */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-1 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>

        {/* Profile Header */}
        <div className="flex gap-4 flex-col">
          <div className="flex flex-row justify-between gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarImage src={talent.user.profileImage ?? ''} alt={name} />
                <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap ">
                <h1 className="font-semibold text-xl">{name}</h1>
                {isOwnProfile && (
                  <Badge variant="secondary" className="text-xs">
                    Your Profile
                  </Badge>
                )}
                {talent.isVerified && (
                  <div className=" bg-primary rounded-full p-1">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground">@{talent.user.username}</p>
              {talent.languages && talent.languages.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Speaks: {(talent.languages as string[]).join(', ')}
                </p>
              )}
              <Badge variant="secondary" className="mt-2">
                {talent.category}
              </Badge>
              {/* Title */}
              <p className="text-sm font-medium text-foreground mt-1.5">{talent.title}</p>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-1.5">
                {talent.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{talent.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium text-foreground">{talent.rating}</span>
                  <span>({talent.reviewCount})</span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">${price}/session</span>
                </div>
              </div>
            </div>
            {talent.introVideoUrl && (
              <div>
                <h2 className="font-semibold mb-2">Introduction</h2>
                <div className="rounded-lg overflow-hidden border max-w-sm">
                  <video src={talent.introVideoUrl} className="w-full" controls playsInline />
                </div>
              </div>
            )}
          </div>

          <div className="flex  items-end gap-2 flex-row">
            <Button
              size="sm"
              variant="outline"
              onClick={() => router.push(`/profile/${talent.user.username}`)}
            >
              <User className="h-4 w-4 mr-2" />
              View Profile
            </Button>
            {!isOwnProfile && (
              <>
                <Button size="sm" onClick={() => router.push(`/book-1-on-1?talentId=${talent.id}`)}>
                  <Video className="h-4 w-4 mr-2" />
                  Book Session
                </Button>
                <Button size="sm" variant="outline" onClick={() => setIsMessageDialogOpen(true)}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  {messageButtonLabel}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* About */}
        {talent.bio && (
          <div>
            <h2 className="font-semibold mb-2">About</h2>
            <ReadMore text={talent.bio} wordLimit={60} className="text-sm text-muted-foreground" />
          </div>
        )}

        {talent.media && talent.media.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Portfolio</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-4 pb-2">
                  {talent.media.map(media => (
                    <div key={media.url} className="relative shrink-0 w-64 cursor-pointer group">
                      <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                        {media.type === 'video' ? (
                          <video
                            src={media.url}
                            className="w-full h-full object-cover"
                            muted
                            playsInline
                            loop
                            controls
                          />
                        ) : (
                          <img
                            src={media.url}
                            alt={media.caption || ''}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                        )}
                        {/* {media.type === 'video' && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                              <Play className="h-6 w-6  text-primary dark:text-white fill-primary" />
                            </div>
                          </div>
                        )} */}
                      </div>
                      <p className="mt-2 text-sm font-medium truncate">{media.caption}</p>
                    </div>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ── Priority Message Dialog ───────────────────────────────────────── */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Priority Message</DialogTitle>
            <DialogDescription>
              Send a priority message to get a guaranteed response within 48 hours, or your money
              back.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg mb-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src={talent.user.profileImage ?? ''} alt={name} />
              <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{name}</p>
              <p className="text-xs text-muted-foreground">{talent.title}</p>
            </div>
            <Badge className="ml-auto">${fee} fee</Badge>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">
                Subject <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Input
                id="subject"
                placeholder="What's this about?"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                disabled={checkoutLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">
                Message <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="message"
                placeholder={`Write your message to ${name}...`}
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={4}
                disabled={checkoutLoading}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <Button
              variant="outline"
              onClick={() => setIsMessageDialogOpen(false)}
              disabled={checkoutLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleSendMessage} className="gap-2" disabled={checkoutLoading}>
              {checkoutLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send for ${fee}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
