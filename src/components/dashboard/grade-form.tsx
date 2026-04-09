'use client';

import React, { useState, useEffect } from 'react';
import { createGradeWithSections, updateGradeWithSections } from '@/actions/academicActions';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { cn } from '@/lib/utils';


interface SectionInput {
  id?: number;
  name: string;
  capacity: number;
  classTeacherId: number | null;
}

interface GradeFormProps {
  initialData?: {
    id: number;
    name: string;
    description: string | null;
    sections: { id: number; name: string; capacity: number | null; classTeacherId: number | null }[];
  } | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

import { getClassTeachers } from '@/actions/teacherActions';

interface Teacher {
  id: number;
  user: { name: string };
  classSection?: { id: number } | null;
}

export function GradeForm({ initialData, onSuccess, onCancel }: GradeFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableTeachers, setAvailableTeachers] = useState<Teacher[]>([]);
  
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [sections, setSections] = useState<SectionInput[]>(
    initialData?.sections.map(s => ({ 
      id: s.id, 
      name: s.name, 
      capacity: s.capacity ?? 4,
      classTeacherId: s.classTeacherId || null
    })) || [{ name: 'A', capacity: 4, classTeacherId: null }]
  );

  useEffect(() => {
    async function fetchTeachers() {
      const teachers = await getClassTeachers();
      setAvailableTeachers(teachers as any);
    }
    fetchTeachers();
  }, []);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setSections(initialData.sections.map(s => ({ 
        id: s.id, 
        name: s.name, 
        capacity: s.capacity ?? 4,
        classTeacherId: s.classTeacherId || null
      })));
    }
  }, [initialData]);

  const addSection = () => {
    if (sections.length < 4) {
      const nextIndex = sections.length;
      const suggestedName = ['A', 'B', 'C', 'D'][nextIndex] || `Section ${nextIndex + 1}`;
      setSections([...sections, { name: suggestedName, capacity: 4, classTeacherId: null }]);
    }
  };

  const removeSection = (index: number) => {
    if (sections.length > 1) {
      const newSections = [...sections];
      newSections.splice(index, 1);
      setSections(newSections);
    }
  };

  const updateSection = (index: number, field: keyof SectionInput, value: any) => {
    const newSections = [...sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setSections(newSections);
  };

  // Filter teachers for a specific section
  const getFilteredTeachers = (sectionIndex: number) => {
    const currentTeacherId = sections[sectionIndex].classTeacherId;
    return availableTeachers.filter(t => {
      // 1. Is the teacher already assigned in the DB to another section?
      const isAssignedElsewhereDB = t.classSection && t.classSection.id !== sections[sectionIndex].id;
      
      // 2. Is the teacher already picked in another section field in this form?
      const isPickedInOtherFormField = sections.some((s, i) => i !== sectionIndex && s.classTeacherId === t.id);

      return !isAssignedElsewhereDB && !isPickedInOtherFormField;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const data = { name, description, sections };

    const result = initialData 
      ? await updateGradeWithSections(initialData.id, data)
      : await createGradeWithSections(data);

    if (result && 'error' in result) {
      setError(result.error as string);
      setLoading(false);
    } else {
      setLoading(false);
      if (onSuccess) onSuccess();
      if (!initialData) {
        setName('');
        setDescription('');
        setSections([{ name: 'A', capacity: 4, classTeacherId: null }]);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl border border-border/50 space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          {initialData ? 'Update Grade' : 'Create New Grade'}
          <span className="text-primary h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        </h2>
        {onCancel && (
          <button type="button" onClick={onCancel} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Grade Name</label>
          <input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required 
            placeholder="e.g. Grade 10"
            className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Description (Optional)</label>
          <input 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Senior Secondary"
            className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Sections (Min 1, Max 4)</label>
          <button 
            type="button" 
            onClick={addSection} 
            disabled={sections.length >= 4}
            className="text-primary text-xs font-bold hover:underline disabled:opacity-30 disabled:no-underline flex items-center gap-1"
          >
            <Plus className="h-3 w-3" /> Add Section
          </button>
        </div>

        <div className="grid gap-6">
          {sections.map((section, index) => {
            const teachersPool = getFilteredTeachers(index);
            return (
              <div key={index} className="relative group p-6 rounded-2xl border border-border/50 bg-muted/20 hover:bg-muted/40 transition-all">
                <div className="grid gap-6 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-2 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">Name</span>
                    <input 
                      value={section.name}
                      onChange={(e) => updateSection(index, 'name', e.target.value)}
                      required
                      placeholder="A"
                      className="w-full h-10 rounded-xl border border-border bg-background/50 px-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">Capacity</span>
                    <input 
                      type="number"
                      value={section.capacity}
                      onChange={(e) => updateSection(index, 'capacity', parseInt(e.target.value) || 0)}
                      required
                      className="w-full h-10 rounded-xl border border-border bg-background/50 px-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">Class Teacher</span>
                    <select
                      value={section.classTeacherId || ''}
                      onChange={(e) => updateSection(index, 'classTeacherId', e.target.value ? parseInt(e.target.value) : null)}
                      className="w-full h-10 rounded-xl border border-border bg-background/50 px-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none appearance-none"
                    >
                      <option value="">Unassigned</option>
                      {teachersPool.map(t => (
                        <option key={t.id} value={t.id}>{t.user.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-1 pb-1">
                    {sections.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeSection(index)}
                        className="p-2.5 text-destructive/50 hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-shake">
          {error}
        </div>
      )}

      <div className="flex gap-4 pt-2">
        <button 
          type="submit" 
          disabled={loading}
          className="flex-1 h-12 bg-primary text-primary-foreground rounded-2xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save className="h-5 w-5" />
              {initialData ? 'Update Grade' : 'Create Grade'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
