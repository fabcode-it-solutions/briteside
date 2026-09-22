import { useState, useRef, useEffect } from 'react';

import { Mic, MicOff, Play, Pause, Send, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';

interface VoiceRecorderProps {
  onSend: (audioBlob: Blob, duration: number) => void;
  onCancel: () => void;
}

export const VoiceRecorder = ({ onSend, onCancel }: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        setRecordedBlob(blob);
        setDuration(recordingTime);

        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const playRecording = () => {
    if (recordedBlob && !isPlaying) {
      const audioUrl = URL.createObjectURL(recordedBlob);
      audioRef.current = new Audio(audioUrl);

      audioRef.current.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };

      audioRef.current.play();
      setIsPlaying(true);
    } else if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const deleteRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setRecordedBlob(null);
    setIsPlaying(false);
    setDuration(0);
    setRecordingTime(0);
  };

  const sendVoiceNote = () => {
    if (recordedBlob) {
      onSend(recordedBlob, duration);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
      {!recordedBlob ? (
        <>
          <Button
            variant={isRecording ? 'destructive' : 'default'}
            size="icon"
            onClick={isRecording ? stopRecording : startRecording}
            className={cn('rounded-full', isRecording && 'animate-pulse')}
          >
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>

          <div className="flex-1">
            {isRecording ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-mono">{formatTime(recordingTime)}</span>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">Tap to record</span>
            )}
          </div>

          <Button variant="ghost" size="icon" onClick={onCancel}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </>
      ) : (
        <>
          <Button variant="outline" size="icon" onClick={playRecording} className="rounded-full">
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-primary/20 h-1 rounded-full">
                <div className="bg-primary h-1 rounded-full w-full"></div>
              </div>
              <span className="text-sm font-mono">{formatTime(duration)}</span>
            </div>
          </div>

          <Button variant="ghost" size="icon" onClick={deleteRecording}>
            <Trash2 className="h-4 w-4" />
          </Button>

          <Button variant="default" size="icon" onClick={sendVoiceNote}>
            <Send className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
};
