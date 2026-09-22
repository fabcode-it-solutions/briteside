'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  Calendar,
  PlusSquare,
  User,
  Camera,
  FileText,
  CalendarPlus,
  Ticket,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { AuthRequiredDialog } from '@/components/ui/AuthRequiredDialog';

export const MobileNav = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/talent', icon: Search, label: 'Discover' },
    { path: '/events', icon: Calendar, label: 'Events' },
  ];

  return (
    <>
      <div className="md:hidden fixed bottom-0 w-full border-t bg-background/80 backdrop-blur-md z-40">
        <div className="flex items-center justify-around h-16">
          {navItems.map(item => (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full',
                isActive(item.path) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}

          {user ? (
            <Link
              href={`/profile/${user.username}`}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full',
                pathname.startsWith('/profile')
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <User className="h-5 w-5" />
              <span className="text-xs mt-1">Profile</span>
            </Link>
          ) : (
            <div
              className="flex flex-col items-center justify-center w-full h-full cursor-pointer text-muted-foreground hover:text-foreground"
              onClick={() => setAuthDialogOpen(true)}
            >
              <User className="h-5 w-5" />
              <span className="text-xs mt-1">Profile</span>
            </div>
          )}

          <DropdownMenu open={user ? undefined : false}>
            <DropdownMenuTrigger asChild>
              <div
                className={cn(
                  'flex flex-col items-center justify-center w-full h-full cursor-pointer',
                  isActive('/create')
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                onClick={() => {
                  if (!user) {
                    setAuthDialogOpen(true);
                  }
                }}
              >
                <PlusSquare className="h-5 w-5" />
                <span className="text-xs mt-1">Create</span>
              </div>
            </DropdownMenuTrigger>

            {user && (
              <DropdownMenuContent align="end" side="top" className="mb-2">
                <DropdownMenuItem className="flex items-center gap-2">
                  <Link href="/create-story" className="flex items-center gap-2 cursor-pointer">
                    <Camera className="h-4 w-4" />
                    <span>Create Story</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Create Post</span>
                </DropdownMenuItem>

                <DropdownMenuItem className="flex items-center gap-2">
                  <CalendarPlus className="h-4 w-4" />
                  <span>Create Event</span>
                </DropdownMenuItem>

                <DropdownMenuItem className="flex items-center gap-2">
                  <Ticket className="h-4 w-4" />
                  <span>Sell Ticket</span>
                </DropdownMenuItem>

                <DropdownMenuItem className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  <span>Start Discussion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            )}
          </DropdownMenu>
        </div>
      </div>
      <AuthRequiredDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  );
};
