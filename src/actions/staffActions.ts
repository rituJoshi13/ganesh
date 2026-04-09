'use server';

import { db } from '@/db';
import { users, staffProfiles } from '@/db/schema';
import { eq, and, isNull, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function getStaffMembers() {
  try {
    const staff = await db.query.users.findMany({
      where: and(
        inArray(users.role, ['admin', 'staff']),
        isNull(users.deletedAt)
      ),
      with: {
        staffProfile: true,
      },
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    });

    return JSON.parse(JSON.stringify(staff));
  } catch (error) {
    console.error('Error fetching staff:', error);
    return [];
  }
}

export async function upsertStaffMember(data: {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'staff';
  designation: string;
}) {
  try {
    if (data.id) {
      // Update
      await db.update(users).set({
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        updatedAt: new Date(),
      }).where(eq(users.id, data.id));

      await db.update(staffProfiles).set({
        designation: data.designation,
      }).where(eq(staffProfiles.userId, data.id));

    } else {
      // Create
      const passwordHash = await bcrypt.hash('staff123', 10);
      
      const [newUser] = await db.insert(users).values({
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        passwordHash,
      }).returning();

      await db.insert(staffProfiles).values({
        userId: newUser.id,
        designation: data.designation,
      });
    }

    revalidatePath('/dashboard/staff');
    return { success: true };
  } catch (error: any) {
    console.error('Staff Ops Error:', error);
    if (error.code === '23505') {
      return { error: 'Email already exists.' };
    }
    return { error: 'Operation failed.' };
  }
}

export async function deleteStaffMember(id: number) {
  try {
    await db.update(users).set({
      deletedAt: new Date(),
    }).where(eq(users.id, id));

    revalidatePath('/dashboard/staff');
    return { success: true };
  } catch (error) {
    console.error('Delete Staff Error:', error);
    return { error: 'Failed to delete staff member.' };
  }
}
