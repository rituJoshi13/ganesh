'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerAdmin } from '@/actions/authActions';

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const result = await registerAdmin(formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      // Upon successful registration, redirect to login
      router.push('/login');
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-sm font-medium text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in fade-in slide-in-from-top-1">
          {error}
        </div>
      )}
      
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Full Name</label>
        <input 
          name="name" 
          type="text" 
          required 
          placeholder="John Doe"
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Email Address</label>
        <input 
          name="email" 
          type="email" 
          required 
          placeholder="admin@ganesh.com"
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Password</label>
        <input 
          name="password" 
          type="password" 
          required 
          minLength={6} 
          placeholder="••••••••"
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Phone (Optional)</label>
        <input 
          name="phone" 
          type="text" 
          placeholder="+1 (555) 000-0000"
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      
      <button 
        disabled={loading} 
        type="submit" 
        className="w-full rounded-xl bg-primary py-3 px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all disabled:opacity-50 disabled:pointer-events-none mt-2"
      >
        {loading ? 'Setting up...' : 'Complete Register'}
      </button>
    </form>
  );
}
