'use client';

import React from 'react';

interface UserAvatarProps {
  name?: string | null;
  className?: string;
}

export function UserAvatar({ name, className = "" }: UserAvatarProps) {
  const initials = name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <div className={`flex items-center justify-center rounded-full bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20 ${className}`}>
      {initials}
    </div>
  );
}
