import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { recomputeGrades } from "./gradeEngine";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Grade ledger routers
  grades: router({
    getCourseRule: publicProcedure
      .input(z.object({ courseId: z.string() }))
      .query(async ({ input }) => {
        const rule = await db.getCourseRule(input.courseId);
        if (!rule) throw new Error("Course rule not found");
        return rule;
      }),

    getGradeDiffs: publicProcedure
      .input(z.object({ courseId: z.string() }))
      .query(async ({ input }) => {
        const data = await db.computeGradeDiffs(input.courseId);
        if (data && typeof data === "object" && "rule" in data) {
          const { rule, attendance_events, score_events, final_records } = data as any;
          return recomputeGrades(rule, attendance_events, score_events, final_records);
        }
        return [];
      }),

    // 生徒単位の可視化用: courseId + studentId で 1人分の結果だけ返す
    getStudentStatus: publicProcedure
      .input(z.object({ courseId: z.string(), studentId: z.string() }))
      .query(async ({ input }) => {
        // If DATABASE_URL is not set, return demo data so the frontend can work
        // without a DB connection. Otherwise keep the existing DB-backed flow.
        if (!process.env.DATABASE_URL) {
          // Demo course rule: attendance + quiz + mid + final, weights sum to 1.0
          const rule = {
            course_id: input.courseId,
            title: "Demo Course",
            grade_scale: {
              pass_threshold: 60,
              letter_boundaries: [60, 70, 80, 90],
            },
            components: [
              { id: "attendance", name: "attendance", weight: 0.1 },
              { id: "quiz", name: "quiz", weight: 0.3 },
              { id: "mid", name: "mid", weight: 0.3 },
              { id: "final", name: "final", weight: 0.3 },
            ],
            version: "demo-v1",
          } as any;

          // Two students: s123456 and s999999. We provide attendance and scores
          // for both. Only s123456 has an original final record to force a mismatch.
          const attendance_events = [
            { student_id: "s123456", course_id: input.courseId, date: "2026-01-10", source: "demo" },
            { student_id: "s123456", course_id: input.courseId, date: "2026-01-17", source: "demo" },
            { student_id: "s999999", course_id: input.courseId, date: "2026-01-10", source: "demo" },
            { student_id: "s999999", course_id: input.courseId, date: "2026-01-17", source: "demo" },
          ];

          // Scores: raw_score / max_score. Designed so recomputed numeric ~70 for both.
          const score_events = [
            // quizzes (component quiz)
            { student_id: "s123456", course_id: input.courseId, component_id: "quiz", item_id: "q1", raw_score: 8, max_score: 10 },
            { student_id: "s123456", course_id: input.courseId, component_id: "quiz", item_id: "q2", raw_score: 8, max_score: 10 },
            { student_id: "s999999", course_id: input.courseId, component_id: "quiz", item_id: "q1", raw_score: 7, max_score: 10 },
            { student_id: "s999999", course_id: input.courseId, component_id: "quiz", item_id: "q2", raw_score: 7, max_score: 10 },

            // midterm
            { student_id: "s123456", course_id: input.courseId, component_id: "mid", item_id: "m1", raw_score: 7, max_score: 10 },
            { student_id: "s999999", course_id: input.courseId, component_id: "mid", item_id: "m1", raw_score: 7, max_score: 10 },

            // final
            { student_id: "s123456", course_id: input.courseId, component_id: "final", item_id: "f1", raw_score: 5, max_score: 10 },
            { student_id: "s999999", course_id: input.courseId, component_id: "final", item_id: "f1", raw_score: 5, max_score: 10 },
          ];

          // Only s123456 has an original final record (set to a value that will
          // disagree with the recomputed grade to demonstrate a mismatch)
          const final_records = [
            {
              student_id: "s123456",
              course_id: input.courseId,
              final_numeric: 90, // intentionally different from recomputed (~70)
              final_letter: "A",
              graded_by: "demo",
              graded_at: new Date().toISOString(),
              rule_version: "demo-v1",
            },
          ];

          const all = recomputeGrades(rule as any, attendance_events as any, score_events as any, final_records as any);
          if (!Array.isArray(all)) return null;

          const match = all.find((row: any) => row?.student_id === input.studentId);
          return match ?? null;
        }

        // DATABASE_URL is present — fall back to the normal DB-backed flow
        const data = await db.computeGradeDiffs(input.courseId);
        if (!(data && typeof data === "object" && "rule" in data)) {
          throw new Error("Course data not found");
        }

        const { rule, attendance_events, score_events, final_records } = data as any;
        const all = recomputeGrades(rule, attendance_events, score_events, final_records);

        // recomputeGrades の戻りが配列想定
        if (!Array.isArray(all)) return null;

        const match = all.find((row: any) => {
          const sid = row?.student_id ?? row?.studentId ?? row?.student?.id;
          return typeof sid === "string" && sid === input.studentId;
        });

        // 見つからなければ null を返す（フロント側で「未登録」表示が楽）
        return match ?? null;
      }),

    setCourseRule: publicProcedure
      .input(z.object({
        courseId: z.string(),
        title: z.string(),
        passThreshold: z.number().min(0).max(100),
        letterBoundaries: z.array(z.number()),
        components: z.array(z.object({
          id: z.string(),
          name: z.string(),
          weight: z.number().min(0).max(1),
          drop_lowest: z.number().optional(),
          min_required_ratio: z.number().optional(),
        })),
        version: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.setCourseRule(
          input.courseId,
          input.title,
          input.passThreshold,
          input.letterBoundaries,
          input.components,
          input.version
        );
        return { success: true };
      }),

    addAttendance: publicProcedure
      .input(z.object({
        courseId: z.string(),
        events: z.array(z.object({
          student_id: z.string(),
          date: z.string(),
          source: z.string(),
        })),
      }))
      .mutation(async ({ input }) => {
        await db.addAttendanceEvents(input.courseId, input.events);
        return { success: true };
      }),

    addScores: publicProcedure
      .input(z.object({
        courseId: z.string(),
        scores: z.array(z.object({
          student_id: z.string(),
          component_id: z.string(),
          item_id: z.string(),
          raw_score: z.number(),
          max_score: z.number(),
        })),
      }))
      .mutation(async ({ input }) => {
        await db.addScoreEvents(input.courseId, input.scores);
        return { success: true };
      }),

    addFinalGrades: publicProcedure
      .input(z.object({
        courseId: z.string(),
        records: z.array(z.object({
          student_id: z.string(),
          final_numeric: z.number().optional(),
          final_letter: z.string().optional(),
          graded_by: z.string(),
          graded_at: z.string(),
          rule_version: z.string().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        await db.addFinalGradeRecords(input.courseId, input.records);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;