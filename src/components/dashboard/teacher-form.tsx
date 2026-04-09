'use client';

import React, { useState, useEffect } from 'react';
import { createTeacher, updateTeacher } from '@/actions/teacherActions';
import { Save, X, User, Mail, Phone, BadgeCheck, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TeacherFormProps {
  initialData?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function TeacherForm({ initialData, onSuccess, onCancel }: TeacherFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: initialData?.user?.name || '',
    email: initialData?.user?.email || '',
    phone: initialData?.user?.phone || '',
    employeeId: initialData?.employeeId || '',
    isClassTeacher: initialData?.isClassTeacher || false,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.user.name,
        email: initialData.user.email,
        phone: initialData.user.phone || '',
        employeeId: initialData.employeeId,
        isClassTeacher: initialData.isClassTeacher,
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = initialData 
      ? await updateTeacher(initialData.id, { ...formData, userId: initialData.userId })
      : await createTeacher(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      setLoading(false);
      if (onSuccess) onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl border border-border/50 space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            {initialData ? 'Update Teacher' : 'Add New Teacher'}
          </h2>
          <p className="text-sm text-muted-foreground">Fill in the professional details for the faculty member.</p>
        </div>
        {onCancel && (
          <button type="button" onClick={onCancel} className="p-2 hover:bg-muted rounded-full transition-colors">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Full Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required 
              placeholder="e.g. Dr. John Doe"
              className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required 
              placeholder="john.doe@school.com"
              className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Employee ID</label>
          <input 
            value={formData.employeeId}
            onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
            required 
            placeholder="e.g. TCH-2024-001"
            className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Phone Number (Optional)</label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
              className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" 
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/20 select-none cursor-pointer group"
           onClick={() => setFormData({ ...formData, isClassTeacher: !formData.isClassTeacher })}>
        <div className={cn(
          "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
          formData.isClassTeacher ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-110" : "bg-muted text-muted-foreground"
        )}>
          <BadgeCheck className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-foreground">Class Teacher Privilege</p>
          <p className="text-xs text-muted-foreground">Allow this teacher to be assigned as a mentor for a grade section.</p>
        </div>
        <div className={cn(
          "h-6 w-11 rounded-full p-1 transition-colors relative",
          formData.isClassTeacher ? "bg-primary" : "bg-muted"
        )}>
          <div className={cn(
            "h-4 w-4 rounded-full bg-white transition-all shadow-sm",
            formData.isClassTeacher ? "translate-x-5" : "translate-x-0"
          )} />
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
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <Save className="h-5 w-5" />
              {initialData ? 'Update Profile' : 'Register Teacher'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
