'use server';

import { db } from '@/db';
import { users, teacherProfiles } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function getTeachers() {
  const allTeachers = await db.query.teacherProfiles.findMany({
    with: {
      user: true,
      classSection: {
        with: {
          grade: true
        }
      },
    },
  });
  return JSON.parse(JSON.stringify(allTeachers));
}

export async function getClassTeachers() {
  const teachers = await db.query.teacherProfiles.findMany({
    where: eq(teacherProfiles.isClassTeacher, true),
    with: {
      user: true,
      classSection: {
        with: {
          grade: true
        }
      },
    },
  });
  return JSON.parse(JSON.stringify(teachers));
}

export async function createTeacher(data: {
  name: string;
  email: string;
  phone?: string;
  employeeId: string;
  isClassTeacher: boolean;
}) {
  if (!data.name || !data.email || !data.employeeId) {
    return { error: "Name, email, and Employee ID are required." };
  }

  let createdUserId: number | null = null;

  try {
    // 1. Create User
    const passwordHash = await bcrypt.hash('teacher123', 10);
    const [createdUser] = await db.insert(users).values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: 'teacher',
      passwordHash,
    }).returning();
    
    createdUserId = createdUser.id;

    // 2. Create Teacher Profile
    await db.insert(teacherProfiles).values({
      userId: createdUser.id,
      employeeId: data.employeeId,
      isClassTeacher: data.isClassTeacher,
    });

    revalidatePath('/dashboard/teachers');
    return { success: true };
  } catch (error: any) {
    console.error('Error creating teacher:', error);
    
    // Cleanup user if profile fails
    if (createdUserId) {
      await db.delete(users).where(eq(users.id, createdUserId)).catch(() => {});
    }

    if (error.code === '23505') {
      return { error: "Email or Employee ID already exists." };
    }
    return { error: error.message || "Failed to create teacher." };
  }
}

export async function updateTeacher(id: number, data: {
  name: string;
  email: string;
  phone?: string;
  employeeId: string;
  isClassTeacher: boolean;
  userId: number;
}) {
  try {
    // 1. Update User
    await db.update(users).set({
      name: data.name,
      email: data.email,
      phone: data.phone,
    }).where(eq(users.id, data.userId));

    // 2. Update Profile
    await db.update(teacherProfiles).set({
      employeeId: data.employeeId,
      isClassTeacher: data.isClassTeacher,
    }).where(eq(teacherProfiles.id, id));

    revalidatePath('/dashboard/teachers');
    revalidatePath('/dashboard/grades'); // Revalidate grades in case class teacher flag changed
    return { success: true };
  } catch (error: any) {
    console.error('Error updating teacher:', error);
    return { error: error.message || "Failed to update teacher." };
  }
}

export async function deleteTeacher(id: number, userId: number) {
  try {
    // 1. Delete Profile first
    await db.delete(teacherProfiles).where(eq(teacherProfiles.id, id));
    // 2. Delete User
    await db.delete(users).where(eq(users.id, userId));

    revalidatePath('/dashboard/teachers');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting teacher:', error);
    return { error: "Failed to delete teacher. They might be assigned to a section or timetable." };
  }
}
