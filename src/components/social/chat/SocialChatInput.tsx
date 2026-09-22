'use client';

import React, { KeyboardEvent, useRef, useState, useEffect } from 'react';
import { Paperclip, Send, MapPin, Mic, Square, Trash2 } from 'lucide-react';
import { useUpload } from '@/hooks/useUpload';
import type { SendSocialMessageRequest, SocialMessageType } from '@/types/socialChat';
import LocationPickerModal from './LocationPickerModal';
import { motion } from 'framer-motion';
import { useToast } from '@/contexts/ToastContext';
import { MyEmojiPicker } from '@/components/ui/EmojiPicker';
import { Input } from '@/components/ui/Input';
import { EmojiPicker } from '@/components/ui/EmojiPickerNew';
import { Button } from '@/components/ui/Button';

interface SocialChatInputProps {
  conversationId: string;
  onSend: (payload: SendSocialMessageRequest) => Promise<void> | void;
  placeholder?: string;
  disabled?: boolean;
  replyingToText?: string | null;
  onCancelReply?: () => void;
}

export const SocialChatInput: React.FC<SocialChatInputProps> = ({
  conversationId,
  onSend,
  placeholder = 'Type a message...',
  disabled = false,
  replyingToText,
  onCancelReply,
}) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const { error: showErrorToast } = useToast();

  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { uploadFile } = useUpload();

  // ✅ Auto-resize textarea
  const autoResize = () => {
    if (!inputRef.current) return;
    inputRef.current.style.height = 'auto';
    inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
  };

  // ✅ Detect mobile screen
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 376);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ✅ Timer Effect (Fix: ensures timer increases properly)
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const handleTextSend = async () => {
    if (!message.trim() || disabled) return;
    setSending(true);
    try {
      await onSend({ messageType: 'text', content: message.trim() });
      setMessage('');
      autoResize();
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleTextSend();
    }
  };

  const handleFilePick = () => fileInputRef.current?.click();

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const filesList = e.target.files;
    const files = filesList ? Array.from(filesList) : [];
    if (files.length === 0) return;
    const MAX_FILES = 10;
    if (files.length > MAX_FILES) {
      showErrorToast('Upload Failed', 'Too many files. Maximum 10 files allowed');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    const file = files[0];
    const MAX_SIZE = 50 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      showErrorToast('Upload Failed', 'File size too large. Maximum size is 50MB');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setSending(true);
    try {
      const result = await uploadFile(file, `social/${conversationId}/social-chat`);
      let type: SocialMessageType = 'file';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';

      await onSend({
        messageType: type,
        content: result.url,
        metadata: {
          fileName: result.originalName,
          mimeType: result.mimetype,
          size: result.size,
        },
      });
    } catch (err) {
      console.error('Upload failed', err);
      const msg = (err as { message?: string })?.message?.toLowerCase() || '';
      if (msg.includes('too many files') || msg.includes('maximum 10')) {
        showErrorToast('Upload Error', 'Too many files. Maximum 10 files allowed');
      } else {
        showErrorToast('Upload Error', 'File size too large. Maximum size is 50MB');
      }
    } finally {
      setSending(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSendLocation = () => setShowLocation(true);

  // ✅ Start Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecordingTime(0);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording:', err);
      alert('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const cancelRecording = () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setAudioBlob(null);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };

  const sendVoiceMessage = async () => {
    if (!audioBlob) return;
    setSending(true);
    try {
      const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, {
        type: 'audio/webm',
      });
      const result = await uploadFile(audioFile, `social/${conversationId}/social-chat`);
      await onSend({
        messageType: 'file',
        content: result.url,
        metadata: {
          fileName: result.originalName,
          mimeType: result.mimetype,
          size: result.size,
          duration: recordingTime,
          isVoiceNote: true,
        },
      });
      setAudioBlob(null);
      setRecordingTime(0);
      audioChunksRef.current = [];
    } finally {
      setSending(false);
    }
  };

  const formatTime = (seconds: number): string =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  // ✅ Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && isRecording) mediaRecorderRef.current.stop();
    };
  }, [isRecording]);

  return (
    <div className="p-4 border-t border-input space-y-2 bg-card">
      {/* Replying UI */}
      {replyingToText && (
        <div className="text-xs text-muted-foreground flex items-center justify-between bg-muted border border-input rounded px-3 py-2">
          <span className="truncate">Replying to: {replyingToText}</span>
          {onCancelReply && (
            <button onClick={onCancelReply} className="text-muted-foreground hover:text-foreground">
              ×
            </button>
          )}
        </div>
      )}

      {/* Recording in progress */}
      {isRecording && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-3"
        >
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <motion.div
                className="absolute w-10 h-10 rounded-full bg-destructive"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <Mic className="w-5 h-5  text-primary dark:text-white relative z-10" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Recording...</p>
              <p className="text-sm font-mono text-destructive">{formatTime(recordingTime)}</p>
            </div>
          </div>
          <button
            onClick={stopRecording}
            className="p-2 bg-destructive text-destructive-foreground rounded-full hover:brightness-105 transition"
            title="Stop recording"
          >
            <Square className="w-5 h-5" />
          </button>
        </motion.div>
      )}

      {/* Recording preview */}
      {audioBlob && !isRecording && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between bg-primary/10 border border-primary/30 rounded-xl px-4 py-3"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Mic className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Voice message</p>
              <p className="text-xs text-muted-foreground">{formatTime(recordingTime)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={cancelRecording}
              className="p-2 text-destructive hover:bg-destructive/10 rounded-full"
              title="Delete recording"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={sendVoiceMessage}
              disabled={sending}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-105 disabled:bg-muted text-sm font-medium"
            >
              Send
            </button>
          </div>
        </motion.div>
      )}

      {/* Normal input */}
      {!isRecording && !audioBlob && (
        <div className="flex items-end space-x-2">
          {/* <div className="flex-1 overflow-hidden relative">
            
            <Input
              ref={inputRef}
              value={message}
              onChange={e => {
                setMessage(e.target.value);
                autoResize();
              }}
              onKeyDown={handleKeyDown}
              placeholder={isMobile ? 'Type..' : placeholder}
              disabled={disabled || sending}
            
              className="pr-10 w-full overflow-hidden resize-none border border-input rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring disabled:bg-muted h-10 bg-background text-foreground"
            />

            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <MyEmojiPicker
                onEmojiSelect={emoji => {
                  setMessage(v => v + emoji);
                  inputRef.current?.focus();
                  autoResize();
                }}
              />
            </div>
          </div> */}
          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={message}
              onChange={e => {
                setMessage(e.target.value);
                autoResize();
              }}
              onKeyDown={handleKeyDown}
              placeholder={isMobile ? 'Type..' : placeholder}
              disabled={disabled || sending}
              className="pr-10 disabled:bg-muted h-10 bg-background text-foreground w-full"
            />
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <MyEmojiPicker
                onEmojiSelect={emoji => {
                  setMessage(v => v + emoji);
                  inputRef.current?.focus();
                  autoResize();
                }}
              />
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              onChange={handleFilesSelected}
            />
            <button
              onClick={handleFilePick}
              disabled={disabled || sending}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg disabled:opacity-50"
              title="Attach file"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <button
              onClick={handleSendLocation}
              disabled={disabled || sending}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg disabled:opacity-50"
              title="Send location"
            >
              <MapPin className="w-5 h-5" />
            </button>
            <button
              onClick={startRecording}
              disabled={disabled || sending}
              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg disabled:opacity-50"
              title="Record voice"
            >
              <Mic className="w-5 h-5" />
            </button>
            {/* <button
              onClick={handleTextSend}
              disabled={disabled || sending || !message.trim()}
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:brightness-105 disabled:bg-muted"
              title="Send message"
            >
              <Send className="w-5 h-5" />
            </button> */}
            <Button onClick={handleTextSend} disabled={disabled || sending || !message.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Location Picker */}
      <LocationPickerModal
        isOpen={showLocation}
        onClose={() => setShowLocation(false)}
        onSelect={async loc => {
          setSending(true);
          try {
            await onSend({
              messageType: 'location',
              metadata: {
                latitude: loc.lat,
                longitude: loc.lng,
                address: loc.address,
              },
              content: loc.address,
            });
          } finally {
            setSending(false);
          }
        }}
      />
    </div>
  );
};

export default SocialChatInput;
