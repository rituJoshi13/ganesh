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
    <div className="flex h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sign In</h1>
          <p className="text-sm text-gray-500 mt-2">Sign in to access the system.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
