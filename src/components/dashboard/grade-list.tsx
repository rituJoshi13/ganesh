'use client';

import React, { useState } from 'react';
import { deleteGrade } from '@/actions/academicActions';
import { Edit2, Trash2, Users, Layers, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GradeConfigModal } from './grade-config-modal';

interface Section {
  id: number;
  name: string;
  capacity: number | null;
  classTeacher?: {
    user: {
      name: string;
    };
  } | null;
}

interface Grade {
  id: number;
  name: string;
  description: string | null;
  sections: Section[];
}

interface GradeListProps {
  grades: Grade[];
  onEdit: (grade: Grade) => void;
}

export function GradeList({ grades, onEdit }: GradeListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [configGrade, setConfigGrade] = useState<{ id: number; name: string } | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this grade and all its sections?')) return;
    
    setDeletingId(id);
    const result = await deleteGrade(id);
    if (result.error) {
      alert(result.error);
    }
    setDeletingId(null);
  };

  if (grades.length === 0) {
    return (
      <div className="glass p-12 rounded-3xl border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
          <Layers className="h-8 w-8 text-muted-foreground/50" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No Grades Defined</h3>
          <p className="text-muted-foreground max-w-xs mx-auto">Start by adding your first grade and its associated sections.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {grades.map((grade) => (
          <div 
            key={grade.id} 
            className="group glass p-6 rounded-3xl border border-border/50 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{grade.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">{grade.description || 'No description'}</p>
              </div>
              <div className="flex gap-1 h-fit opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => setConfigGrade({ id: grade.id, name: grade.name })}
                  className="p-2 hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl transition-all"
                  title="Configure Periods & Subjects"
                >
                  <Settings2 className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => onEdit(grade)}
                  className="p-2 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-xl transition-all"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDelete(grade.id)}
                  disabled={deletingId === grade.id}
                  className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-xl transition-all disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                <Users className="h-3 w-3" />
                Sections ({grade.sections.length})
              </div>
              <div className="grid gap-3">
                {grade.sections.map((section) => (
                  <div 
                    key={section.id}
                    className="p-4 rounded-2xl bg-background/50 border border-border/50 hover:border-primary/30 transition-all flex items-center justify-between group/section"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {section.name}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {section.classTeacher?.user.name || (
                            <span className="text-muted-foreground/40 font-normal italic">No class teacher</span>
                          )}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Section Mentor</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-foreground">{section.capacity}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Capacity</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-[10px] font-black uppercase tracking-tighter text-muted-foreground/40">
              <span>ID: GR-{grade.id.toString().padStart(3, '0')}</span>
              <span className="flex items-center gap-1">
                <div className="h-1 w-1 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
          </div>
        ))}
      </div>

      {configGrade && (
        <GradeConfigModal 
          gradeId={configGrade.id}
          gradeName={configGrade.name}
          onClose={() => setConfigGrade(null)}
        />
      )}
    </>
  );
}
