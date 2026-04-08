import { redirect } from 'next/navigation';
import { hasUsersInDb } from '@/actions/authActions';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const hasUsers = await hasUsersInDb();
  if (!hasUsers) {
    redirect('/register');
  }

  return (
    <div className="flex h-screen items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 -right-4 w-72 h-72 bg-primary/20 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 -left-4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl opacity-50" />
      
      <div className="w-full max-w-md glass p-8 rounded-2xl shadow-2xl relative z-10 transition-all duration-500 hover:shadow-primary/5">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
            Ganesh
          </h1>
          <h2 className="text-xl font-semibold text-foreground mt-2">Sign In</h2>
          <p className="text-sm text-muted-foreground mt-2">Sign in to access the system portal.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
