'use client';

import React, { useState, useEffect } from 'react';
import { createStudentWithEnrollment, updateStudentWithEnrollment } from '@/actions/studentActions';
import { getGradesWithSections } from '@/actions/academicActions';
import { getAcademicYears } from '@/actions/academicYearActions';
import { 
  UserPlus, 
  Users, 
  MapPin, 
  Calendar, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Loader2,
  Trash2,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdmissionWizardProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  editData?: any; // The student object from getStudents
}

export function AdmissionWizard({ onSuccess, onCancel, editData }: AdmissionWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Data Options
  const [grades, setGrades] = useState<any[]>([]);
  const [academicYears, setAcademicYears] = useState<any[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    // Student Info
    name: editData?.user?.name || '',
    email: editData?.user?.email || '',
    phone: editData?.user?.phone || '',
    dateOfBirth: editData?.dateOfBirth || '',
    gender: (editData?.gender as 'male' | 'female' | 'other') || 'male',
    address: editData?.address || '',
    bloodGroup: editData?.bloodGroup || '',
    
    // Parent Info
    parentName: editData?.parent?.name || '',
    parentEmail: editData?.parent?.email || '',
    parentPhone: editData?.parent?.phone || '',
    
    // Academic Assignment
    gradeId: editData?.enrollments?.[0]?.section?.gradeId?.toString() || '',
    sectionId: editData?.enrollments?.[0]?.sectionId?.toString() || '',
    academicYearId: editData?.enrollments?.[0]?.academicYearId?.toString() || '',
    rollNumber: editData?.enrollments?.[0]?.rollNumber || '',
  });

  useEffect(() => {
    async function fetchData() {
      const [g, y] = await Promise.all([
        getGradesWithSections(),
        getAcademicYears()
      ]);
      setGrades(g);
      setAcademicYears(y);
      
      // Auto-set current academic year if possible
      const activeYear = y.find((year: any) => year.isActive);
      if (activeYear) {
        setFormData(prev => ({ ...prev, academicYearId: activeYear.id.toString() }));
      }
    }
    fetchData();
  }, []);

  const totalSteps = 3;

  const nextStep = () => {
    setError(null);
    if (step === 1) {
      if (!formData.name || !formData.dateOfBirth) {
        setError("Name and Date of Birth are mandatory.");
        return;
      }
      
      const birthDate = new Date(formData.dateOfBirth);
      if (birthDate > new Date()) {
        setError("Date of birth cannot be in the future.");
        return;
      }
    }
    setStep(s => Math.min(s + 1, totalSteps));
  };
  
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const grabGradeNumber = (name: string) => {
    const match = name.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    // Age Constraint Check
    const studentAge = calculateAge(formData.dateOfBirth);
    const gradeNumber = grabGradeNumber(selectedGrade?.name || "");
    const minAge = gradeNumber + 5;

    if (studentAge < minAge) {
      setError(`Age conflict: A student in ${selectedGrade?.name} should be at least ${minAge} years old. Current age: ${studentAge}.`);
      setLoading(false);
      return;
    }

    const commonData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      address: formData.address,
      bloodGroup: formData.bloodGroup,
      sectionId: parseInt(formData.sectionId),
      academicYearId: parseInt(formData.academicYearId),
      rollNumber: formData.rollNumber,
      parent: {
        id: editData?.parentId,
        name: formData.parentName,
        email: formData.parentEmail,
        phone: formData.parentPhone,
      }
    };

    let result;
    if (editData) {
      result = await updateStudentWithEnrollment(editData.id, {
        ...commonData,
        userId: editData.userId,
        parent: editData.parentId ? { ...commonData.parent, id: editData.parentId } : undefined
      });
    } else {
      result = await createStudentWithEnrollment(commonData);
    }

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      if (onSuccess) onSuccess();
    }
  };

  const selectedGrade = grades.find(g => g.id.toString() === formData.gradeId);

  return (
    <div className="glass rounded-[2rem] border border-border/50 overflow-hidden animate-in fade-in zoom-in-95 duration-500">
      {/* Header & Stepper */}
      <div className="bg-primary/5 border-b border-border/50 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-primary" />
              Admission Wizard
            </h2>
            <p className="text-sm text-muted-foreground">Register a new student and assign them to a section.</p>
          </div>
          <div className="text-sm font-black text-primary bg-primary/10 px-4 py-1.5 rounded-full">
            Step {step} of {totalSteps}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <div className={cn(
                "h-2.5 flex-1 rounded-full transition-all duration-500",
                step >= s ? "bg-primary" : "bg-muted"
              )} />
              {s < 3 && <div className="h-[1px] w-4 bg-border" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="p-8">
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-shake">
            {error}
          </div>
        )}

        {/* Step 1: Student Details */}
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Student Full Name</label>
                <input 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alice Johnson"
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Email (Optional)</label>
                <input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alice@example.com"
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input 
                    type="date"
                    required
                    max={new Date().toISOString().split('T')[0]}
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 pl-11 pr-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Gender</label>
                <select 
                  value={formData.gender}
                  onChange={(e: any) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Residential Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
                <textarea 
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                  placeholder="123 Education Lane, Learning City..."
                  className="w-full rounded-2xl border border-border bg-background/50 pl-11 pr-5 py-4 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Parent Details */}
        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-start gap-3 mb-6">
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-primary/80 leading-relaxed font-medium">
                Register the primary guardian. A separate user account will be created for the parent to track their child's progress.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Parent Full Name</label>
                <input 
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder="e.g. Robert Johnson"
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Parent Email</label>
                  <input 
                    type="email"
                    value={formData.parentEmail}
                    onChange={(e) => setFormData({ ...formData, parentEmail: e.target.value })}
                    placeholder="robert@example.com"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Parent Phone</label>
                  <input 
                    value={formData.parentPhone}
                    onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Academic Assignment */}
        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Academic Year</label>
                <select 
                  value={formData.academicYearId}
                  onChange={(e) => setFormData({ ...formData, academicYearId: e.target.value })}
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                >
                  <option value="">Select Year</option>
                  {academicYears.map((y: any) => (
                    <option key={y.id} value={y.id}>{y.name} {y.isActive ? '(Active)' : ''}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Grade</label>
                <select 
                  value={formData.gradeId}
                  onChange={(e) => setFormData({ ...formData, gradeId: e.target.value, sectionId: '' })}
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                >
                  <option value="">Select Grade</option>
                  {grades.map((g: any) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Section</label>
                <select 
                  value={formData.sectionId}
                  onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                  disabled={!formData.gradeId}
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none disabled:opacity-50"
                >
                  <option value="">Select Section</option>
                  {selectedGrade?.sections.map((s: any) => (
                    <option key={s.id} value={s.id}>Section {s.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Roll Number (Optional)</label>
                <input 
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  placeholder="e.g. 101"
                  className="w-full h-12 rounded-2xl border border-border bg-background/50 px-5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div className="mt-8 p-6 rounded-3xl bg-primary/10 border border-primary/20">
              <h4 className="font-bold text-lg text-primary mb-2 flex items-center gap-2">
                <Check className="h-5 w-5" />
                Admission Summary
              </h4>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground font-medium">Student:</span>
                <span className="font-bold text-foreground">{formData.name || 'Not set'}</span>
                <span className="text-muted-foreground font-medium">Assignment:</span>
                <span className="font-bold text-foreground">
                  {selectedGrade?.name || '---'} {formData.sectionId ? `- Section ${selectedGrade?.sections.find((s:any) => s.id.toString() === formData.sectionId)?.name}` : ''}
                </span>
                <span className="text-muted-foreground font-medium">Enrollment No:</span>
                <span className="font-bold text-primary italic">Automatically Generated</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-4 mt-12 pt-8 border-t border-border/50">
          <button 
            type="button" 
            onClick={step === 1 ? onCancel : prevStep}
            className="px-8 h-12 rounded-2xl font-bold flex items-center gap-2 hover:bg-muted transition-all active:scale-[0.98]"
          >
            <ChevronLeft className="h-5 w-5" />
            {step === 1 ? 'Cancel' : 'Previous'}
          </button>

          {step < totalSteps ? (
            <button 
              type="button" 
              onClick={nextStep}
              className="px-8 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98]"
            >
              Next Step
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button 
              type="button" 
              onClick={handleSubmit}
              disabled={loading}
              className="px-12 h-12 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Finalize Admission'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
