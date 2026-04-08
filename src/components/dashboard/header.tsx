'use client';

import React from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserAvatar } from './user-avatar';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Menu, Calendar } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { data: session } = useSession();
  const activeYear = useSelector((state: RootState) => state.academic.activeYear);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md transition-all duration-300">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors"
          >
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/dashboard/academic-years" className="flex items-center gap-4 group">


            {activeYear && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50 border border-border animate-in fade-in slide-in-from-left-2 duration-500">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold text-foreground">
                  {activeYear.name}
                </span>
              </div>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="h-4 w-px bg-border mx-1 hidden sm:block" />
          <div className="flex items-center gap-3 pl-1">
            <div className="hidden sm:flex flex-col items-end text-sm">
              <span className="font-semibold text-foreground leading-none">
                {session?.user?.name || 'User'}
              </span>
              <span className="text-muted-foreground text-[10px] uppercase tracking-wider mt-1 font-bold">
                {session?.user?.role || 'Guest'}
              </span>
            </div>
            <UserAvatar name={session?.user?.name} className="h-9 w-9" />
          </div>
        </div>
      </div>
    </header>
  );
}
