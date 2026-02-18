// demoRuleStore: simple localStorage helpers for demo_course_rule:<courseId>
import type { CourseRule } from "@/lib/gradeEngineLite";

export function loadRule(courseId: string): CourseRule | null {
  try {
    const raw = localStorage.getItem(`demo_course_rule:${courseId}`);
    if (!raw) return null;
    return JSON.parse(raw) as CourseRule;
  } catch (e) {
    // ignore parse/localStorage errors
    return null;
  }
}

export function saveRule(courseId: string, rule: CourseRule): void {
  try {
    localStorage.setItem(`demo_course_rule:${courseId}`, JSON.stringify(rule));
  } catch (e) {
    // ignore
  }
}

export function removeRule(courseId: string): void {
  try {
    localStorage.removeItem(`demo_course_rule:${courseId}`);
  } catch (e) {
    // ignore
  }
}
