'use client';
import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="px-8 py-3 bg-destructive text-destructive-foreground rounded-xl shadow-lg shadow-destructive/20 hover:bg-destructive/90 hover:shadow-destructive/30 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
    >
      Sign Out
    </button>
  );
}
