import React from 'react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { getStaffMembers } from '@/actions/staffActions';
import { StaffManagementClient } from '@/components/dashboard/staff-management-client';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const staff = await getStaffMembers();

  return (
    <DashboardLayout>
      <div className="space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Staff Management
          </h1>
          <p className="text-muted-foreground">
            Manage administrative, support, and office staff accounts.
          </p>
        </div>

        <StaffManagementClient initialStaff={staff} />
      </div>
    </DashboardLayout>
  );
}
