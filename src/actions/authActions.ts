'use server';

import bcrypt from 'bcryptjs';
import { eq, count } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';

export async function hasUsersInDb(): Promise<boolean> {
  const result = await db.select({ count: count() }).from(users);
  return result[0].count > 0;
}

export async function registerAdmin(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const phone = formData.get('phone') as string;

  if (!name || !email || !password) {
    return { error: 'Missing required fields' };
  }

  // Double check no users exist - user constraint
  const hasUsers = await hasUsersInDb();
  if (hasUsers) {
    return { error: 'An admin already exists. To add other users, login as admin.' };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await db.insert(users).values({
      name,
      email,
      passwordHash,
      role: 'admin',
      phone: phone || null,
    });
    return { success: true };
  } catch (error: any) {
    console.error('Registration failed:', error);
    return { error: 'Failed to create user. Email may be taken.' };
  }
}
