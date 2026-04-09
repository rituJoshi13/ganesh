import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { getStudents } from '@/actions/studentActions';
import { StudentManagementClient } from '@/components/dashboard/student-management-client';

export const dynamic = 'force-dynamic';

export default async function StudentsPage() {
  const initialStudents = await getStudents();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Student Management
          </h1>
          <p className="text-muted-foreground">
            Manage student registrations, parents, and academic enrollments.
          </p>
        </div>

        <StudentManagementClient initialStudents={initialStudents} />
      </div>
    </DashboardLayout>
  );
}
