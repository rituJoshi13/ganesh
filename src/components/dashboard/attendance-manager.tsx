'use client';

import React, { useState, useEffect } from 'react';
import { getAttendanceRegistry, submitAttendance } from '@/actions/attendanceActions';
import { AttendanceTable } from './attendance-table';
import { Calendar, Layers, ChevronRight, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AttendanceManagerProps {
  grades: any[];
  currentUserId: number;
}

export function AttendanceManager({ grades, currentUserId }: AttendanceManagerProps) {
  const [selectedGradeId, setSelectedGradeId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [registry, setRegistry] = useState<any[]>([]);
  const [academicYearId, setAcademicYearId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const selectedGrade = grades.find(g => g.id.toString() === selectedGradeId);

  useEffect(() => {
    if (selectedSectionId && date) {
      loadRegistry();
    }
  }, [selectedSectionId, date]);

  const loadRegistry = async () => {
    setLoading(true);
    setMessage(null);
    const result = await getAttendanceRegistry(parseInt(selectedSectionId), date);
    if (result.error) {
      setMessage({ type: 'error', text: result.error });
      setRegistry([]);
    } else {
      setRegistry(result.data || []);
      setAcademicYearId(result.academicYearId || null);
    }
    setLoading(false);
  };

  const handleStatusChange = (id: number, status: any) => {
    setRegistry(prev => prev.map(s => 
      s.studentProfileId === id ? { ...s, status } : s
    ));
  };

  const handleRemarksChange = (id: number, remarks: string) => {
    setRegistry(prev => prev.map(s => 
      s.studentProfileId === id ? { ...s, remarks } : s
    ));
  };

  const handleMarkAll = (status: any) => {
    setRegistry(prev => prev.map(s => ({ ...s, status })));
  };

  const handleSave = async () => {
    if (!academicYearId || !selectedSectionId) return;
    
    setSaving(true);
    const marks = registry.filter(s => s.status !== null).map(s => ({
      studentId: s.studentProfileId,
      status: s.status,
      remarks: s.remarks
    }));

    const result = await submitAttendance({
      sectionId: parseInt(selectedSectionId),
      academicYearId,
      date,
      markedBy: currentUserId,
      marks
    });

    if (result.error) {
      setMessage({ type: 'error', text: result.error });
    } else {
      setMessage({ type: 'success', text: "Attendance saved successfully!" });
      setTimeout(() => setMessage(null), 3000);
    }
    setSaving(false);
  };

  return (
    <div className="space-y-10">
      {/* 1. Selection Bar */}
      <section className="glass rounded-[2rem] border border-border/50 p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1.5">
              <Layers className="h-3 w-3" /> Select Class/Grade
            </label>
            <select 
              value={selectedGradeId}
              onChange={(e) => {
                setSelectedGradeId(e.target.value);
                setSelectedSectionId('');
                setRegistry([]);
              }}
              className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm outline-none transition-all appearance-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Select Grade</option>
              {grades.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" /> Select Section
            </label>
            <select 
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              disabled={!selectedGradeId}
              className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm outline-none transition-all appearance-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            >
              <option value="">Select Section</option>
              {selectedGrade?.sections.map((s:any) => (
                <option key={s.id} value={s.id}>Section {s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1.5">
              <Calendar className="h-3 w-3" /> Target Date
            </label>
            <input 
              type="date"
              value={date}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </section>

      {/* 2. Feedback Messages */}
      {message && (
        <div className={cn(
          "p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300",
          message.type === 'success' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" : "bg-destructive/10 border-destructive/20 text-destructive"
        )}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span className="font-bold text-sm tracking-tight">{message.text}</span>
        </div>
      )}

      {/* 3. Registry Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-sm font-bold text-muted-foreground animate-pulse">Fetching class registry...</p>
        </div>
      ) : selectedSectionId ? (
        <AttendanceTable 
          students={registry}
          onStatusChange={handleStatusChange}
          onRemarksChange={handleRemarksChange}
          onMarkAll={handleMarkAll}
          isSaving={saving}
          onSave={handleSave}
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-20 glass rounded-[3rem] border border-dashed border-border/50 text-center space-y-6">
          <div className="h-20 w-20 rounded-[2rem] bg-muted/50 flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-muted-foreground/30" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold tracking-tight">Ready to Mark Attendance?</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">Please select a Grade and Section above to populate the student registry for this date.</p>
          </div>
        </div>
      )}
    </div>
  );
}
