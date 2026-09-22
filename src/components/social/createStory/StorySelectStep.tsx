import React, { useRef, useState } from 'react';
import Link from 'next/link';

interface StorySelectStepProps {
  onFileSelect: (file: File) => void;
}

const TIPS = [
  {
    icon: '📸',
    title: 'High Quality Media',
    desc: 'Use clear, well-lit photos or videos for better engagement',
  },
  {
    icon: '⏱️',
    title: 'Keep It Brief',
    desc: 'Stories that are 15-30 seconds long get the most views',
  },
  {
    icon: '🏷️',
    title: 'Add Categories',
    desc: 'Categorize your story to reach the right audience',
  },
  {
    icon: '🤝',
    title: 'Be Creative',
    desc: 'Use captions, stickers, or filters to make it stand out',
  },
  {
    icon: '🔒',
    title: 'Privacy Control',
    desc: 'Choose who can see your story - everyone or just followers',
  },
];

export default function StorySelectStep({ onFileSelect }: StorySelectStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showTips, setShowTips] = useState(true);

  const handleFile = (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      alert('File size must be under 50MB');
      return;
    }
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      alert('Please select an image or video');
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  return (
    <div className="min-h-screen  flex flex-col">
      <div className="border-b border-border/50 sticky top-0 z-50 backdrop-blur-sm bg-background/95">
        <div className="flex items-center justify-between max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/feed"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Go back"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-bold">Create Your Story</h1>
              <p className="text-xs text-muted-foreground">Share your moment with the community</p>
            </div>
          </div>
          <span className="text-2xl">✨</span>
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center p-6">
        <div className="flex flex-col lg:flex-row gap-6 w-full max-w-4xl">
          {showTips && (
            <div className="w-full lg:w-80 space-y-5 order-2 lg:order-1">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">💡 Story Tips</h3>
                <div className="space-y-3.5">
                  {TIPS.map(tip => (
                    <div key={tip.title} className="flex items-start gap-3">
                      <span className="text-xl">{tip.icon}</span>
                      <div>
                        <p className="font-semibold text-sm">{tip.title}</p>
                        <p className="text-xs text-muted-foreground">{tip.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <h3 className="text-lg font-bold flex items-center gap-2">📊 Did You Know?</h3>
                <p className="text-sm text-muted-foreground">
                  <span className="font-bold text-primary">87%</span> of viewers engage with stories
                  they find interesting
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-bold text-foreground">Stories</span> are 3x more likely to
                  be shared than posts
                </p>
              </div>
            </div>
          )}
          <div className="flex-1 space-y-6 order-1 lg:order-2">
            <div className="flex justify-end">
              <button
                onClick={() => setShowTips(!showTips)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {showTips ? 'Hide Tips & Widen' : 'Show Tips'}
              </button>
            </div>
            <div
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-primary bg-primary/5 scale-[1.02]'
                  : 'border-border hover:border-primary/50 hover:bg-muted/30'
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-7 h-7 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
              </div>
              <p className="font-semibold text-base mb-1">Add to your story</p>
              <p className="text-sm text-muted-foreground">
                Drag & drop or tap to select a photo or video
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Supports images and videos up to 50MB
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: '🖼️', label: 'Photo' },
                { icon: '🎬', label: 'Video' },
              ].map(({ icon, label }) => (
                <button
                  key={label}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-14 flex flex-col items-center justify-center gap-1 border border-border rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <span className="text-xl">{icon}</span>
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 px-4 py-3 text-sm">
              💬 <span className="font-semibold text-blue-900 dark:text-blue-300">Note:</span>{' '}
              <span className="text-blue-800 dark:text-blue-400">
                Your story will be visible to the community for 24 hours. You can delete it anytime.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
