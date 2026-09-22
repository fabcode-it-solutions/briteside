import { Dialog, DialogContent, DialogHeader, DialogTitle } from './Dialog';
import { Button } from './Button';
import { Input } from './Input';
import {
  Copy,
  Mail,
  MessageCircle,
  Link2,
  Check,
  Facebook,
  Twitter,
  Send,
  Instagram,
  Music,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client'; // adjust path if needed

interface InviteFriendsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const InviteFriendsDialog = ({ open, onOpenChange }: InviteFriendsDialogProps) => {
  const [copied, setCopied] = useState(false);
  const [emails, setEmails] = useState('');
  const [sending, setSending] = useState(false);
  const inviteLink = 'https://briteside.app';

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success('Invite link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareViaEmail = async () => {
    const cleanedEmails = emails
      .split(',')
      .map(e => e.trim())
      .filter(e => e.length > 0);

    if (cleanedEmails.length === 0) return;

    setSending(true);
    try {
      await apiClient.post('/invite/send-invite', {
        emails: cleanedEmails,
        inviteLink,
      });
      toast.success(`Invite sent to ${cleanedEmails.length} recipient(s)!`);
      setEmails('');
    } catch {
      // apiClient already shows error toast
    } finally {
      setSending(false);
    }
  };

  const shareViaSMS = () => {
    const body = encodeURIComponent(`Join me on Briteside! ${inviteLink}`);
    window.open(`sms:?body=${body}`);
  };

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(`Join me on Briteside! ${inviteLink}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const shareViaFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}`,
      '_blank'
    );
  };

  const shareViaX = () => {
    const text = encodeURIComponent(`Join me on Briteside! ${inviteLink}`);
    window.open(`https://x.com/intent/tweet?text=${text}`, '_blank');
  };

  const shareViaTelegram = () => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent('Join me on Briteside!')}`,
      '_blank'
    );
  };

  const shareViaInstagram = () => {
    navigator.clipboard.writeText(`Join me on Briteside! ${inviteLink}`);
    toast.success('Link copied! Paste it in your Instagram DM or Story.');
    window.open('https://www.instagram.com/', '_blank');
  };

  const shareViaTikTok = () => {
    navigator.clipboard.writeText(`Join me on Briteside! ${inviteLink}`);
    toast.success('Link copied! Paste it in your TikTok bio or message.');
    window.open('https://www.tiktok.com/', '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Invite Friends to Briteside</DialogTitle>
          <p className="text-sm text-muted-foreground text-center">
            Share Briteside with your friends and grow your community
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Copy invite link */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Your invite link</label>
            <div className="flex gap-2">
              <Input value={inviteLink} readOnly className="text-sm bg-muted" />
              <Button size="icon" variant="outline" onClick={copyLink} className="shrink-0">
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Share options */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Share via</label>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaSMS}>
                <MessageCircle className="h-4 w-4 text-green-600" />
                Text Message
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaWhatsApp}>
                <MessageCircle className="h-4 w-4 text-emerald-500" />
                WhatsApp
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaFacebook}>
                <Facebook className="h-4 w-4 text-blue-600" />
                Facebook
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaInstagram}>
                <Instagram className="h-4 w-4 text-pink-500" />
                Instagram
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaX}>
                <Twitter className="h-4 w-4" />X / Twitter
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaTikTok}>
                <Music className="h-4 w-4" />
                TikTok
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={shareViaTelegram}>
                <Send className="h-4 w-4 text-sky-500" />
                Telegram
              </Button>
              <Button variant="outline" className="justify-start gap-2" onClick={copyLink}>
                <Link2 className="h-4 w-4 text-muted-foreground" />
                Copy Link
              </Button>
            </div>
          </div>

          {/* Email invite */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Invite via email</label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter email addresses"
                value={emails}
                onChange={e => setEmails(e.target.value)}
                className="text-sm"
              />
              <Button
                size="sm"
                onClick={shareViaEmail}
                disabled={!emails.trim() || sending}
                className="shrink-0"
              >
                {sending ? (
                  'Sending...'
                ) : (
                  <>
                    <Mail className="h-4 w-4 mr-1" />
                    Send
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Separate multiple emails with commas</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InviteFriendsDialog;
