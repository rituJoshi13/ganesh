import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { getTeachers } from '@/actions/teacherActions';
import { TeacherManagementClient } from '@/components/dashboard/teacher-management-client';

export const dynamic = 'force-dynamic';

export default async function TeachersPage() {
  const initialTeachers = await getTeachers();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Teachers
          </h1>
          <p className="text-muted-foreground">
            Manage your faculty directory and assign class teacher privileges.
          </p>
        </div>

        <TeacherManagementClient initialTeachers={initialTeachers} />
      </div>
    </DashboardLayout>
  );
}
