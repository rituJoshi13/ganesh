'use client';

import React, { useState, useEffect } from 'react';
import { getGradesWithSections } from '@/actions/academicActions';
import { getPeriods } from '@/actions/periodActions';
import { getGradeSubjects } from '@/actions/gradeSubjectActions';
import { getTimetableForSection, upsertTimetableEntry, deleteTimetableEntry } from '@/actions/timetableActions';
import { getTeachers } from '@/actions/teacherActions';
import { 
  Calendar, 
  Layers, 
  ChevronRight, 
  Plus, 
  Edit2, 
  Trash2, 
  Loader2, 
  Clock, 
  User, 
  BookOpen,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

export function TimetableManager() {
  const [grades, setGrades] = useState<any[]>([]);
  const [selectedGradeId, setSelectedGradeId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  
  const [periods, setPeriods] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    subjectId: '',
    teacherId: '',
    dayOfWeek: '' as any,
    periodId: ''
  });

  useEffect(() => {
    async function loadInitial() {
      const [g, t] = await Promise.all([getGradesWithSections(), getTeachers()]);
      setGrades(g);
      setTeachers(t);
    }
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedSectionId) {
      loadSectionData();
    }
  }, [selectedSectionId]);

  const loadSectionData = async () => {
    setLoading(true);
    const gradeId = parseInt(selectedGradeId);
    const sectionId = parseInt(selectedSectionId);
    
    const [p, tt, sub] = await Promise.all([
      getPeriods(gradeId),
      getTimetableForSection(sectionId),
      getGradeSubjects(gradeId)
    ]);
    
    setPeriods(p);
    setTimetable(tt);
    setSubjects(sub);
    setLoading(false);
  };

  const handleAddSlot = (day: string, periodId: number) => {
    setFormData({
      subjectId: '',
      teacherId: '',
      dayOfWeek: day as any,
      periodId: periodId.toString()
    });
    setEditingSlot(null);
    setIsModalOpen(true);
  };

  const handleEditSlot = (entry: any) => {
    setFormData({
      subjectId: entry.subjectId.toString(),
      teacherId: entry.teacherId.toString(),
      dayOfWeek: entry.dayOfWeek,
      periodId: entry.periodId.toString()
    });
    setEditingSlot(entry);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const result = await upsertTimetableEntry({
      id: editingSlot?.id,
      sectionId: parseInt(selectedSectionId),
      subjectId: parseInt(formData.subjectId),
      teacherId: parseInt(formData.teacherId),
      periodId: parseInt(formData.periodId),
      dayOfWeek: formData.dayOfWeek as any
    });

    if (result.error) {
      alert(result.error);
      setSaving(false);
    } else {
      setIsModalOpen(false);
      loadSectionData();
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this entry?")) return;
    await deleteTimetableEntry(id);
    loadSectionData();
  };

  const selectedGrade = grades.find(g => g.id.toString() === selectedGradeId);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Selector */}
      <section className="glass rounded-[2rem] border border-border/50 p-6 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-4 flex-1 min-w-[300px]">
            <Layers className="h-5 w-5 text-primary" />
            <select 
              value={selectedGradeId}
              onChange={(e) => {
                setSelectedGradeId(e.target.value);
                setSelectedSectionId('');
                setTimetable([]);
              }}
              className="h-10 bg-transparent font-bold outline-none border-b-2 border-primary/20 focus:border-primary transition-all text-sm"
            >
              <option value="">Select Grade</option>
              {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <select 
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              disabled={!selectedGradeId}
              className="h-10 bg-transparent font-bold outline-none border-b-2 border-primary/20 focus:border-primary transition-all text-sm disabled:opacity-30"
            >
              <option value="">Section</option>
              {selectedGrade?.sections.map((s:any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          
          <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Sync Active
          </div>
      </section>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="font-bold text-muted-foreground animate-pulse">Building Timetable View...</p>
        </div>
      ) : selectedSectionId ? (
        <div className="space-y-6">
          {periods.length === 0 ? (
             <div className="glass p-12 rounded-[2rem] border border-dashed border-border border-destructive/20 text-center space-y-4">
                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                <h3 className="text-xl font-bold">No Periods Configured</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">Please go to Grade Management and define the daily periods (times) for {selectedGrade?.name} before creating a timetable.</p>
             </div>
          ) : (
            <div className="glass rounded-[2.5rem] border border-border/50 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border/50">
                      <th className="p-6 border-r border-border/10 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 w-32">Period / Day</th>
                      {DAYS.map(day => (
                        <th key={day} className="p-6 text-[10px] font-black uppercase tracking-widest text-primary text-center">
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {periods.map(period => (
                      <tr key={period.id} className={cn("group", period.isBreak ? "bg-amber-500/[0.02]" : "")}>
                        <td className="p-6 border-r border-border/10">
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-sm tracking-tight">{period.name}</span>
                            <span className="text-[10px] text-muted-foreground/70 tracking-tighter flex items-center gap-1 font-mono">
                              <Clock className="h-2.5 w-2.5" /> {period.startTime.slice(0,5)} - {period.endTime.slice(0,5)}
                            </span>
                            {period.isBreak && <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-[8px] font-black uppercase tracking-widest self-start">Break</span>}
                          </div>
                        </td>
                        {DAYS.map(day => {
                          const entry = timetable.find(e => e.dayOfWeek === day && e.periodId === period.id);
                          return (
                            <td key={day} className="p-2 h-32 relative group/cell">
                              {period.isBreak ? (
                                <div className="h-full w-full rounded-2xl bg-amber-50/50 flex items-center justify-center opacity-40">
                                   <div className="h-[1px] w-full bg-amber-200/50" />
                                </div>
                              ) : entry ? (
                                <div className="h-full w-full p-4 rounded-2xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all flex flex-col justify-between group/entry">
                                  <div>
                                    <div className="flex items-start justify-between">
                                       <p className="font-bold text-sm leading-tight text-primary truncate pr-4">{entry.subject.name}</p>
                                       <div className="flex opacity-0 group-hover/entry:opacity-100 transition-opacity">
                                          <button onClick={() => handleEditSlot(entry)} className="p-1 hover:bg-muted rounded text-muted-foreground"><Edit2 className="h-3 w-3" /></button>
                                          <button onClick={() => handleDelete(entry.id)} className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive"><Trash2 className="h-3 w-3" /></button>
                                       </div>
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-50">{entry.subject.code}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium pt-2 border-t border-primary/10 truncate">
                                    <User className="h-3 w-3" /> {entry.teacher.user.name}
                                  </div>
                                </div>
                              ) : (
                                <button 
                                  onClick={() => handleAddSlot(day, period.id)}
                                  className="h-full w-full rounded-2xl border-2 border-dashed border-border/10 group-hover/cell:border-primary/20 flex items-center justify-center text-muted-foreground/0 group-hover/cell:text-primary/40 transition-all hover:bg-muted"
                                >
                                  <Plus className="h-6 w-6" />
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-20 glass rounded-[3rem] text-center space-y-6">
           <div className="h-20 w-20 rounded-[2rem] bg-muted/50 flex items-center justify-center text-muted-foreground/30">
              <Calendar className="h-10 w-10" />
           </div>
           <p className="text-muted-foreground max-w-xs mx-auto font-bold tracking-tight">Select a Grade and Section to manage their academic schedule.</p>
        </div>
      )}

      {/* Assignment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
           <div className="relative w-full max-w-lg glass rounded-[2.5rem] border border-border/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="bg-primary/5 border-b border-border/50 px-8 py-6 flex items-center justify-between">
                 <h2 className="text-xl font-bold font-heading">{editingSlot ? 'Edit Class Slot' : 'Assign Class Slot'}</h2>
                 <p className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">{formData.dayOfWeek}</p>
              </div>
              
              <form onSubmit={handleSave} className="p-8 space-y-6">
                 <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Assigned Subject</label>
                      <div className="relative">
                        <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <select 
                          required
                          disabled={subjects.length === 0}
                          value={formData.subjectId}
                          onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                          className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-10 text-sm outline-none appearance-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                        >
                          <option value="">{subjects.length === 0 ? 'No Subjects Assigned to Grade' : 'Select Subject'}</option>
                          {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                        </select>
                        <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 rotate-90 pointer-events-none" />
                      </div>
                      {subjects.length === 0 && (
                        <p className="text-[10px] text-destructive font-bold mt-1 ml-1 animate-pulse">
                          ⚠️ Assign subjects to this grade in Grade Settings first!
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Assigned Teacher</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <select 
                          required
                          value={formData.teacherId}
                          onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                          className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm outline-none appearance-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="">Select Teacher</option>
                          {teachers.map(t => <option key={t.id} value={t.id}>{t.user.name}</option>)}
                        </select>
                      </div>
                    </div>
                 </div>

                 <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 h-12 rounded-2xl font-bold hover:bg-muted">Cancel</button>
                    <button 
                      disabled={saving}
                      className="px-10 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
                    >
                      {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Entry'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
