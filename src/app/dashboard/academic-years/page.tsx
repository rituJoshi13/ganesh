import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { AcademicYearForm } from '@/components/dashboard/academic-year-form';
import { AcademicYearTable } from '@/components/dashboard/academic-year-table';
import { getAcademicYears } from '@/actions/academicYearActions';

export const dynamic = 'force-dynamic';

export default async function AcademicYearsPage() {
  const years = await getAcademicYears();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Academic Years
          </h1>
          <p className="text-muted-foreground">
            Manage your school's academic periods. Note that only one year can be active at a time to drive core operations.
          </p>
        </div>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">Add Period</h2>
          </div>
          <AcademicYearForm />
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">All Periods</h2>
          </div>
          <AcademicYearTable years={years} />
        </section>
      </div>
    </DashboardLayout>
  );
}
