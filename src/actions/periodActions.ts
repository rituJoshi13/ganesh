'use server';

import { db } from '@/db';
import { periods } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getPeriods(gradeId: number) {
  try {
    const list = await db.query.periods.findMany({
      where: eq(periods.gradeId, gradeId),
      orderBy: [asc(periods.startTime)],
    });
    return JSON.parse(JSON.stringify(list));
  } catch (error) {
    console.error('Error fetching periods:', error);
    return [];
  }
}

export async function upsertPeriods(gradeId: number, data: {
  id?: number;
  name: string;
  startTime: string;
  endTime: string;
  isBreak: boolean;
}[]) {
  try {
    // This action handles a full sync for the grade's periods
    // For simplicity, we'll perform a delete-and-reinsert or a manual update
    // Let's do a more robust approach:
    
    for (const item of data) {
      if (item.id) {
        await db.update(periods).set({
          name: item.name,
          startTime: item.startTime,
          endTime: item.endTime,
          isBreak: item.isBreak,
        }).where(eq(periods.id, item.id));
      } else {
        await db.insert(periods).values({
          gradeId,
          name: item.name,
          startTime: item.startTime,
          endTime: item.endTime,
          isBreak: item.isBreak,
        });
      }
    }

    revalidatePath('/dashboard/grades');
    return { success: true };
  } catch (error) {
    console.error('Period Sync Error:', error);
    return { error: 'Failed to save period structure.' };
  }
}

export async function deletePeriod(id: number) {
  try {
    await db.delete(periods).where(eq(periods.id, id));
    revalidatePath('/dashboard/grades');
    return { success: true };
  } catch (error) {
    console.error('Delete Period Error:', error);
    return { error: 'Failed to delete period. It might be in use by a timetable.' };
  }
}
