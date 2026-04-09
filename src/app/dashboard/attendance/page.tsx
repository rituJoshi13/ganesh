import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { AttendanceManager } from '@/components/dashboard/attendance-manager';
import { getGradesWithSections } from '@/actions/academicActions';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AttendancePage() {
  const grades = await getGradesWithSections();
  const session = await getServerSession(authOptions);
  
  const currentUserId = session?.user?.id ? parseInt(session.user.id) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Attendance Management
          </h1>
          <p className="text-muted-foreground">
            Track daily student presence, tardiness, and leaves.
          </p>
        </div>

        <AttendanceManager 
          grades={grades} 
          currentUserId={currentUserId}
        />
      </div>
    </DashboardLayout>
  );
}
