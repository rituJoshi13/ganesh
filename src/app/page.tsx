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
    <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="bg-white p-12 rounded-xl shadow border border-gray-200 text-center space-y-6">
        <h1 className="text-4xl font-bold text-gray-900">Welcome, {session.user?.name || session.user?.email}</h1>
        <p className="text-xl text-gray-600">Your current role: <span className="font-bold text-blue-600">{session.user?.role}</span></p>

        <LogoutButton />
      </div>
    </div>
  );
}
