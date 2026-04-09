'use server';

import { db } from '@/db';
import { attendance, enrollments, studentProfiles, users, academicYears } from '@/db/schema';
import { eq, and, sql, desc, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getAttendanceRegistry(sectionId: number, date: string) {
  try {
    // 1. Get Active Academic Year
    const activeYear = await db.query.academicYears.findFirst({
      where: eq(academicYears.isActive, true)
    });

    if (!activeYear) return { error: "No active academic year found." };

    // 2. Get All Active Students in Section
    const students = await db.query.enrollments.findMany({
      where: and(
        eq(enrollments.sectionId, sectionId),
        eq(enrollments.academicYearId, activeYear.id),
        eq(enrollments.status, 'active')
      ),
      with: {
        studentProfile: {
          with: {
            user: true
          }
        }
      }
    });

    // 3. Get existing attendance marks for this section and date
    const existingMarks = await db.query.attendance.findMany({
      where: and(
        eq(attendance.sectionId, sectionId),
        eq(attendance.date, date),
        eq(attendance.academicYearId, activeYear.id)
      )
    });

    // 4. Merge & Filter out soft-deleted students
    const registry = students
      .filter(s => s.studentProfile?.user && !s.studentProfile.user.deletedAt)
      .map(s => {
        const mark = existingMarks.find(m => m.studentId === s.studentProfileId);
        return {
          studentProfileId: s.studentProfileId,
          studentName: s.studentProfile.user.name,
          rollNumber: s.rollNumber,
          status: mark?.status || null,
          remarks: mark?.remarks || '',
          attendanceId: mark?.id || null
        };
      });

    return { 
      data: registry, 
      academicYearId: activeYear.id 
    };
  } catch (error) {
    console.error('Error fetching registry:', error);
    return { error: "Failed to fetch attendance registry." };
  }
}

export async function submitAttendance(data: {
  sectionId: number,
  academicYearId: number,
  date: string,
  markedBy: number,
  marks: { studentId: number, status: 'present' | 'absent' | 'late' | 'half_day', remarks?: string }[]
}) {
  try {
    const values = data.marks.map(m => ({
      studentId: m.studentId,
      sectionId: data.sectionId,
      academicYearId: data.academicYearId,
      date: data.date,
      status: m.status,
      markedBy: data.markedBy,
      remarks: m.remarks
    }));

    // Batch Upsert
    await db.insert(attendance).values(values).onConflictDoUpdate({
      target: [attendance.studentId, attendance.date, attendance.academicYearId],
      set: {
        status: sql`excluded.status`,
        markedBy: sql`excluded.marked_by`,
        remarks: sql`excluded.remarks`,
      }
    });

    revalidatePath('/dashboard/attendance');
    return { success: true };
  } catch (error) {
    console.error('Submit Attendance Error:', error);
    return { error: "Failed to save attendance records." };
  }
}
