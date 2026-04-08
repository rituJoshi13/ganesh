'use client';

import React, { useState } from 'react';
import { createAcademicYear, updateAcademicYear } from '@/actions/academicYearActions';

interface AcademicYearFormProps {
  initialData?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AcademicYearForm({ initialData, onSuccess, onCancel }: AcademicYearFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const result = initialData 
      ? await updateAcademicYear(initialData.id, formData)
      : await createAcademicYear(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      if (onSuccess) onSuccess();
      setLoading(false);
      // If it's a create, clear the form might happen via ref or re-render
    }
  }

  return (
    <form action={handleSubmit} className="glass p-6 rounded-2xl border border-border/50 space-y-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1 space-y-1.5 min-w-[200px]">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Year Name</label>
          <input 
            name="name" 
            defaultValue={initialData?.name}
            required 
            placeholder="e.g. 2024-2025"
            className="w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
          />
        </div>
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Start Date</label>
          <input 
            name="startDate" 
            type="date"
            defaultValue={initialData?.startDate}
            required 
            className="w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
          />
        </div>
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">End Date</label>
          <input 
            name="endDate" 
            type="date"
            defaultValue={initialData?.endDate}
            required 
            className="w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" 
          />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            type="submit" 
            disabled={loading}
            className="flex-1 sm:flex-none px-6 py-2 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Saving...' : initialData ? 'Update' : 'Add Year'}
          </button>
          
          {onCancel && (
            <button 
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-muted text-foreground rounded-xl font-semibold hover:bg-muted/80 transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
      {error && <p className="text-xs font-bold text-destructive animate-pulse">{error}</p>}
    </form>
  );
}
