'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Calendar, 
  Layers, 
  Box, 
  Users, 
  GraduationCap, 
  UserRound, 
  BookOpen, 
  Clock, 
  ClipboardCheck,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { signOut } from 'next-auth/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const groups = [
  {
    title: 'Academic Setup',
    items: [
      { name: 'Academic Year', href: '/dashboard/academic-years', icon: Calendar },
      { name: 'Grade & Sections', href: '/dashboard/grades', icon: Layers },
      { name: 'Subjects', href: '/dashboard/subjects', icon: BookOpen },
    ]
  },
  {
    title: 'User Management',
    items: [
      { name: 'Staff Management', href: '/dashboard/staff', icon: Users },
      { name: 'Teachers', href: '/dashboard/teachers', icon: GraduationCap },
      { name: 'Students', href: '/dashboard/students', icon: UserRound },
    ]
  },
  {
    title: 'Operations',
    items: [
      { name: 'Academic Timetable', href: '/dashboard/timetable', icon: Calendar },
      { name: 'Student Attendance', href: '/dashboard/attendance', icon: ClipboardCheck },
    ]
  }
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm lg:hidden transition-all duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed left-0 top-0 z-50 h-screen w-72 border-r border-border bg-card transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 items-center px-6 border-b border-border bg-background/50">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20">
              G
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
              Ganesh App
            </span>
          </Link>
        </div>

        <nav className="flex flex-col gap-6 p-6 h-[calc(100vh-64px)] overflow-y-auto scrollbar-hide">
          <Link 
            href="/dashboard"
            onClick={onClose}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
              pathname === '/dashboard' 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <LayoutDashboard className="h-5 w-5 transition-transform group-hover:scale-110" />
            <span className="font-semibold text-sm">Dashboard Overview</span>
            {pathname === '/dashboard' && <ChevronRight className="ml-auto h-4 w-4" />}
          </Link>

          {groups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="px-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted-foreground/60 flex items-center gap-2">
                <span className="w-4 h-px bg-border sm:hidden" />
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group",
                        isActive 
                          ? "bg-primary/10 text-primary border border-primary/20" 
                          : "text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent"
                      )}
                    >
                      <item.icon className={cn(
                        "h-4.5 w-4.5 transition-transform group-hover:scale-110",
                        isActive ? "text-primary" : "text-muted-foreground/70 group-hover:text-foreground"
                      )} />
                      {item.name}
                      {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-auto pt-6 border-t border-border">
            <button 
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-destructive hover:bg-destructive/10 transition-all group"
            >
              <LogOut className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              Sign Out
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}
