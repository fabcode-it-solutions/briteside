'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import CreateStoryForm from '@/components/social/CreateStoryForm';

export default function Page() {
  // const router = useRouter();
  // const { user, loading } = useAuth();
  // useEffect(() => {
  //   if (!loading && !user) {
  //     router.push('/login');
  //   }
  // }, [loading, user, router]);
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/50">
      {/* Header with back button */}
      <div className="border-b border-border/50 sticky top-0 z-50 backdrop-blur-sm bg-background/95">
        <div className="flex items-center justify-between max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/talent"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Go back"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl md:text-2xl font-bold">Create Your Story</h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                Share your moment with the community
              </p>
            </div>
          </div>
          <div className="text-3xl">✨</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row items-start justify-center gap-8 max-w-6xl mx-auto px-4 py-8 md:py-12">
        {/* Tips Section - Left */}
        <div className="w-full lg:w-80 space-y-6">
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">💡</span>
              <h2 className="text-lg font-semibold">Story Tips</h2>
            </div>

            <div className="space-y-3">
              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">📸</span>
                <div>
                  <p className="font-medium text-sm">High Quality Media</p>
                  <p className="text-xs text-muted-foreground">
                    Use clear, well-lit photos or videos for better engagement
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">⏱️</span>
                <div>
                  <p className="font-medium text-sm">Keep It Brief</p>
                  <p className="text-xs text-muted-foreground">
                    Stories that are 15-30 seconds long get the most views
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">🏷️</span>
                <div>
                  <p className="font-medium text-sm">Add Categories</p>
                  <p className="text-xs text-muted-foreground">
                    Categorize your story to reach the right audience
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">✍️</span>
                <div>
                  <p className="font-medium text-sm">Be Creative</p>
                  <p className="text-xs text-muted-foreground">
                    Use captions, stickers, or filters to make it stand out
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">🔒</span>
                <div>
                  <p className="font-medium text-sm">Privacy Control</p>
                  <p className="text-xs text-muted-foreground">
                    Choose who can see your story - everyone or just followers
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="text-xl">📊</span> Did You Know?
            </h3>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">87%</span> of viewers engage with
                stories they find interesting
              </p>
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Stories</span> are 3x more likely to
                be shared than posts
              </p>
            </div>
          </div>
        </div>

        {/* Form Section - Right */}
        <div className="w-full lg:flex-1 lg:max-w-2xl">
          <div className="bg-card border border-border rounded-xl shadow-sm p-6 md:p-8">
            <CreateStoryForm />
          </div>

          {/* Info box */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">💬 Note:</span> Your story will be visible to the
              community for 24 hours. You can delete it anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Help */}
      <div className="mt-12 md:mt-16 px-4 py-8 border-t border-border/50">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Need help? Check our{' '}
            <Link
              href="/help"
              className=" text-primary dark:text-white hover:underline font-medium"
            >
              FAQ
            </Link>{' '}
            or{' '}
            <Link
              href="/contact"
              className=" text-primary dark:text-white hover:underline font-medium"
            >
              contact us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
