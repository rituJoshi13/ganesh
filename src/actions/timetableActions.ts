'use server';

import { db } from '@/db';
import { timetables, periods, subjects, teacherProfiles, users, academicYears } from '@/db/schema';
import { eq, and, asc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getTimetableForSection(sectionId: number) {
  try {
    const activeYear = await db.query.academicYears.findFirst({
      where: eq(academicYears.isActive, true)
    });

    if (!activeYear) return { error: "No active academic year found." };

    const list = await db.query.timetables.findMany({
      where: and(
        eq(timetables.sectionId, sectionId),
        eq(timetables.academicYearId, activeYear.id)
      ),
      with: {
        subject: true,
        teacher: {
          with: {
            user: true
          }
        },
        period: true
      }
    });

    return JSON.parse(JSON.stringify(list));
  } catch (error) {
    console.error('Error fetching timetable:', error);
    return [];
  }
}

export async function upsertTimetableEntry(data: {
  id?: number;
  sectionId: number;
  subjectId: number;
  teacherId: number;
  periodId: number;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';
}) {
  try {
    const activeYear = await db.query.academicYears.findFirst({
      where: eq(academicYears.isActive, true)
    });

    if (!activeYear) return { error: "No active academic year found." };

    // Find the period to copy times if needed (optional denormalization)
    const periodData = await db.query.periods.findFirst({
      where: eq(periods.id, data.periodId)
    });

    if (!periodData) return { error: "Invalid Period selected." };

    if (data.id) {
      await db.update(timetables).set({
        subjectId: data.subjectId,
        teacherId: data.teacherId,
        periodId: data.periodId,
        dayOfWeek: data.dayOfWeek,
        startTime: periodData.startTime,
        endTime: periodData.endTime,
      }).where(eq(timetables.id, data.id));
    } else {
      // Check for overlap in the same section/day/period
      const existing = await db.query.timetables.findFirst({
        where: and(
          eq(timetables.sectionId, data.sectionId),
          eq(timetables.dayOfWeek, data.dayOfWeek),
          eq(timetables.periodId, data.periodId),
          eq(timetables.academicYearId, activeYear.id)
        )
      });

      if (existing) {
        return { error: "This slot is already occupied in this section's timetable." };
      }

      await db.insert(timetables).values({
        sectionId: data.sectionId,
        subjectId: data.subjectId,
        teacherId: data.teacherId,
        academicYearId: activeYear.id,
        periodId: data.periodId,
        dayOfWeek: data.dayOfWeek,
        startTime: periodData.startTime,
        endTime: periodData.endTime,
      });
    }

    revalidatePath('/dashboard/timetable');
    return { success: true };
  } catch (error) {
    console.error('Timetable Ops Error:', error);
    return { error: 'Failed to save timetable entry.' };
  }
}

export async function deleteTimetableEntry(id: number) {
  try {
    await db.delete(timetables).where(eq(timetables.id, id));
    revalidatePath('/dashboard/timetable');
    return { success: true };
  } catch (error) {
    console.error('Delete Timetable Entry Error:', error);
    return { error: 'Failed to delete entry.' };
  }
}
