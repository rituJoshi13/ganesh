'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push('/');
      router.refresh();
    }
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      {error && (
        <div className="text-sm font-medium text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in fade-in slide-in-from-top-1">
          {error === 'CredentialsSignin' ? 'Invalid email or password' : error}
        </div>
      )}
      
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Email Address</label>
        <input 
          name="email" 
          type="email" 
          required 
          placeholder="admin@ganesh.com"
          className="w-full rounded-xl border border-input bg-background/50 px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80 ml-1">Password</label>
        <input 
          name="password" 
          type="password" 
          required 
          placeholder="••••••••"
          className="w-full rounded-xl border border-input bg-background/50 px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all" 
        />
      </div>
      
      <button 
        disabled={loading} 
        type="submit" 
        className="w-full rounded-xl bg-primary py-3 px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all disabled:opacity-50 disabled:pointer-events-none mt-2"
      >
        {loading ? 'Verifying...' : 'Sign In'}
      </button>
    </form>
  );
}
