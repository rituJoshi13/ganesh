'use client';

import React, { useState } from 'react';
import { AdmissionWizard } from './admission-wizard';
import { StudentList } from './student-list';
import { Plus, GraduationCap, ArrowLeft } from 'lucide-react';

interface StudentManagementClientProps {
  initialStudents: any[];
}

export function StudentManagementClient({ initialStudents }: StudentManagementClientProps) {
  const [showAdmission, setShowAdmission] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);

  const handleEdit = (student: any) => {
    setEditingStudent(student);
    setShowAdmission(true);
  };

  const handleClose = () => {
    setShowAdmission(false);
    setEditingStudent(null);
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">
              {showAdmission 
                ? (editingStudent ? 'Edit Student Profile' : 'Student Admission') 
                : 'Student Registry'
              }
            </h2>
          </div>
          
          <button 
            onClick={() => {
              if (showAdmission) handleClose();
              else setShowAdmission(true);
            }}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
          >
            {showAdmission ? (
              <>
                <ArrowLeft className="h-4 w-4" /> Back to Registry
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> New Admission
              </>
            )}
          </button>
        </div>

        {showAdmission ? (
          <div className="max-w-4xl mx-auto">
            <AdmissionWizard 
              editData={editingStudent}
              onSuccess={handleClose}
              onCancel={handleClose} 
            />
          </div>
        ) : (
          <StudentList 
            students={initialStudents} 
            onEdit={handleEdit}
          />
        )}
      </section>
    </div>
  );
}
