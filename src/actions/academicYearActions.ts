'use server';

import { db } from '@/db';
import { academicYears } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getAcademicYears() {
  const result = await db.select().from(academicYears).orderBy(academicYears.startDate);
  return JSON.parse(JSON.stringify(result));
}

export async function getActiveYear() {
  const [active] = await db.select().from(academicYears).where(eq(academicYears.isActive, true)).limit(1);
  return active ? JSON.parse(JSON.stringify(active)) : null;
}

export async function createAcademicYear(formData: FormData) {
  const name = formData.get('name') as string;
  const startDate = formData.get('startDate') as string;
  const endDate = formData.get('endDate') as string;

  if (!name || !startDate || !endDate) return { error: "Missing fields" };

  try {
    await db.insert(academicYears).values({
      name,
      startDate,
      endDate,
    });
    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to create academic year" };
  }
}

export async function updateAcademicYear(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const startDate = formData.get('startDate') as string;
  const endDate = formData.get('endDate') as string;

  try {
    await db.update(academicYears).set({ name, startDate, endDate }).where(eq(academicYears.id, id));
    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (e: any) {
    return { error: "Failed to update" };
  }
}

export async function deleteAcademicYear(id: number) {
  try {
    await db.delete(academicYears).where(eq(academicYears.id, id));
    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (e: any) {
    return { error: "Failed to delete. Ensure no dependent data exists." };
  }
}

export async function setActiveYear(id: number) {
  try {
    // Step 1: Deactivate all years to clear the unique index safely
    await db.update(academicYears).set({ isActive: false });
    
    // Step 2: Activate the target year
    await db.update(academicYears).set({ isActive: true }).where(eq(academicYears.id, id));
    
    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (e: any) {
    console.error('Error in setActiveYear:', e);
    return { error: "Failed to set active year: " + (e.message || "Unknown error") };
  }
}
