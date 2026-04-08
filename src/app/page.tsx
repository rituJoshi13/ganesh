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

  // If session exists, go straight to dashboard
  redirect('/dashboard');

  return null; // unreachable due to redirect
}
