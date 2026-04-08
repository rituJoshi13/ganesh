'use client';

import React, { useState, useTransition } from 'react';
import { deleteAcademicYear, setActiveYear } from '@/actions/academicYearActions';
import { Edit2, Trash2, CheckCircle, Circle, Loader2 } from 'lucide-react';
import { AcademicYearForm } from './academic-year-form';

export function AcademicYearTable({ years }: { years: any[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSetActive = async (id: number) => {
    startTransition(async () => {
      const result = await setActiveYear(id);
      if (result.error) {
        alert(result.error);
      }
    });
  };

  if (years.length === 0) {
    return (
      <div className="text-center py-20 glass rounded-3xl border border-border/50">
        <p className="text-muted-foreground">No academic years found. Add your first one above!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto glass rounded-3xl border border-border/50 shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border/50 bg-muted/20">
            <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Status</th>
            <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Year Name</th>
            <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">Range</th>
            <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-muted-foreground text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/30">
          {years.map((year) => (
            <React.Fragment key={year.id}>
              {editingId === year.id ? (
                <tr>
                  <td colSpan={4} className="p-4 bg-muted/10">
                    <AcademicYearForm 
                      initialData={year} 
                      onSuccess={() => setEditingId(null)}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr className="group hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleSetActive(year.id)}
                      disabled={isPending || year.isActive}
                      className="focus:outline-none disabled:opacity-50 transition-opacity"
                    >
                      {year.isActive ? (
                        <div className="flex items-center gap-2 text-primary font-bold text-xs ring-1 ring-primary/30 px-2 py-1 rounded-full bg-primary/10">
                          <CheckCircle className="h-4 w-4 fill-primary text-background" />
                          ACTIVE
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground font-bold text-xs px-2 py-1 rounded-full hover:bg-muted transition-all">
                          {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                          SET ACTIVE
                        </div>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 font-semibold text-foreground">{year.name}</td>
                  <td className="px-6 py-4 text-muted-foreground text-sm font-mono" suppressHydrationWarning>
                    {new Date(year.startDate).toLocaleDateString()} — {new Date(year.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setEditingId(year.id)}
                        className="p-2 rounded-lg hover:bg-background border border-transparent hover:border-border text-foreground transition-all"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => deleteAcademicYear(year.id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 border border-transparent hover:border-destructive/30 text-destructive transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
