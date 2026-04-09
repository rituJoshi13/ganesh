import { relations, eq, sql } from 'drizzle-orm';
import {
  pgTable,
  serial,
  text,
  timestamp,
  boolean,
  integer,
  pgEnum,
  date,
  time,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ==========================================
// 1. ENUMS
// ==========================================
export const roleEnum = pgEnum('role', ['admin', 'staff', 'teacher', 'student', 'parent']);
export const attendanceStatusEnum = pgEnum('attendance_status', ['present', 'absent', 'late', 'half_day']);
export const dayOfWeekEnum = pgEnum('day_of_week', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']);
export const genderEnum = pgEnum('gender', ['male', 'female', 'other']);
export const studentStatusEnum = pgEnum('student_status', ['active', 'promoted', 'graduated', 'withdrawn', 'dropped']);

// ==========================================
// 2. TABLES
// ==========================================

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash'), // If using custom auth, otherwise Neon Auth/NextAuth might handle this differently
  role: roleEnum('role').notNull(),
  phone: text('phone'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
});

export const academicYears = pgTable('academic_years', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  isActive: boolean('is_active').default(false).notNull(),
}, (table) => {
  return {
    // 2. Change eq(table.isActive, true) to raw SQL
    active_year_idx: uniqueIndex('active_year_idx')
      .on(table.isActive)
      .where(sql`is_active = true`),
  };
});
export const grades = pgTable('grades', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // e.g., "10th", "11th"
  description: text('description'),
});

export const sections = pgTable('sections', {
  id: serial('id').primaryKey(),
  gradeId: integer('grade_id').references(() => grades.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(), // e.g., "A", "B"
  capacity: integer('capacity'),
  classTeacherId: integer('class_teacher_id').references(() => teacherProfiles.id),
});

export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').unique().notNull(),
});

export const studentProfiles = pgTable('student_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull().unique(),
  parentId: integer('parent_id').references(() => users.id),
  enrollmentNumber: text('enrollment_number').unique().notNull(), // Master Admission Number
  dateOfBirth: date('date_of_birth'),
  gender: genderEnum('gender'),
  address: text('address'),
  bloodGroup: text('blood_group'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const enrollments = pgTable('enrollments', {
  id: serial('id').primaryKey(),
  studentProfileId: integer('student_profile_id').references(() => studentProfiles.id).notNull(),
  sectionId: integer('section_id').references(() => sections.id).notNull(),
  academicYearId: integer('academic_year_id').references(() => academicYears.id).notNull(),
  rollNumber: text('roll_number'),
  status: studentStatusEnum('status').default('active').notNull(),
  enrollmentDate: timestamp('enrollment_date').defaultNow(),
});

export const teacherProfiles = pgTable('teacher_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull().unique(),
  employeeId: text('employee_id').unique().notNull(),
  isClassTeacher: boolean('is_class_teacher').default(false).notNull(),
});

export const staffProfiles = pgTable('staff_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  designation: text('designation').notNull(),
});

export const timetables = pgTable('timetables', {
  id: serial('id').primaryKey(),
  sectionId: integer('section_id').references(() => sections.id).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id).notNull(),
  teacherId: integer('teacher_id').references(() => teacherProfiles.id).notNull(),
  academicYearId: integer('academic_year_id').references(() => academicYears.id).notNull(),
  periodId: integer('period_id').references(() => periods.id).notNull(),
  dayOfWeek: dayOfWeekEnum('day_of_week').notNull(),
  startTime: time('start_time'),
  endTime: time('end_time'),
});

export const periods = pgTable('periods', {
  id: serial('id').primaryKey(),
  gradeId: integer('grade_id').references(() => grades.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(), // e.g. "Period 1"
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  isBreak: boolean('is_break').default(false).notNull(),
});

export const gradeSubjects = pgTable('grade_subjects', {
  id: serial('id').primaryKey(),
  gradeId: integer('grade_id').references(() => grades.id, { onDelete: 'cascade' }).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }).notNull(),
});

export const attendance = pgTable('attendance', {
  id: serial('id').primaryKey(),
  studentId: integer('student_id').references(() => studentProfiles.id).notNull(),
  sectionId: integer('section_id').references(() => sections.id).notNull(),
  academicYearId: integer('academic_year_id').references(() => academicYears.id).notNull(),
  date: date('date').notNull(),
  status: attendanceStatusEnum('status').notNull(),
  markedBy: integer('marked_by').references(() => users.id).notNull(), // User ID of teacher/staff who marked it
  remarks: text('remarks'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    attendance_unique_idx: uniqueIndex('attendance_unique_idx').on(table.studentId, table.date, table.academicYearId),
  }
});

// ==========================================
// 3. RELATIONS
// ==========================================

export const usersRelations = relations(users, ({ one, many }) => ({
  studentProfile: one(studentProfiles, {
    fields: [users.id],
    references: [studentProfiles.userId],
  }),
  teacherProfile: one(teacherProfiles, {
    fields: [users.id],
    references: [teacherProfiles.userId],
  }),
  staffProfile: one(staffProfiles, {
    fields: [users.id],
    references: [staffProfiles.userId],
  }),
  children: many(studentProfiles, { relationName: 'parent_children' }), // For parents
  attendanceMarked: many(attendance), // Attendance records created by this user
}));

export const gradesRelations = relations(grades, ({ many }) => ({
  sections: many(sections),
  periods: many(periods),
  gradeSubjects: many(gradeSubjects),
}));

export const sectionsRelations = relations(sections, ({ one, many }) => ({
  grade: one(grades, {
    fields: [sections.gradeId],
    references: [grades.id],
  }),
  classTeacher: one(teacherProfiles, {
    fields: [sections.classTeacherId],
    references: [teacherProfiles.id],
  }),
  enrollments: many(enrollments),
  timetables: many(timetables),
  attendanceRecords: many(attendance),
}));

export const studentProfilesRelations = relations(studentProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [studentProfiles.userId],
    references: [users.id],
  }),
  parent: one(users, {
    fields: [studentProfiles.parentId],
    references: [users.id],
    relationName: 'parent_children',
  }),
  enrollments: many(enrollments),
  attendanceRecords: many(attendance),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  studentProfile: one(studentProfiles, {
    fields: [enrollments.studentProfileId],
    references: [studentProfiles.id],
  }),
  section: one(sections, {
    fields: [enrollments.sectionId],
    references: [sections.id],
  }),
  academicYear: one(academicYears, {
    fields: [enrollments.academicYearId],
    references: [academicYears.id],
  }),
}));


export const teacherProfilesRelations = relations(teacherProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [teacherProfiles.userId],
    references: [users.id],
  }),
  timetables: many(timetables),
  classSection: one(sections), // Back reference (a teacher can be class teacher for one section)
}));

export const timetablesRelations = relations(timetables, ({ one }) => ({
  section: one(sections, {
    fields: [timetables.sectionId],
    references: [sections.id],
  }),
  subject: one(subjects, {
    fields: [timetables.subjectId],
    references: [subjects.id],
  }),
  teacher: one(teacherProfiles, {
    fields: [timetables.teacherId],
    references: [teacherProfiles.id],
  }),
  academicYear: one(academicYears, {
    fields: [timetables.academicYearId],
    references: [academicYears.id],
  }),
  period: one(periods, {
    fields: [timetables.periodId],
    references: [periods.id],
  }),
}));

export const periodsRelations = relations(periods, ({ one, many }) => ({
  grade: one(grades, {
    fields: [periods.gradeId],
    references: [grades.id],
  }),
  timetableEntries: many(timetables),
}));

export const gradeSubjectsRelations = relations(gradeSubjects, ({ one }) => ({
  grade: one(grades, {
    fields: [gradeSubjects.gradeId],
    references: [grades.id],
  }),
  subject: one(subjects, {
    fields: [gradeSubjects.subjectId],
    references: [subjects.id],
  }),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(studentProfiles, {
    fields: [attendance.studentId],
    references: [studentProfiles.id],
  }),
  section: one(sections, {
    fields: [attendance.sectionId],
    references: [sections.id],
  }),
  academicYear: one(academicYears, {
    fields: [attendance.academicYearId],
    references: [academicYears.id],
  }),
  marker: one(users, {
    fields: [attendance.markedBy],
    references: [users.id],
  }),
}));

export const staffProfilesRelations = relations(staffProfiles, ({ one }) => ({
  user: one(users, {
    fields: [staffProfiles.userId],
    references: [users.id],
  }),
}));