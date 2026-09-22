/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { ArrowLeft, Sun, Moon, Monitor, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAccentColor } from './AccentColorContext';

const SettingsAppearance = () => {
  const { theme, setTheme } = useTheme();
  const { accentColor, setAccentColor } = useAccentColor();

  const THEME_OPTIONS = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const;
  const accentColors = [
    { value: 'green', label: 'Green', color: 'bg-emerald-500' },
    { value: 'blue', label: 'Blue', color: 'bg-blue-500' },
    { value: 'purple', label: 'Purple', color: 'bg-purple-500' },
    { value: 'orange', label: 'Orange', color: 'bg-orange-500' },
    { value: 'pink', label: 'Pink', color: 'bg-pink-500' },
    { value: 'red', label: 'Red', color: 'bg-red-500' },
    { value: 'yellow', label: 'Yellow', color: 'bg-yellow-500' },
  ];

  console.log(theme, 'theme');

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4 md:p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/feed">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Appearance</h1>
        </div>

        <div className="space-y-6">
          {/* ── Theme ─────────────────────────────────────────── */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Sun className="h-5 w-5 text-primary" />
                Theme
              </CardTitle>
              <CardDescription>Choose your preferred color scheme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setTheme(value)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all',
                      theme === value
                        ? 'border-[var(--accent-color)]'
                        : 'border-border hover:border-muted-foreground'
                    )}
                  >
                    <Icon className="h-6 w-6 text-foreground" />
                    <span className="text-sm font-medium text-foreground">{label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" />
                Accent Color
              </CardTitle>
              <CardDescription>Customize your app&rsquo;s accent color</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {accentColors.map(color => (
                    <button
                      key={color.value}
                      onClick={() => setAccentColor(color.value as any)}
                      className={cn(
                        'flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all shrink-0',
                        accentColor === color.value ? 'border-primary' : 'border-transparent'
                      )}
                    >
                      <div className={cn('h-8 w-8 rounded-full', color.color)} />
                      <span className="text-xs text-muted-foreground">{color.label}</span>
                    </button>
                  ))}
                </div>
                <div className="absolute right-0 top-0 bottom-2 w-8 bg-gradient-to-l from-card to-transparent pointer-events-none md:hidden" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsAppearance;
