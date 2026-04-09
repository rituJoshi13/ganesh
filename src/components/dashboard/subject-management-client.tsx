'use client';

import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, BookOpen, Loader2, X } from 'lucide-react';
import { upsertSubject, deleteSubject } from '@/actions/subjectActions';
import { cn } from '@/lib/utils';

interface Subject {
  id: number;
  name: string;
  code: string;
}

interface SubjectManagementClientProps {
  initialSubjects: Subject[];
}

export function SubjectManagementClient({ initialSubjects }: SubjectManagementClientProps) {
  const [subjects, setSubjects] = useState(initialSubjects);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
  });

  const handleEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setFormData({ name: subject.name, code: subject.code });
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setEditingSubject(null);
    setFormData({ name: '', code: '' });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await upsertSubject({
      id: editingSubject?.id,
      ...formData,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      window.location.reload(); // Quick refresh to update full list from server
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    const result = await deleteSubject(id);
    if (result.error) alert(result.error);
    else window.location.reload();
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search subjects or codes..."
            className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          />
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="h-12 px-8 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
        >
          <Plus className="h-5 w-5" /> Add Subject
        </button>
      </div>

      <div className="glass rounded-[2rem] border border-border/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/30 border-b border-border/50">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Subject Name</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Code</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredSubjects.map((subject) => (
                <tr key={subject.id} className="group hover:bg-primary/5 transition-colors duration-200">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        <BookOpen className="h-4.5 w-4.5" />
                      </div>
                      <span className="font-bold text-foreground text-sm tracking-tight">{subject.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 rounded-full bg-muted text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">{subject.code}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(subject)} 
                        className="p-2.5 hover:bg-primary/10 text-muted-foreground/40 hover:text-primary rounded-xl transition-all"
                        title="Edit Subject"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(subject.id, subject.name)} 
                        className="p-2.5 hover:bg-destructive/10 text-muted-foreground/40 hover:text-destructive rounded-xl transition-all"
                        title="Delete Subject"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSubjects.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-20 text-center">
                    <p className="text-sm font-bold text-muted-foreground/50 animate-pulse">No subjects found matching your search.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={handleClose} />
          <div className="relative w-full max-w-lg glass rounded-[2rem] border border-border/50 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-primary/5 border-b border-border/50 px-8 py-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{editingSubject ? 'Edit Subject' : 'Add New Subject'}</h2>
              <button onClick={handleClose}><X className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {error && <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">{error}</div>}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Subject Name</label>
                  <input 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Advanced Physics"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Subject Code</label>
                  <input 
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. PHYS-101"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none uppercase"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={handleClose} className="px-6 h-12 rounded-2xl font-bold hover:bg-muted">Cancel</button>
                <button 
                  disabled={loading}
                  className="px-10 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
