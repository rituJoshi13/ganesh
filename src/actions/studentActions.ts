'use server';

import { db } from '@/db';
import { users, studentProfiles, enrollments, academicYears } from '@/db/schema';
import { eq, desc, sql, and, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

/**
 * Generate a new Enrollment Number: ADM - [Year] - [Sequential ID]
 */
async function generateEnrollmentNumber() {
  const currentYear = new Date().getFullYear();
  const lastStudent = await db.query.studentProfiles.findFirst({
    orderBy: [desc(studentProfiles.id)],
  });
  
  const nextId = (lastStudent?.id || 0) + 1;
  return `ADM-${currentYear}-${nextId.toString().padStart(4, '0')}`;
}

export async function createStudentWithEnrollment(data: {
  // Student User Info
  name: string;
  email: string;
  phone?: string;
  
  // Student Profile Info
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  bloodGroup?: string;
  
  // Enrollment Info
  sectionId: number;
  academicYearId: number;
  rollNumber?: string;
  
  // Parent Info (Optional Handle Creation)
  parent?: {
    name: string;
    email: string;
    phone?: string;
    existingId?: number;
  }
}) {
  let createdUsers: number[] = [];

  try {
    const defaultPassword = await bcrypt.hash('student123', 10);
    const parentPassword = await bcrypt.hash('parent123', 10);

    // 1. Handle Parent User
    let parentId: number | null = null;
    if (data.parent) {
      if (data.parent.existingId) {
        parentId = data.parent.existingId;
      } else {
        // Double check if parent already exists by email
        const existingParent = await db.query.users.findFirst({
          where: eq(users.email, data.parent.email)
        });

        if (existingParent) {
          parentId = existingParent.id;
        } else {
          const [newParent] = await db.insert(users).values({
            name: data.parent.name,
            email: data.parent.email,
            phone: data.parent.phone,
            role: 'parent',
            passwordHash: parentPassword,
          }).returning();
          parentId = newParent.id;
          createdUsers.push(newParent.id);
        }
      }
    }

    // 2. Create Student User
    // Double check if student user already exists
    const existingStudentUser = await db.query.users.findFirst({
      where: eq(users.email, data.email)
    });

    if (existingStudentUser) {
      if (!existingStudentUser.deletedAt) {
        return { error: "A student with this email address is already registered in the system." };
      } else {
        return { error: "This email belongs to a previously deleted student. Please restore the student or use a different email." };
      }
    }

    const [studentUser] = await db.insert(users).values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: 'student',
      passwordHash: defaultPassword,
    }).returning();
    createdUsers.push(studentUser.id);

    // 3. Create Student Profile
    const enrollmentNumber = await generateEnrollmentNumber();
    const [studentProfile] = await db.insert(studentProfiles).values({
      userId: studentUser.id,
      parentId: parentId,
      enrollmentNumber,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      address: data.address,
      bloodGroup: data.bloodGroup,
    }).returning();

    // 4. Create Enrollment
    await db.insert(enrollments).values({
      studentProfileId: studentProfile.id,
      sectionId: data.sectionId,
      academicYearId: data.academicYearId,
      rollNumber: data.rollNumber,
      status: 'active',
    });

    revalidatePath('/dashboard/students');
    return { success: true, enrollmentNumber };
  } catch (error: any) {
    console.error('Admission Error:', error);
    
    // Manual Cleanup (Best Effort)
    if (createdUsers.length > 0) {
      await db.delete(users).where(inArray(users.id, createdUsers)).catch(() => {});
    }

    if (error.code === '23505') {
      return { error: "Email or Enrollment Number already exists." };
    }
    return { error: error.message || "Admission failed." };
  }
}

export async function updateStudentWithEnrollment(id: number, data: {
  userId: number;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  bloodGroup?: string;
  sectionId: number;
  rollNumber?: string;
  parent?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
  }
}) {
  try {
    // 1. Update Student User
    await db.update(users).set({
      name: data.name,
      email: data.email,
      phone: data.phone,
      updatedAt: new Date(),
    }).where(eq(users.id, data.userId));

    // 2. Update Parent User
    if (data.parent) {
      await db.update(users).set({
        name: data.parent.name,
        email: data.parent.email,
        phone: data.parent.phone,
        updatedAt: new Date(),
      }).where(eq(users.id, data.parent.id));
    }

    // 3. Update Student Profile
    await db.update(studentProfiles).set({
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      address: data.address,
      bloodGroup: data.bloodGroup,
    }).where(eq(studentProfiles.id, id));

    // 4. Update Active Enrollment
    // Find active enrollment for this student
    const [activeEnrollment] = await db.select().from(enrollments).where(and(
      eq(enrollments.studentProfileId, id),
      eq(enrollments.status, 'active')
    )).limit(1);

    if (activeEnrollment) {
      await db.update(enrollments).set({
        sectionId: data.sectionId,
        rollNumber: data.rollNumber,
      }).where(eq(enrollments.id, activeEnrollment.id));
    }

    revalidatePath('/dashboard/students');
    return { success: true };
  } catch (error: any) {
    console.error('Update Error:', error);
    if (error.code === '23505') {
      return { error: "Email already exists." };
    }
    return { error: error.message || "Update failed." };
  }
}

export async function softDeleteStudent(studentId: number, userId: number) {
  try {
    await db.update(users).set({
      deletedAt: new Date(),
    }).where(eq(users.id, userId));

    revalidatePath('/dashboard/students');
    return { success: true };
  } catch (error: any) {
    console.error('Delete Error:', error);
    return { error: "Failed to delete student." };
  }
}

export async function getStudents(sectionId?: number) {
  try {
    const students = await db.query.studentProfiles.findMany({
      with: {
        user: true,
        parent: true,
        enrollments: {
          with: {
            section: {
              with: {
                grade: true
              }
            },
            academicYear: true,
          },
          orderBy: [desc(enrollments.enrollmentDate)],
        }
      },
    });

    // Filtering out soft-deleted users manually for now as it's cleaner than complex drizzle relation filters
    const activeStudents = students.filter(s => s.user && !s.user.deletedAt);

    // Filtering by section (active enrollment)
    if (sectionId) {
      return JSON.parse(JSON.stringify(
        activeStudents.filter(s => s.enrollments.some(e => e.sectionId === sectionId && e.status === 'active'))
      ));
    }

    return JSON.parse(JSON.stringify(activeStudents));
  } catch (error) {
    console.error('Error fetching students:', error);
    return [];
  }
}

