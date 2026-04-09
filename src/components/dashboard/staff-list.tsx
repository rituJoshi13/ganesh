'use client';

import React from 'react';
import { Mail, Phone, Edit2, Trash2, Loader2, UserCog, ShieldCheck, User } from 'lucide-react';
import { deleteStaffMember } from '@/actions/staffActions';
import { cn } from '@/lib/utils';

interface Staff {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'staff';
  staffProfile: {
    designation: string;
  } | null;
}

interface StaffListProps {
  staff: Staff[];
  onEdit: (staff: Staff) => void;
}

export function StaffList({ staff, onEdit }: StaffListProps) {
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from staff?`)) return;
    
    setDeletingId(id);
    const result = await deleteStaffMember(id);
    if (result.error) alert(result.error);
    setDeletingId(null);
  };

  if (staff.length === 0) {
    return (
      <div className="glass p-12 rounded-[2rem] border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
          <UserCog className="h-8 w-8 text-muted-foreground/30" />
        </div>
        <div>
          <h3 className="text-xl font-bold">No Staff Members</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">Add administrative or support staff members to manage the system.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-[2rem] border border-border/50 overflow-hidden animate-in fade-in duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/30 border-b border-border/50">
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Member</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Designation</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-center">Identity</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70">Contact</th>
              <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-muted-foreground/70 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {staff.map((member) => (
              <tr 
                key={member.id} 
                className="group hover:bg-primary/5 transition-colors duration-200"
              >
                <td className="px-6 py-6">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0",
                      member.role === 'admin' ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"
                    )}>
                      {member.name.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors">{member.name}</p>
                        {member.role === 'admin' && <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />}
                      </div>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="inline-flex px-3 py-1 rounded-full bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                    {member.staffProfile?.designation || 'Staff Member'}
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center">
                    <span className="text-[10px] text-muted-foreground font-bold tabular-nums">
                      ID: #{member.id.toString().padStart(4, '0')}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3 opacity-50 shrink-0" />
                      <span className="truncate max-w-[120px]">{member.email}</span>
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3 opacity-50 shrink-0" />
                        {member.phone}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-10 sm:opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <button 
                      onClick={() => onEdit(member)}
                      className="p-2 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-all"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(member.id, member.name)}
                      disabled={deletingId === member.id}
                      className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-all disabled:opacity-50"
                    >
                      {deletingId === member.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
