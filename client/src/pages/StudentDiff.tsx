import { useMemo, useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { recomputeGrades, getDemoEvents, GradeDiff } from "@/lib/gradeEngineLite";
import { loadRule } from "@/lib/demoRuleStore";

export default function StudentDiff() {
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  // mode: idle | local | server
  const [mode, setMode] = useState<"idle" | "local" | "server">("idle");
  const [result, setResult] = useState<GradeDiff | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Prefill courseId from query param ?courseId= if present
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const cid = params.get("courseId");
      if (cid) setCourseId(cid);
    } catch (e) {
      // ignore in environments without window
    }
  }, []);

  const input = useMemo(() => {
    return { courseId: courseId.trim(), studentId: studentId.trim() };
  }, [courseId, studentId]);

  const enabled = mode === "server" && input.courseId.length > 0 && input.studentId.length > 0;

  const q = trpc.grades.getStudentStatus.useQuery(input, {
    enabled,
    retry: false,
  });

  // Mirror server query results into local state when in server mode
  useEffect(() => {
    if (mode !== "server") return;
    if (q.isError) {
      setError(q.error?.message ?? "Server error");
      setResult(null);
    } else if (q.data) {
      // q.data is already the GradeDiff | null shape from server
      setError(null);
      setResult(q.data as GradeDiff | null);
    }
  }, [mode, q.isError, q.error, q.data]);

  async function handleFetch() {
    setResult(null);
    const cid = courseId.trim();
    const sid = studentId.trim();
    if (!cid || !sid) {
      setMode("idle");
      return;
    }

    // Try localStorage demo rule first
    try {
      const rule = loadRule(cid);
      if (rule) {
        const { attendance_events, score_events, final_records } = getDemoEvents(cid);
        const all = recomputeGrades(rule, attendance_events, score_events, final_records);
        if (Array.isArray(all)) {
          const match = all.find((r) => r?.student_id === sid) ?? null;
          setResult(match as GradeDiff | null);
          setError(null);
          setMode("local");
          return;
        }
      }
    } catch (e) {
      // fall back to server
    }

    // No local rule -> use server
    setResult(null);
    setError(null);
    setMode("server");
  }

  return (
    <div className="min-h-screen w-full p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Student Diff</h1>

        <div className="grid gap-3 mb-4">
          <label className="grid gap-1">
            <span className="text-sm text-slate-600">Course ID</span>
            <input
              className="border rounded px-3 py-2"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              placeholder="e.g. tron-101"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm text-slate-600">Student ID</span>
            <input
              className="border rounded px-3 py-2"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. s123456"
            />
          </label>

          <div className="flex gap-2">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2 disabled:opacity-50"
              disabled={input.courseId.length === 0 || input.studentId.length === 0}
              onClick={() => handleFetch()}
            >
              Fetch
            </button>

            <button
              className="border rounded px-4 py-2"
              onClick={() => {
                setMode("idle");
                setResult(null);
                setError(null);
              }}
            >
              Reset
            </button>
          </div>
        </div>
        {mode === "server" && q.isLoading && <div className="text-slate-600">Loading...</div>}

        {mode === "server" && q.isError && (
          <div className="text-red-600">Error: {q.error?.message ?? error ?? "unknown error"}</div>
        )}

        {mode === "server" && q.data && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">Raw result</h2>
            <pre className="bg-slate-900 text-slate-100 rounded p-4 overflow-auto text-sm">
              {JSON.stringify(q.data, null, 2)}
            </pre>
          </div>
        )}

        {mode === "local" && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">Local demo result</h2>
            {result ? (
              <pre className="bg-slate-900 text-slate-100 rounded p-4 overflow-auto text-sm">
                {JSON.stringify(result, null, 2)}
              </pre>
            ) : (
              <div className="text-slate-600">No data for this student in demo rule (null)</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
