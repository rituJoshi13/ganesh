import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { TimetableManager } from '@/components/dashboard/timetable-manager';

export const dynamic = 'force-dynamic';

export default async function TimetablePage() {
  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Academic Timetable
          </h1>
          <p className="text-muted-foreground">
            Schedule classes and manage weekly section timetables.
          </p>
        </div>

        <TimetableManager />
      </div>
    </DashboardLayout>
  );
}
