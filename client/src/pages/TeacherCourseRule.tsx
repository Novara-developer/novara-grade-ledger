import React, { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { saveRule } from "@/lib/demoRuleStore";
import type { CourseRule, ComponentRule } from "@/lib/gradeEngineLite";

type CompRow = {
  id: string;
  name: string;
  weight: number;
  drop_lowest?: number | null;
  min_required_ratio?: number | null;
};

export default function TeacherCourseRule(): React.ReactElement {
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [passThreshold, setPassThreshold] = useState<number>(60);
  const [letterBoundariesStr, setLetterBoundariesStr] = useState("60,70,80,90");

  const [components, setComponents] = useState<CompRow[]>([
    { id: "attendance", name: "attendance", weight: 0.1 },
    { id: "quiz", name: "quiz", weight: 0.3 },
    { id: "mid", name: "mid", weight: 0.3 },
    { id: "final", name: "final", weight: 0.3 },
  ]);

  const mutation = trpc.grades.setCourseRule.useMutation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const weightSum = useMemo(() => components.reduce((s, c) => s + (Number(c.weight) || 0), 0), [components]);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function updateComponent(index: number, patch: Partial<CompRow>) {
    setComponents((prev) => prev.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  }

  function addComponent() {
    setComponents((prev) => [...prev, { id: `comp${prev.length + 1}`, name: "component", weight: 0 }]);
  }

  function removeComponent(index: number) {
    setComponents((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Validate weight sum
    if (Math.abs(weightSum - 1.0) > 1e-6) {
      setError(`Weights must sum to 1.0 (current: ${weightSum.toFixed(4)})`);
      return;
    }

    // parse letter boundaries
    const letterBoundaries = letterBoundariesStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => Number(s));

    if (letterBoundaries.some((n) => Number.isNaN(n))) {
      setError("Letter boundaries must be comma-separated numbers");
      return;
    }

    // build components payload (typed)
    const compsPayload: ComponentRule[] = components.map((c) => {
      const out: ComponentRule = {
        id: c.id,
        name: c.name,
        weight: Number(c.weight) || 0,
      };
      if (c.drop_lowest !== undefined && c.drop_lowest !== null) out.drop_lowest = Number(c.drop_lowest);
      if (c.min_required_ratio !== undefined && c.min_required_ratio !== null)
        out.min_required_ratio = Number(c.min_required_ratio);
      return out;
    });

    try {
      setIsSubmitting(true);
      await mutation.mutateAsync({
        courseId: courseId.trim(),
        title: title.trim(),
        passThreshold: Number(passThreshold),
        letterBoundaries,
        components: compsPayload,
      });
      // server save successful -> also persist locally
      try {
        const rule: CourseRule = {
          course_id: courseId.trim(),
          title: title.trim(),
          components: compsPayload,
          grade_scale: { pass_threshold: Number(passThreshold), letter_boundaries: letterBoundaries },
          version: "local-v1",
        };
        saveRule(courseId.trim(), rule);
      } catch (e) {
        // ignore localStorage errors
      }
      setSuccessMsg("Saved (server + local)");
    } catch (err: any) {
      // If server saving fails (likely in demo mode), persist locally and report
      setError(err?.message ?? "Save failed on server");
      try {
        const rule: CourseRule = {
          course_id: courseId.trim(),
          title: title.trim(),
          components: compsPayload,
          grade_scale: { pass_threshold: Number(passThreshold), letter_boundaries: letterBoundaries },
          version: "local-v1",
        };
        saveRule(courseId.trim(), rule);
        setSuccessMsg("Saved locally (demo)");
      } catch (e) {
        // ignore
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Teacher — Course Rule Editor</h1>

        <form onSubmit={onSubmit} className="grid gap-4">
          <label className="grid gap-1">
            <span className="text-sm text-slate-600">Course ID</span>
            <input className="border rounded px-3 py-2" value={courseId} onChange={(e) => setCourseId(e.target.value)} />
          </label>

          <label className="grid gap-1">
            <span className="text-sm text-slate-600">Title</span>
            <input className="border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          <div className="grid gap-1">
            <label className="text-sm text-slate-600">Pass threshold</label>
            <input
              type="number"
              className="border rounded px-3 py-2 w-32"
              value={passThreshold}
              onChange={(e) => setPassThreshold(Number(e.target.value))}
            />
          </div>

          <label className="grid gap-1">
            <span className="text-sm text-slate-600">Letter boundaries (comma separated)</span>
            <input className="border rounded px-3 py-2" value={letterBoundariesStr} onChange={(e) => setLetterBoundariesStr(e.target.value)} />
          </label>

          <div>
            <h3 className="font-semibold">Components</h3>
            <div className="grid gap-2 mt-2">
              {components.map((c, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="col-span-2 border rounded px-2 py-1"
                    value={c.id}
                    onChange={(e) => updateComponent(i, { id: e.target.value })}
                    placeholder="id"
                  />
                  <input
                    className="col-span-4 border rounded px-2 py-1"
                    value={c.name}
                    onChange={(e) => updateComponent(i, { name: e.target.value })}
                    placeholder="name"
                  />
                  <input
                    type="number"
                    step="0.01"
                    className="col-span-2 border rounded px-2 py-1"
                    value={String(c.weight)}
                    onChange={(e) => updateComponent(i, { weight: Number(e.target.value) })}
                    placeholder="weight"
                  />
                  <input
                    type="number"
                    className="col-span-2 border rounded px-2 py-1"
                    value={c.drop_lowest ?? ""}
                    onChange={(e) => updateComponent(i, { drop_lowest: e.target.value ? Number(e.target.value) : null })}
                    placeholder="drop_lowest"
                  />
                  <input
                    type="number"
                    step="0.01"
                    className="col-span-1 border rounded px-2 py-1"
                    value={c.min_required_ratio ?? ""}
                    onChange={(e) => updateComponent(i, { min_required_ratio: e.target.value ? Number(e.target.value) : null })}
                    placeholder="min_req"
                  />
                  <button type="button" className="col-span-1 text-sm text-red-600" onClick={() => removeComponent(i)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2">
              <button type="button" className="border rounded px-3 py-1 mr-2" onClick={addComponent}>
                Add component
              </button>
            </div>

            <div className="mt-2 text-sm">Weight sum: {weightSum.toFixed(4)}</div>
          </div>

          {error && <div className="text-red-600">{error}</div>}
          {successMsg && <div className="text-green-600">{successMsg}</div>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2 disabled:opacity-50"
              disabled={isSubmitting}
            >
              Save rule
            </button>

            <Link href={`/student/diff?courseId=${encodeURIComponent(courseId)}`} className="border rounded px-4 py-2">
              Go to Student Diff
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
