import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { getGradesWithSections } from '@/actions/academicActions';
import { GradeManagementClient } from '@/components/dashboard/grade-management-client';

import { StoreInitializer } from '@/components/store-initializer';

export const dynamic = 'force-dynamic';

export default async function GradesPage() {
  const initialGrades = await getGradesWithSections();

  return (
    <DashboardLayout>
      <StoreInitializer grades={initialGrades} />
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Grades & Sections
          </h1>
          <p className="text-muted-foreground">
            Define your school's educational levels and classroom divisions. Each grade can have up to 4 sections.
          </p>
        </div>

        <GradeManagementClient initialGrades={initialGrades} />
      </div>
    </DashboardLayout>
  );
}
