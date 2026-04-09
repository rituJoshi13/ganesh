'use client';

import React, { useState } from 'react';
import { StaffForm } from './staff-form';
import { StaffList } from './staff-list';
import { Plus, UserCog } from 'lucide-react';

interface StaffManagementClientProps {
  initialStaff: any[];
}

export function StaffManagementClient({ initialStaff }: StaffManagementClientProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);

  const handleEdit = (member: any) => {
    setEditingMember(member);
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setEditingMember(null);
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">
              Staff Registry
            </h2>
          </div>
          
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" /> Add Staff Member
          </button>
        </div>

        <StaffList 
          staff={initialStaff} 
          onEdit={handleEdit}
        />
      </section>

      {isFormOpen && (
        <StaffForm 
          initialData={editingMember}
          onSuccess={handleClose}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
