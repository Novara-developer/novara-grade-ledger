import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertUser,
  users,
  courseRules,
  componentRules,
  attendanceEvents,
  scoreEvents,
  finalGradeRecords,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: mysql.Pool | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      // Create a mysql2 pool from the DATABASE_URL and pass it to drizzle.
      // This matches the drizzle-orm mysql2 usage which expects a Pool/Connection.
  _pool = mysql.createPool(process.env.DATABASE_URL);
  // Cast to avoid type incompatibilities when multiple mysql2 typings are present
  _db = drizzle(_pool) as unknown as ReturnType<typeof drizzle>;
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      _pool = null;
    }
  }

  return _db;
}

export async function closeDb() {
  try {
    if (_pool) {
      await _pool.end();
    }
  } catch (err) {
    // best-effort
    console.warn("[Database] Error closing pool:", err);
  } finally {
    _pool = null;
    _db = null;
  }
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Course rule queries
 */
export async function getCourseRule(courseId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const rule = await db
    .select()
    .from(courseRules)
    .where(eq(courseRules.courseId, courseId))
    .limit(1);

  if (rule.length === 0) return undefined;

  const components = await db
    .select()
    .from(componentRules)
    .where(eq(componentRules.courseRuleId, rule[0].id));

  return {
    ...rule[0],
    letterBoundaries: JSON.parse(rule[0].letterBoundaries),
    components: components.map((c) => ({
      id: c.componentId,
      name: c.name,
      weight: c.weight / 100,
      drop_lowest: c.dropLowest,
      min_required_ratio: c.minRequiredRatio ? c.minRequiredRatio / 100 : undefined,
    })),
  };
}

export async function setCourseRule(
  courseId: string,
  title: string,
  passThreshold: number,
  letterBoundaries: number[],
  components: Array<{
    id: string;
    name: string;
    weight: number;
    drop_lowest?: number;
    min_required_ratio?: number;
  }>,
  version: string = "v1"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if rule exists
  const existing = await db
    .select()
    .from(courseRules)
    .where(eq(courseRules.courseId, courseId))
    .limit(1);

  let ruleId: number;

  if (existing.length > 0) {
    // Update existing rule
    ruleId = existing[0].id;
    await db
      .update(courseRules)
      .set({
        title,
        passThreshold,
        letterBoundaries: JSON.stringify(letterBoundaries),
        version,
      })
      .where(eq(courseRules.id, ruleId));

    // Delete old components
    await db
      .delete(componentRules)
      .where(eq(componentRules.courseRuleId, ruleId));
  } else {
    // Insert new rule
    const result = await db.insert(courseRules).values({
      courseId,
      title,
      passThreshold,
      letterBoundaries: JSON.stringify(letterBoundaries),
      version,
    });
    // Get the newly created rule
    const newRule = await db
      .select()
      .from(courseRules)
      .where(eq(courseRules.courseId, courseId))
      .limit(1);
    if (newRule.length === 0) throw new Error("Failed to create course rule");
    ruleId = newRule[0].id;
  }

  // Insert components
  for (const comp of components) {
    await db.insert(componentRules).values({
      courseRuleId: ruleId,
      componentId: comp.id,
      name: comp.name,
      weight: Math.round(comp.weight * 100),
      dropLowest: comp.drop_lowest,
      minRequiredRatio: comp.min_required_ratio
        ? Math.round(comp.min_required_ratio * 100)
        : undefined,
    });
  }
}

/**
 * Attendance queries
 */
export async function addAttendanceEvents(
  courseId: string,
  events: Array<{
    student_id: string;
    date: string;
    source: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const event of events) {
    await db.insert(attendanceEvents).values({
      courseId,
      studentId: event.student_id,
      date: event.date,
      source: event.source,
    });
  }
}

export async function getAttendanceEvents(courseId: string) {
  const db = await getDb();
  if (!db) return [];

  const events = await db
    .select()
    .from(attendanceEvents)
    .where(eq(attendanceEvents.courseId, courseId));

  return events.map((e) => ({
    student_id: e.studentId,
    course_id: e.courseId,
    date: e.date,
    source: e.source,
  }));
}

/**
 * Score queries
 */
export async function addScoreEvents(
  courseId: string,
  scores: Array<{
    student_id: string;
    component_id: string;
    item_id: string;
    raw_score: number;
    max_score: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const score of scores) {
    await db.insert(scoreEvents).values({
      courseId,
      studentId: score.student_id,
      componentId: score.component_id,
      itemId: score.item_id,
      rawScore: Math.round(score.raw_score * 100),
      maxScore: Math.round(score.max_score * 100),
    });
  }
}

export async function getScoreEvents(courseId: string) {
  const db = await getDb();
  if (!db) return [];

  const scores = await db
    .select()
    .from(scoreEvents)
    .where(eq(scoreEvents.courseId, courseId));

  return scores.map((s) => ({
    student_id: s.studentId,
    course_id: s.courseId,
    component_id: s.componentId,
    item_id: s.itemId,
    raw_score: s.rawScore / 100,
    max_score: s.maxScore / 100,
  }));
}

/**
 * Final grade queries
 */
export async function addFinalGradeRecords(
  courseId: string,
  records: Array<{
    student_id: string;
    final_numeric?: number;
    final_letter?: string;
    graded_by: string;
    graded_at: string;
    rule_version?: string;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const record of records) {
    await db.insert(finalGradeRecords).values({
      courseId,
      studentId: record.student_id,
      finalNumeric: record.final_numeric
        ? Math.round(record.final_numeric * 100)
        : undefined,
      finalLetter: record.final_letter,
      gradedBy: record.graded_by,
      gradedAt: record.graded_at,
      ruleVersion: record.rule_version,
    });
  }
}

export async function getFinalGradeRecords(courseId: string) {
  const db = await getDb();
  if (!db) return [];

  const records = await db
    .select()
    .from(finalGradeRecords)
    .where(eq(finalGradeRecords.courseId, courseId));

  return records.map((r) => ({
    student_id: r.studentId,
    course_id: r.courseId,
    final_numeric: r.finalNumeric ? r.finalNumeric / 100 : undefined,
    final_letter: r.finalLetter,
    graded_by: r.gradedBy,
    graded_at: r.gradedAt,
    rule_version: r.ruleVersion,
  }));
}

/**
 * Grade diff computation
 */
export async function computeGradeDiffs(courseId: string) {
  const rule = await getCourseRule(courseId);
  if (!rule) return [];

  const attendanceList = await getAttendanceEvents(courseId);
  const scoreList = await getScoreEvents(courseId);
  const finalGradeList = await getFinalGradeRecords(courseId);

  // Convert to format expected by recompute_grades
  const attendanceEvents = attendanceList.map((a) => ({
    student_id: a.student_id,
    course_id: a.course_id,
    date: a.date,
    source: a.source,
  }));

  const scoreEventsData = scoreList.map((s) => ({
    student_id: s.student_id,
    course_id: s.course_id,
    component_id: s.component_id,
    item_id: s.item_id,
    raw_score: s.raw_score,
    max_score: s.max_score,
  }));

  const finalRecords = finalGradeList.map((f) => ({
    student_id: f.student_id,
    course_id: f.course_id,
    final_numeric: f.final_numeric,
    final_letter: f.final_letter,
    graded_by: f.graded_by,
    graded_at: f.graded_at,
    rule_version: f.rule_version,
  }));

  return {
    rule: {
      course_id: rule.courseId,
      title: rule.title,
      components: rule.components,
      grade_scale: {
        pass_threshold: rule.passThreshold,
        letter_boundaries: rule.letterBoundaries,
      },
      version: rule.version,
    },
    attendance_events: attendanceEvents,
    score_events: scoreEventsData,
    final_records: finalRecords,
  };
}