'use server';

import { db } from '@/db';
import { grades, sections } from '@/db/schema';
import { eq, sql, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getGradesWithSections() {
  const allGrades = await db.query.grades.findMany({
    with: {
      sections: {
        with: {
          classTeacher: {
            with: {
              user: true
            }
          }
        }
      },
    },
  });

  // Serialize dates for Redux compatibility
  return JSON.parse(JSON.stringify(allGrades));
}

export async function createGradeWithSections(data: { 
  name: string; 
  description?: string; 
  sections: { name: string; capacity?: number; classTeacherId?: number | null }[] 
}) {
  if (!data.name || !data.sections || data.sections.length === 0) {
    return { error: "Name and at least one section are required." };
  }
  if (data.sections.length > 4) {
    return { error: "A maximum of 4 sections is allowed." };
  }

  let insertedGradeId: number | null = null;

  try {
    // 1. Create Grade
    const [insertedGrade] = await db.insert(grades).values({
      name: data.name,
      description: data.description,
    }).returning();
    
    insertedGradeId = insertedGrade.id;

    // 2. Create Sections
    await db.insert(sections).values(
      data.sections.map(s => ({
        name: s.name,
        capacity: s.capacity ?? 4,
        gradeId: insertedGrade.id,
        classTeacherId: s.classTeacherId || null,
      }))
    );

    revalidatePath('/dashboard/grades');
    return { success: true, gradeId: insertedGrade.id };
  } catch (error: any) {
    console.error('Error creating grade:', error);
    
    // Manual Cleanup (Best Effort Rollback)
    if (insertedGradeId) {
      try {
        await db.delete(grades).where(eq(grades.id, insertedGradeId));
      } catch (cleanupError) {
        console.error('Failed to cleanup grade after section insert failure:', cleanupError);
      }
    }

    if (error.code === '23505') {
      return { error: "A grade with this name already exists." };
    }
    return { error: error.message || "Failed to create grade." };
  }
}

export async function updateGradeWithSections(gradeId: number, data: { 
  name: string; 
  description?: string; 
  sections: { id?: number; name: string; capacity?: number; classTeacherId?: number | null }[] 
}) {
  if (!data.name || !data.sections || data.sections.length === 0) {
    return { error: "Name and at least one section are required." };
  }
  if (data.sections.length > 4) {
    return { error: "A maximum of 4 sections is allowed." };
  }

  try {
    // 1. Update Grade
    await db.update(grades).set({
      name: data.name,
      description: data.description,
    }).where(eq(grades.id, gradeId));

    // 2. Sync Sections (Manual Sequence)
    const existingSections = await db.select().from(sections).where(eq(sections.gradeId, gradeId));
    const existingIds = existingSections.map(s => s.id);
    
    const updatedIds = data.sections.filter(s => s.id).map(s => s.id as number);
    const toDelete = existingIds.filter(id => !updatedIds.includes(id));
    const toUpdate = data.sections.filter(s => s.id);
    const toInsert = data.sections.filter(s => !s.id);

    // Delete
    if (toDelete.length > 0) {
      await db.delete(sections).where(inArray(sections.id, toDelete));
    }

    // Update
    for (const sect of toUpdate) {
      await db.update(sections).set({
        name: sect.name,
        capacity: sect.capacity ?? 4,
        classTeacherId: sect.classTeacherId || null,
      }).where(eq(sections.id, sect.id as number));
    }

    // Insert
    if (toInsert.length > 0) {
      await db.insert(sections).values(
        toInsert.map(s => ({
          name: s.name,
          capacity: s.capacity ?? 4,
          gradeId,
          classTeacherId: s.classTeacherId || null,
        }))
      );
    }

    revalidatePath('/dashboard/grades');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating grade:', error);
    return { error: error.message || "Failed to update grade." };
  }
}

export async function deleteGrade(id: number) {
  try {
    // Manually delete sections first in case cascade delete isn't migrated in DB
    await db.delete(sections).where(eq(sections.gradeId, id));
    await db.delete(grades).where(eq(grades.id, id));
    
    revalidatePath('/dashboard/grades');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting grade:', error);
    return { error: "Failed to delete grade. Ensure no students are enrolled." };
  }
}
