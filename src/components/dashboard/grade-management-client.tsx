'use client';

import React, { useState } from 'react';
import { GradeForm } from './grade-form';
import { GradeList } from './grade-list';
import { Plus, X, Layers } from 'lucide-react';

interface Section {
  id: number;
  name: string;
  capacity: number | null;
}

interface Grade {
  id: number;
  name: string;
  description: string | null;
  sections: Section[];
}

interface GradeManagementClientProps {
  initialGrades: any[];
}

export function GradeManagementClient({ initialGrades }: GradeManagementClientProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSuccess = () => {
    setShowForm(false);
    setEditingGrade(null);
    // Data will revalidate via Server Actions revalidatePath
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">
              {showForm ? (editingGrade ? 'Edit Grade' : 'Add New Grade') : 'Overview'}
            </h2>
          </div>
          
          {!showForm && (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Add Grade
            </button>
          )}
        </div>

        {showForm ? (
          <GradeForm 
            initialData={editingGrade} 
            onSuccess={handleSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingGrade(null);
            }} 
          />
        ) : (
          <GradeList grades={initialGrades} onEdit={handleEdit} />
        )}
      </section>
    </div>
  );
}
