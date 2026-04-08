import React from 'react';
import { getActiveYear } from '@/actions/academicYearActions';
import { StoreInitializer } from '@/components/store-initializer';
import { DashboardShell } from './dashboard-shell';

export async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const activeYear = await getActiveYear();

  return (
    <div className="flex h-screen bg-background transition-colors duration-300">
      {/* Hydrate Redux Store with activeYear from Server */}
      <StoreInitializer activeYear={activeYear} />
      
      <DashboardShell>
        {children}
      </DashboardShell>
    </div>
  );
}
