'use client';

import React, { useState, useEffect } from 'react';
import { getPeriods, upsertPeriods, deletePeriod } from '@/actions/periodActions';
import { getSubjects } from '@/actions/subjectActions';
import { getGradeSubjects, assignSubjectsToGrade } from '@/actions/gradeSubjectActions';
import { 
  X, 
  Plus, 
  Trash2, 
  Clock, 
  BookOpen, 
  Loader2, 
  Settings2,
  CheckCircle2,
  Coffee
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GradeConfigModalProps {
  gradeId: number;
  gradeName: string;
  onClose: () => void;
}

export function GradeConfigModal({ gradeId, gradeName, onClose }: GradeConfigModalProps) {
  const [activeTab, setActiveTab] = useState<'periods' | 'subjects'>('periods');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data
  const [periods, setPeriods] = useState<any[]>([]);
  const [allSubjects, setAllSubjects] = useState<any[]>([]);
  const [assignedSubjectIds, setAssignedSubjectIds] = useState<number[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [p, s, g] = await Promise.all([
        getPeriods(gradeId),
        getSubjects(),
        getGradeSubjects(gradeId)
      ]);
      setPeriods(p);
      setAllSubjects(s);
      setAssignedSubjectIds(g.map((sub: any) => sub.id));
      setLoading(false);
    }
    loadData();
  }, [gradeId]);

  const handleAddPeriod = () => {
    setPeriods([...periods, { name: '', startTime: '08:00', endTime: '09:00', isBreak: false }]);
  };

  const handleRemovePeriod = async (index: number) => {
    const period = periods[index];
    if (period.id) {
      if(!confirm("This will permanently delete the period. Proceed?")) return;
      await deletePeriod(period.id);
    }
    const newPeriods = [...periods];
    newPeriods.splice(index, 1);
    setPeriods(newPeriods);
  };

  const handleUpdatePeriod = (index: number, updates: any) => {
    const newPeriods = [...periods];
    newPeriods[index] = { ...newPeriods[index], ...updates };
    setPeriods(newPeriods);
  };

  const toggleSubject = (id: number) => {
    setAssignedSubjectIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (activeTab === 'periods') {
        const result = await upsertPeriods(gradeId, periods);
        if (result.error) setError(result.error);
      } else {
        const result = await assignSubjectsToGrade(gradeId, assignedSubjectIds);
        if (result.error) setError(result.error);
      }
      
      if (!error) {
        // Show success shortly then maybe keep open?
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl glass rounded-[2.5rem] border border-border/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-primary/5 border-b border-border/50 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Settings2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-heading">{gradeName} Configuration</h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Periods & Subject Mapping</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>

        {/* Tabs */}
        <div className="flex px-8 border-b border-border/30 bg-muted/20">
          {[
            { id: 'periods', label: 'Periods & Schedule', icon: Clock },
            { id: 'subjects', label: 'Assigned Subjects', icon: BookOpen }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest transition-all relative border-b-2",
                activeTab === tab.id ? "text-primary border-primary" : "text-muted-foreground/60 border-transparent hover:text-muted-foreground"
              )}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-8 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-xs font-bold text-muted-foreground">Loading configurations...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium mb-6">
              {error}
            </div>
          ) : activeTab === 'periods' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-muted-foreground">Define the daily periods and time slots for this grade.</p>
                <button 
                  onClick={handleAddPeriod}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Period
                </button>
              </div>
              
              <div className="space-y-3">
                {periods.map((period, idx) => (
                  <div key={idx} className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-muted/30 border border-border/50 group">
                    <div className="flex-1 min-w-[150px]">
                      <input 
                        value={period.name}
                        onChange={(e) => handleUpdatePeriod(idx, { name: e.target.value })}
                        placeholder="e.g. Period 1 / Short Break"
                        className="w-full h-10 bg-transparent border-b border-border/50 text-sm font-bold focus:border-primary outline-none transition-all"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input type="time" value={period.startTime} onChange={(e) => handleUpdatePeriod(idx, { startTime: e.target.value })} className="bg-background px-2 py-1 rounded-lg text-xs font-bold border border-border outline-none" />
                      <span className="text-muted-foreground text-xs">to</span>
                      <input type="time" value={period.endTime} onChange={(e) => handleUpdatePeriod(idx, { endTime: e.target.value })} className="bg-background px-2 py-1 rounded-lg text-xs font-bold border border-border outline-none" />
                    </div>
                    <button 
                      onClick={() => handleUpdatePeriod(idx, { isBreak: !period.isBreak })}
                      className={cn(
                        "p-2 rounded-xl transition-all shrink-0",
                        period.isBreak ? "bg-amber-500/10 text-amber-600" : "bg-muted text-muted-foreground hover:bg-muted/80"
                      )}
                      title={period.isBreak ? "Marked as Break" : "Mark as Break"}
                    >
                      <Coffee className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleRemovePeriod(idx)} className="p-2 text-muted-foreground/30 hover:text-destructive transition-all">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {periods.length === 0 && (
                   <div className="text-center py-10 opacity-50 space-y-2">
                     <p className="text-sm font-bold">No periods defined yet.</p>
                     <p className="text-[10px] uppercase font-black">Click 'Add Period' to get started</p>
                   </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-xs text-muted-foreground uppercase font-black tracking-widest">Select subjects assigned to this grade:</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {allSubjects.map(subject => (
                  <button
                    key={subject.id}
                    onClick={() => toggleSubject(subject.id)}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl border transition-all text-left",
                      assignedSubjectIds.includes(subject.id)
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-muted/30 border-border/50 text-muted-foreground hover:border-muted-foreground/30"
                    )}
                  >
                    <div className="flex flex-col">
                       <span className="font-bold text-sm tracking-tight">{subject.name}</span>
                       <span className="text-[10px] font-black uppercase opacity-60 tracking-widest">{subject.code}</span>
                    </div>
                    {assignedSubjectIds.includes(subject.id) && <CheckCircle2 className="h-5 w-5" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-muted/30 border-t border-border/50 p-8 flex items-center justify-between">
           <div className="flex flex-col">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Currently Configured</p>
              <p className="text-sm font-bold">
                {activeTab === 'periods' ? `${periods.length} Periods Defined` : `${assignedSubjectIds.length} Subjects Assigned`}
              </p>
           </div>
           <button 
             onClick={handleSave}
             disabled={saving || loading}
             className="px-10 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg disabled:opacity-50 transition-all active:scale-[0.98]"
           >
             {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
             Save Configuration
           </button>
        </div>
      </div>
    </div>
  );
}
