'use client';

import React, { useState } from 'react';
import { deleteTeacher } from '@/actions/teacherActions';
import { Edit2, Trash2, Mail, Phone, BadgeCheck, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Teacher {
  id: number;
  userId: number;
  employeeId: string;
  isClassTeacher: boolean;
  user: {
    name: string;
    email: string;
    phone: string | null;
  };
  classSection?: {
    name: string;
    gradeId: number;
    grade: {
      name: string;
    };
  };
}

interface TeacherListProps {
  teachers: Teacher[];
  onEdit: (teacher: Teacher) => void;
}

export function TeacherList({ teachers, onEdit }: TeacherListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number, userId: number) => {
    if (!confirm('Are you sure you want to delete this teacher? This will also delete their login account.')) return;
    
    setDeletingId(id);
    const result = await deleteTeacher(id, userId);
    if (result.error) {
      alert(result.error);
    }
    setDeletingId(null);
  };

  if (teachers.length === 0) {
    return (
      <div className="glass p-12 rounded-3xl border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
          <UserCircle2 className="h-8 w-8 text-muted-foreground/50" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No Teachers Registered</h3>
          <p className="text-muted-foreground max-w-xs mx-auto">Click "Add Teacher" to start building your faculty directory.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl border border-border/50 overflow-hidden animate-in fade-in duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/30 border-b border-border/50">
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Faculty</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Employee ID</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Contact Info</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {teachers.map((teacher) => (
              <tr 
                key={teacher.id} 
                className="group hover:bg-primary/5 transition-colors duration-200"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {teacher.user.name.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors">{teacher.user.name}</p>
                        {teacher.isClassTeacher && (
                          <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">ID: {teacher.id}</p>
                        {teacher.classSection && (
                          <>
                            <span className="h-1 w-1 rounded-full bg-border" />
                            <span className="text-[10px] font-black text-primary uppercase tracking-tighter">
                              {teacher.classSection.grade.name} - {teacher.classSection.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                    {teacher.employeeId}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3 opacity-50" />
                      {teacher.user.email}
                    </div>
                    {teacher.user.phone && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3 opacity-50" />
                        {teacher.user.phone}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-10 sm:opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <button 
                      onClick={() => onEdit(teacher)}
                      className="p-2 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-all"
                      title="Edit Profile"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(teacher.id, teacher.userId)}
                      disabled={deletingId === teacher.id}
                      className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-all disabled:opacity-50"
                      title="Delete Teacher"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
