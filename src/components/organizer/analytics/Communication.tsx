'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Mail, MessageSquare, Send, X, CheckCircle, AlertTriangle } from 'lucide-react';
import { useBlast } from '@/hooks/useBlast';

interface CommunicationProps {
  eventId: string;
}

interface SmsModalProps {
  isOpen: boolean;
  sending: boolean;
  onClose: () => void;
  onSend: (message: string) => Promise<void>;
}

const SmsModal: React.FC<SmsModalProps> = ({ isOpen, sending, onClose, onSend }) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMessage('');
      setError(null);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!message.trim() || sending) return;
    setError(null);
    try {
      await onSend(message);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to send SMS');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sms-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="bg-card rounded-xl border border-white/10 w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4 id="sms-modal-title" className="text-base font-semibold text-primary dark:text-white">
            Send SMS Alert
          </h4>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={sending}
            className="text-primary dark:text-white/40 hover:text-primary dark:text-white disabled:opacity-30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-xs text-red-400">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-xs text-primary dark:text-white/60 mb-1.5">
            Message <span className="text-primary dark:text-white/40">(max 160 chars)</span>
          </label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value.slice(0, 160))}
            rows={4}
            placeholder="Reminder: gates open in 30 mins!"
            className="w-full rounded-lg border border-white/10 bg-white/5 text-primary dark:text-white text-sm px-3 py-2 placeholder:text-primary dark:text-white/30 focus:outline-none focus:ring-1 focus:ring-green-500/50 resize-none"
          />
          <p className="text-xs text-primary dark:text-white/40 text-right mt-1">
            {message.length}/160
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="text-sm text-primary dark:text-white/60 hover:text-primary dark:text-white px-4 py-2 disabled:opacity-30"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !message.trim()}
            aria-busy={sending ? 'true' : 'false'}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending…' : 'Send SMS'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface EmailModalProps {
  isOpen: boolean;
  sending: boolean;
  onClose: () => void;
  onSend: (subject: string | undefined, message: string) => Promise<void>;
}

const EmailModal: React.FC<EmailModalProps> = ({ isOpen, sending, onClose, onSend }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSubject('');
      setMessage('');
      setError(null);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!message.trim() || sending) return;
    setError(null);
    try {
      await onSend(subject || undefined, message);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to send email');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="bg-card rounded-xl border border-white/10 w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h4
            id="email-modal-title"
            className="text-base font-semibold text-primary dark:text-white"
          >
            Send Email Alert
          </h4>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            disabled={sending}
            className="text-primary dark:text-white/40 hover:text-primary dark:text-white disabled:opacity-30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-xs text-red-400">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-xs text-primary dark:text-white/60 mb-1.5">
            Subject <span className="text-primary dark:text-white/40">(optional)</span>
          </label>
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            placeholder="Important update"
            className="w-full rounded-lg border border-white/10 bg-white/5 text-primary dark:text-white text-sm px-3 py-2 placeholder:text-primary dark:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
        </div>

        <div>
          <label className="block text-xs text-primary dark:text-white/60 mb-1.5">Message</label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={5}
            placeholder="The venue has changed to Hall B."
            className="w-full rounded-lg border border-white/10 bg-white/5 text-primary dark:text-white text-sm px-3 py-2 placeholder:text-primary dark:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="text-sm text-primary dark:text-white/60 hover:text-primary dark:text-white px-4 py-2 disabled:opacity-30"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !message.trim()}
            aria-busy={sending ? 'true' : 'false'}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending…' : 'Send Email'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Communication: React.FC<CommunicationProps> = ({ eventId }) => {
  const {
    stats,
    blasts,
    loadingStats,
    loadingBlasts,
    sending,
    fetchStats,
    fetchBlasts,
    sendSms,
    sendEmail,
  } = useBlast(eventId);

  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [successType, setSuccessType] = useState<'sms' | 'email' | null>(null);

  useEffect(() => {
    fetchStats();
    fetchBlasts();
  }, [fetchStats, fetchBlasts]);

  const handleSendSms = useCallback(
    async (message: string) => {
      await sendSms({ message });
      setSmsModalOpen(false);
      setSuccessType('sms');
      setTimeout(() => setSuccessType(null), 4000);
    },
    [sendSms]
  );

  const handleSendEmail = useCallback(
    async (subject: string | undefined, message: string) => {
      await sendEmail({ subject, message });
      setEmailModalOpen(false);
      setSuccessType('email');
      setTimeout(() => setSuccessType(null), 4000);
    },
    [sendEmail]
  );

  const smsUsed = stats?.sms.used ?? 0;
  const smsLimit = stats?.sms.limit ?? 2;
  const emailUsed = stats?.email.used ?? 0;
  const emailLimit = stats?.email.limit ?? 2;
  const smsExhausted = smsUsed >= smsLimit;
  const emailExhausted = emailUsed >= emailLimit;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white dark:text-white mb-1">
          Communication
        </h3>
        <p className="text-sm text-primary dark:text-white dark:text-white/60">
          Send mass emails or text messages to your attendees
        </p>
      </div>

      {successType && (
        <div className="flex items-center gap-3 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3">
          <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
          <p className="text-sm text-green-400">
            {successType === 'sms' ? 'SMS blast' : 'Email blast'} sent successfully.
          </p>
        </div>
      )}

      {/* Blast cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SMS — Event Entry Instructions */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-primary dark:text-white font-medium text-sm">
                Event Entry Instructions
              </p>
            </div>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap shrink-0 ${
                smsExhausted
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-white/10 text-primary dark:text-white/60'
              }`}
            >
              {loadingStats ? '…' : `${smsUsed}/${smsLimit} used`}
            </span>
          </div>
          <p className="text-primary dark:text-white/50 text-xs leading-relaxed">
            Update your event description with entry instructions. Then use this alert to remind
            attendees of the instructions.
          </p>
          <button
            type="button"
            onClick={() => setSmsModalOpen(true)}
            disabled={smsExhausted || loadingStats}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {smsExhausted ? 'Limit Reached' : 'Send SMS Alert'}
          </button>
        </div>

        {/* Email — Special Announcements */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-primary dark:text-white font-medium text-sm">
                Special Announcements
              </p>
            </div>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap shrink-0 ${
                emailExhausted
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-white/10 text-primary dark:text-white/60'
              }`}
            >
              {loadingStats ? '…' : `${emailUsed}/${emailLimit} used`}
            </span>
          </div>
          <p className="text-primary dark:text-white/50 text-xs leading-relaxed">
            Send a special announcement to all your attendees via email. Great for venue changes,
            schedule updates, or important news.
          </p>
          <button
            type="button"
            onClick={() => setEmailModalOpen(true)}
            disabled={emailExhausted || loadingStats}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {emailExhausted ? 'Limit Reached' : 'Send Email Alert'}
          </button>
        </div>
      </div>

      {/* Blast history */}
      <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10">
          <h4 className="text-sm font-medium text-primary dark:text-white">Blast History</h4>
        </div>

        {loadingBlasts ? (
          <div className="flex items-center justify-center py-10">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        ) : blasts.length === 0 ? (
          <div className="py-10 text-center text-primary dark:text-white/40 text-sm">
            No blasts sent yet
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {blasts.map(blast => (
              <div key={blast.id} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      blast.type === 'sms' ? 'bg-green-500/20' : 'bg-blue-500/20'
                    }`}
                  >
                    {blast.type === 'sms' ? (
                      <MessageSquare className="w-4 h-4 text-green-400" />
                    ) : (
                      <Mail className="w-4 h-4 text-blue-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-primary dark:text-white truncate">{blast.message}</p>
                    {blast.subject && (
                      <p className="text-xs text-primary dark:text-white/40 mt-0.5">
                        Subject: {blast.subject}
                      </p>
                    )}
                    <p className="text-xs text-primary dark:text-white/40 mt-1">
                      {blast.recipientCount} recipients · {blast.successCount} delivered ·{' '}
                      {blast.failureCount} failed
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      blast.status === 'completed'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}
                  >
                    {blast.status}
                  </span>
                  <p className="text-xs text-primary dark:text-white/40 mt-1">
                    {new Date(blast.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SmsModal
        isOpen={smsModalOpen}
        sending={sending}
        onClose={() => setSmsModalOpen(false)}
        onSend={handleSendSms}
      />

      <EmailModal
        isOpen={emailModalOpen}
        sending={sending}
        onClose={() => setEmailModalOpen(false)}
        onSend={handleSendEmail}
      />
    </div>
  );
};

export default Communication;
