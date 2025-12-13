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
