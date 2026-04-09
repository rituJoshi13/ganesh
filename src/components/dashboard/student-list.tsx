'use client';

import React from 'react';
import { Mail, Phone, User, MapPin, GraduationCap, CheckCircle2, MoreHorizontal, Edit2, Trash2, Loader2 } from 'lucide-react';
import { softDeleteStudent } from '@/actions/studentActions';
import { cn } from '@/lib/utils';

interface Student {
  id: number;
  userId: number;
  parentId: number | null;
  enrollmentNumber: string;
  dateOfBirth: string | null;
  gender: string | null;
  bloodGroup: string | null;
  address: string | null;
  user: {
    name: string;
    email: string;
    phone: string | null;
  };
  parent?: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
  } | null;
  enrollments: {
    id: number;
    status: string;
    rollNumber: string | null;
    sectionId: number;
    academicYearId: number;
    section: {
      name: string;
      gradeId: number;
      grade: {
        name: string;
      };
    };
    academicYear: {
      name: string;
    };
  }[];
}

interface StudentListProps {
  students: Student[];
  onEdit?: (student: Student) => void;
}

export function StudentList({ students, onEdit }: StudentListProps) {
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const handleDelete = async (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to remove ${student.user.name}? This will mark them as an ex-student.`)) return;
    
    setDeletingId(student.id);
    const result = await softDeleteStudent(student.id, student.userId);
    if (result.error) {
      alert(result.error);
    }
    setDeletingId(null);
  };

  if (students.length === 0) {
    return (
      <div className="glass p-12 rounded-[2rem] border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
          <GraduationCap className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No Students Enrolled</h3>
          <p className="text-muted-foreground max-sm mx-auto">Use the Admission Wizard to register your first student into the system.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-[2rem] border border-border/50 overflow-hidden animate-in fade-in duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/30 border-b border-border/50">
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Student</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-center">Current Enrollment</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Guardian</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Contact</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {students.map((student) => {
              const activeEnrollment = student.enrollments[0]; // Assuming latest is first
              return (
                <tr 
                  key={student.id} 
                  className="group hover:bg-primary/5 transition-colors duration-200"
                >
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {student.user.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-foreground group-hover:text-primary transition-colors">{student.user.name}</p>
                          {activeEnrollment?.status === 'active' && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shadow-sm" />
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">{student.enrollmentNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {activeEnrollment ? (
                      <div className="inline-flex flex-col items-center">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-1">
                          {activeEnrollment.section.grade.name} - {activeEnrollment.section.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-bold">
                          Roll No: {activeEnrollment.rollNumber || '--'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] italic text-muted-foreground/40">Not Enrolled</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <p className="text-sm font-bold text-foreground">{student.parent?.name || '---'}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Guardian</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3 opacity-50 shrink-0" />
                        <span className="truncate max-w-[120px]">{student.user.email || '---'}</span>
                      </div>
                      {student.user.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3 opacity-50 shrink-0" />
                          {student.user.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-10 sm:opacity-0 group-hover:opacity-100 transition-all duration-200">
                      <button 
                        onClick={() => onEdit?.(student)}
                        className="p-2 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-all"
                        title="Edit Student"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, student)}
                        disabled={deletingId === student.id}
                        className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-all disabled:opacity-50"
                        title="Delete Student"
                      >
                        {deletingId === student.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
