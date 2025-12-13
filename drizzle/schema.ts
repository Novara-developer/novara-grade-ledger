import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Course rules: Define grade weights, pass threshold, and letter boundaries
 */
export const courseRules = mysqlTable("courseRules", {
  id: int("id").autoincrement().primaryKey(),
  courseId: varchar("courseId", { length: 128 }).notNull().unique(),
  title: text("title").notNull(),
  version: varchar("version", { length: 32 }).default("v1").notNull(),
  passThreshold: int("passThreshold").notNull(), // 0-100
  letterBoundaries: text("letterBoundaries").notNull(), // JSON array: [60, 70, 80, 90]
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CourseRule = typeof courseRules.$inferSelect;
export type InsertCourseRule = typeof courseRules.$inferInsert;

/**
 * Component rules: Define weights and drop_lowest for each grading component
 */
export const componentRules = mysqlTable("componentRules", {
  id: int("id").autoincrement().primaryKey(),
  courseRuleId: int("courseRuleId").notNull().references(() => courseRules.id),
  componentId: varchar("componentId", { length: 128 }).notNull(),
  name: text("name").notNull(),
  weight: int("weight").notNull(), // stored as percentage (0-100)
  dropLowest: int("dropLowest"),
  minRequiredRatio: int("minRequiredRatio"), // stored as percentage (0-100)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ComponentRule = typeof componentRules.$inferSelect;
export type InsertComponentRule = typeof componentRules.$inferInsert;

/**
 * Attendance events: Track student attendance
 */
export const attendanceEvents = mysqlTable("attendanceEvents", {
  id: int("id").autoincrement().primaryKey(),
  courseId: varchar("courseId", { length: 128 }).notNull(),
  studentId: varchar("studentId", { length: 128 }).notNull(),
  date: varchar("date", { length: 32 }).notNull(), // ISO date string
  source: varchar("source", { length: 32 }).notNull(), // "tron" | "manual" | "excused"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AttendanceEvent = typeof attendanceEvents.$inferSelect;
export type InsertAttendanceEvent = typeof attendanceEvents.$inferInsert;

/**
 * Score events: Track assignment, exam, and other component scores
 */
export const scoreEvents = mysqlTable("scoreEvents", {
  id: int("id").autoincrement().primaryKey(),
  courseId: varchar("courseId", { length: 128 }).notNull(),
  studentId: varchar("studentId", { length: 128 }).notNull(),
  componentId: varchar("componentId", { length: 128 }).notNull(),
  itemId: varchar("itemId", { length: 128 }).notNull(),
  rawScore: int("rawScore").notNull(), // stored as integer (multiply by 100 if decimal)
  maxScore: int("maxScore").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ScoreEvent = typeof scoreEvents.$inferSelect;
export type InsertScoreEvent = typeof scoreEvents.$inferInsert;

/**
 * Final grade records: Teacher-entered final grades
 */
export const finalGradeRecords = mysqlTable("finalGradeRecords", {
  id: int("id").autoincrement().primaryKey(),
  courseId: varchar("courseId", { length: 128 }).notNull(),
  studentId: varchar("studentId", { length: 128 }).notNull(),
  finalNumeric: int("finalNumeric"), // stored as integer (multiply by 100 if decimal)
  finalLetter: varchar("finalLetter", { length: 2 }),
  gradedBy: varchar("gradedBy", { length: 128 }).notNull(),
  gradedAt: varchar("gradedAt", { length: 32 }).notNull(), // ISO datetime
  ruleVersion: varchar("ruleVersion", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinalGradeRecord = typeof finalGradeRecords.$inferSelect;
export type InsertFinalGradeRecord = typeof finalGradeRecords.$inferInsert;