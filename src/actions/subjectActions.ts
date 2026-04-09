'use server';

import { db } from '@/db';
import { subjects } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getSubjects() {
  try {
    const list = await db.query.subjects.findMany({
      orderBy: [desc(subjects.id)],
    });
    return JSON.parse(JSON.stringify(list));
  } catch (error) {
    console.error('Error fetching subjects:', error);
    return [];
  }
}

export async function upsertSubject(data: { id?: number; name: string; code: string }) {
  try {
    if (data.id) {
      await db.update(subjects).set({
        name: data.name,
        code: data.code,
      }).where(eq(subjects.id, data.id));
    } else {
      await db.insert(subjects).values({
        name: data.name,
        code: data.code,
      });
    }

    revalidatePath('/dashboard/subjects');
    return { success: true };
  } catch (error: any) {
    console.error('Subject Ops Error:', error);
    if (error.code === '23505') return { error: 'Subject code already exists.' };
    return { error: 'Failed to save subject.' };
  }
}

export async function deleteSubject(id: number) {
  try {
    await db.delete(subjects).where(eq(subjects.id, id));
    revalidatePath('/dashboard/subjects');
    return { success: true };
  } catch (error) {
    console.error('Delete Subject Error:', error);
    return { error: 'Failed to delete subject. It might be in use.' };
  }
}
