'use client';

import React, { useState } from 'react';
import { upsertStaffMember } from '@/actions/staffActions';
import { 
  UserPlus, 
  X, 
  Loader2, 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StaffFormProps {
  initialData?: any;
  onSuccess: () => void;
  onClose: () => void;
}

export function StaffForm({ initialData, onSuccess, onClose }: StaffFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    role: (initialData?.role as 'admin' | 'staff') || 'staff',
    designation: initialData?.staffProfile?.designation || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await upsertStaffMember({
      id: initialData?.id,
      ...formData,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-xl animate-in zoom-in-95 fade-in duration-300">
        <div className="glass rounded-[2rem] border border-border/50 overflow-hidden shadow-2xl">
          <div className="bg-primary/5 border-b border-border/50 px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{initialData ? 'Edit Staff Member' : 'Add New Staff'}</h2>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-black">Member Registration</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-all">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-shake">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <input 
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@school.com"
                      className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <input 
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Work Designation</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input 
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g. Senior Accountant, Librarian"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">System Role Access</label>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'staff', label: 'Staff', icon: User, desc: 'Regular administrative access' },
                    { id: 'admin', label: 'Admin', icon: ShieldCheck, desc: 'Full system management' }
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: r.id as any })}
                      className={cn(
                        "p-4 rounded-2xl border text-left transition-all relative group",
                        formData.role === r.id 
                          ? "bg-primary/10 border-primary ring-1 ring-primary/20" 
                          : "bg-muted/30 border-border hover:bg-muted/50"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <r.icon className={cn("h-5 w-5", formData.role === r.id ? "text-primary" : "text-muted-foreground")} />
                        {formData.role === r.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                      </div>
                      <p className="font-bold text-sm block">{r.label}</p>
                      <p className="text-[10px] text-muted-foreground leading-tight mt-1">{r.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3">
              <button 
                type="button" 
                onClick={onClose}
                className="px-6 h-12 rounded-2xl font-bold hover:bg-muted transition-all"
              >
                Cancel
              </button>
              <button 
                disabled={loading}
                className="px-10 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (initialData ? 'Save Changes' : 'Create Account')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
