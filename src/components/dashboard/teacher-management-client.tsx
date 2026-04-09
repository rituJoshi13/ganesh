'use client';

import React, { useState } from 'react';
import { TeacherForm } from './teacher-form';
import { TeacherList } from './teacher-list';
import { Plus, Users } from 'lucide-react';

interface TeacherManagementClientProps {
  initialTeachers: any[];
}

export function TeacherManagementClient({ initialTeachers }: TeacherManagementClientProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any | null>(null);

  const handleEdit = (teacher: any) => {
    setEditingTeacher(teacher);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSuccess = () => {
    setShowForm(false);
    setEditingTeacher(null);
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1.5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold tracking-wide uppercase">
              {showForm ? (editingTeacher ? 'Edit Profile' : 'Registration') : 'Faculty Directory'}
            </h2>
          </div>
          
          {!showForm && (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" /> Add Teacher
            </button>
          )}
        </div>

        {showForm ? (
          <TeacherForm 
            initialData={editingTeacher} 
            onSuccess={handleSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingTeacher(null);
            }} 
          />
        ) : (
          <TeacherList teachers={initialTeachers} onEdit={handleEdit} />
        )}
      </section>
    </div>
  );
}
