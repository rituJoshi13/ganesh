'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { User, CheckCircle2, XCircle, Clock, PieChart, Info, Save } from 'lucide-react';

interface StudentMark {
  studentProfileId: number;
  studentName: string;
  rollNumber: string | null;
  status: 'present' | 'absent' | 'late' | 'half_day' | null;
  remarks: string;
}

interface AttendanceTableProps {
  students: StudentMark[];
  onStatusChange: (id: number, status: StudentMark['status']) => void;
  onRemarksChange: (id: number, remarks: string) => void;
  onMarkAll: (status: StudentMark['status']) => void;
  isSaving: boolean;
  onSave: () => void;
}

export function AttendanceTable({ 
  students, 
  onStatusChange, 
  onRemarksChange, 
  onMarkAll,
  isSaving,
  onSave
}: AttendanceTableProps) {
  
  const stats = {
    total: students.length,
    present: students.filter(s => s.status === 'present').length,
    absent: students.filter(s => s.status === 'absent').length,
    late: students.filter(s => s.status === 'late').length,
    half: students.filter(s => s.status === 'half_day').length,
    unmarked: students.filter(s => s.status === null).length
  };

  const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Quick Summary & Actions */}
      <div className="grid gap-6 md:grid-cols-4">
        <div className="glass p-6 rounded-[2rem] border border-border/50 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <PieChart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Attendance</p>
            <h3 className="text-2xl font-bold">{percentage}%</h3>
          </div>
        </div>
        
        <div className="md:col-span-3 glass p-4 rounded-[2rem] border border-border/50 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Quick Mark:</span>
            <button 
              onClick={() => onMarkAll('present')}
              className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500/20 transition-all active:scale-95"
            >
              All Present
            </button>
            <button 
              onClick={() => onMarkAll('absent')}
              className="px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-black uppercase tracking-widest hover:bg-destructive/20 transition-all active:scale-95"
            >
              All Absent
            </button>
          </div>

          <button 
            onClick={onSave}
            disabled={isSaving || stats.total === 0}
            className="flex items-center gap-2 px-8 py-2.5 bg-primary text-primary-foreground rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Attendance
          </button>
        </div>
      </div>

      <div className="glass rounded-[2rem] border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/30 border-b border-border/50">
                <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Roll #</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Student</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-center">Status</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {students.map((student) => (
                <tr key={student.studentProfileId} className="group hover:bg-primary/5 transition-colors duration-200">
                  <td className="px-6 py-4">
                    <span className="text-sm font-black text-muted-foreground/50 tabular-nums">
                      {student.rollNumber || '--'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-xs font-bold">
                        {student.studentName.charAt(0)}
                      </div>
                      <p className="font-bold text-foreground">{student.studentName}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1.5">
                      {[
                        { id: 'present', label: 'P', icon: CheckCircle2, color: 'emerald' },
                        { id: 'absent', label: 'A', icon: XCircle, color: 'destructive' },
                        { id: 'late', label: 'L', icon: Clock, color: 'amber' },
                        { id: 'half_day', label: 'H', icon: PieChart, color: 'indigo' },
                      ].map((status) => (
                        <button
                          key={status.id}
                          onClick={() => onStatusChange(student.studentProfileId, status.id as any)}
                          className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-300 relative group/p",
                            student.status === status.id
                              ? `bg-${status.color}-500/10 text-${status.color}-600 ring-2 ring-${status.color}-500/20`
                              : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
                          )}
                          title={status.id.replace('_', ' ')}
                        >
                          <status.icon className="h-4.5 w-4.5" />
                          <span className="absolute -top-8 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/p:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none uppercase font-bold tracking-widest">
                            {status.id.replace('_', ' ')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <input 
                      value={student.remarks}
                      onChange={(e) => onRemarksChange(student.studentProfileId, e.target.value)}
                      placeholder="Add note..."
                      className="w-full h-10 px-4 bg-muted/30 border border-transparent rounded-xl text-xs focus:ring-2 focus:ring-primary/20 focus:bg-background transition-all outline-none"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const Loader2 = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={cn("animate-spin", className)}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
