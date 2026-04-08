import { redirect } from 'next/navigation';
import { hasUsersInDb } from '@/actions/authActions';
import RegisterForm from './RegisterForm';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const hasUsers = await hasUsersInDb();
  if (hasUsers) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Initial Admin Setup</h1>
          <p className="text-sm text-gray-500 mt-2">Create the first admin account to proceed.</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
