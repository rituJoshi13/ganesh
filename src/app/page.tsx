import { hasUsersInDb } from '@/actions/authActions';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import LogoutButton from './LogoutButton';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    const hasUsers = await hasUsersInDb();
    if (!hasUsers) {
      redirect('/register');
    } else {
      redirect('/login');
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      
      <div className="glass p-12 rounded-3xl shadow-2xl text-center space-y-8 relative z-10 max-w-2xl w-full transition-all duration-500 hover:shadow-primary/5">
        <div className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary animate-pulse">
            Dashboard
          </h2>
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl">
            Welcome back, <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">{session.user?.name?.split(' ')[0] || 'User'}</span>
          </h1>
        </div>
        
        <div className="p-4 rounded-2xl bg-muted/50 border border-border inline-block">
          <p className="text-muted-foreground flex items-center gap-2">
            Access Level: 
            <span className="font-mono font-bold text-foreground px-2 py-0.5 rounded bg-background border border-border">
              {session.user?.role?.toUpperCase()}
            </span>
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <LogoutButton />
          <button className="px-8 py-3 rounded-xl bg-background border border-border hover:bg-accent text-foreground font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]">
            View Portal
          </button>
        </div>
      </div>
    </div>
  );
}
