'use server';

import { db } from '@/db';
import { gradeSubjects, subjects } from '@/db/schema';
import { eq, and, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getGradeSubjects(gradeId: number) {
  try {
    const list = await db.query.gradeSubjects.findMany({
      where: eq(gradeSubjects.gradeId, gradeId),
      with: {
        subject: true
      }
    });
    return JSON.parse(JSON.stringify(list.map(l => l.subject)));
  } catch (error) {
    console.error('Error fetching grade subjects:', error);
    return [];
  }
}

export async function assignSubjectsToGrade(gradeId: number, subjectIds: number[]) {
  try {
    // 1. Remove existing mappings for this grade
    await db.delete(gradeSubjects).where(eq(gradeSubjects.gradeId, gradeId));

    // 2. Add new mappings
    if (subjectIds.length > 0) {
      const values = subjectIds.map(sid => ({
        gradeId,
        subjectId: sid
      }));
      await db.insert(gradeSubjects).values(values);
    }

    revalidatePath('/dashboard/grades');
    return { success: true };
  } catch (error) {
    console.error('Grade-Subject Mapping Error:', error);
    return { error: 'Failed to update assigned subjects.' };
  }
}
