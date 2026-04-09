import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { SubjectManagementClient } from '@/components/dashboard/subject-management-client';
import { getSubjects } from '@/actions/subjectActions';

export const dynamic = 'force-dynamic';

export default async function SubjectsPage() {
  const subjects = await getSubjects();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Subject Registry
          </h1>
          <p className="text-muted-foreground">
            Define and manage the global library of academic subjects.
          </p>
        </div>

        <SubjectManagementClient initialSubjects={subjects} />
      </div>
    </DashboardLayout>
  );
}
