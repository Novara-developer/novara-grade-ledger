#!/usr/bin/env node
import { recomputeGrades as serverRecompute } from "../server/gradeEngine";
import { recomputeGrades as clientRecompute, getDemoEvents } from "../client/src/lib/gradeEngineLite";

// When running this script under Node, the server and client modules are both
// local filesystem modules. Ensure TypeScript transpilation is handled by tsx
// at runtime (package.json script uses tsx). We assume the environment runs
// the script with tsx-enabled Node loader.

async function main() {
  const courseId = "demo-compare-course";

  // Build a demo rule that mirrors the demo used elsewhere
  const rule = {
    course_id: courseId,
    title: "Demo Compare Course",
    grade_scale: { pass_threshold: 60, letter_boundaries: [60, 70, 80, 90] },
    components: [
      { id: "attendance", name: "attendance", weight: 0.1 },
      { id: "quiz", name: "quiz", weight: 0.3 },
      { id: "mid", name: "mid", weight: 0.3 },
      { id: "final", name: "final", weight: 0.3 },
    ],
    version: "script-v1",
  } as any;

  const { attendance_events, score_events, final_records } = getDemoEvents(courseId as string);

  try {
    const serverOut = serverRecompute(rule as any, attendance_events as any, score_events as any, final_records as any);
    const clientOut = clientRecompute(rule as any, attendance_events as any, score_events as any, final_records as any);

    const s = JSON.stringify(serverOut, null, 2);
    const c = JSON.stringify(clientOut, null, 2);

    if (s !== c) {
      console.error("GRADE ENGINE MISMATCH");
      console.error("--- server output ---");
      console.error(s);
      console.error("--- client output ---");
      console.error(c);
      process.exit(1);
    }

    console.log("MATCH");
    process.exit(0);
  } catch (e) {
    console.error("Error running comparison:", e);
    process.exit(2);
  }
}

void main();
