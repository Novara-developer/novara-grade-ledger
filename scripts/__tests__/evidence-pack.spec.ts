import { describe, expect, it } from "vitest";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { createHash } from "crypto";
import { recomputeGrades } from "../../server/gradeEngine";

const canonicalFiles = [
  "rule.json",
  "attendance.json",
  "scores.json",
  "finals.json",
  "diff.json",
];

function stableJson(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (value === null || typeof value !== "object") return JSON.stringify(value);

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableJson(item) ?? "null").join(",")}]`;
  }

  const obj = value as Record<string, unknown>;
  const parts: string[] = [];

  for (const key of Object.keys(obj).sort()) {
    const encodedValue = stableJson(obj[key]);
    if (encodedValue !== undefined) {
      parts.push(`${JSON.stringify(key)}:${encodedValue}`);
    }
  }

  return `{${parts.join(",")}}`;
}

function digestStable(value: unknown): string {
  const encoded = stableJson(value);
  if (encoded === undefined) throw new Error("cannot digest undefined value");
  return `sha256:${createHash("sha256").update(encoded).digest("hex")}`;
}

async function writeJson(filePath: string, value: unknown) {
  await fs.writeFile(filePath, JSON.stringify(value, null, 2));
}

async function readJson(filePath: string) {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

async function makePack() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "novara-pack-"));

  const rule = {
    course_id: "course-1",
    title: "Test Course",
    version: "v1",
    components: [
      {
        id: "assignment",
        name: "Assignment",
        weight: 1,
      },
    ],
    grade_scale: {
      pass_threshold: 60,
      letter_boundaries: [60, 70, 80, 90],
    },
  };

  const attendance: unknown[] = [];

  const scores = [
    {
      student_id: "student-1",
      course_id: "course-1",
      component_id: "assignment",
      item_id: "a1",
      raw_score: 100,
      max_score: 100,
    },
  ];

  const finals = [
    {
      student_id: "student-1",
      course_id: "course-1",
      final_numeric: 100,
      final_letter: "A",
      graded_by: "teacher-1",
      graded_at: "2026-05-15T00:00:00.000Z",
      rule_version: "v1",
    },
  ];

  const diffs = recomputeGrades(rule, attendance as any, scores, finals);
  const diff = diffs.find((item) => item.student_id === "student-1");
  if (!diff) throw new Error("test fixture did not produce diff");

  const manifest = {
    course_id: "course-1",
    student_id: "student-1",
    exported_at: "2026-05-15T00:00:00.000Z",
    tool: "novara-grade-ledger",
    format_version: "1",
    canonical_files: canonicalFiles,
    derived_files: ["explanation.json", "README.md", "versions.json"],
  };

  const versions = {
    grade_engine_version: "v0",
    evidence_pack_version: "v0",
    exported_at: "2026-05-15T00:00:00.000Z",
    app_commit: "test",
    exporter: "v0",
    canonical_file_digests: {
      "rule.json": digestStable(rule),
      "attendance.json": digestStable(attendance),
      "scores.json": digestStable(scores),
      "finals.json": digestStable(finals),
      "diff.json": digestStable(diff),
    },
  };

  await writeJson(path.join(dir, "manifest.json"), manifest);
  await writeJson(path.join(dir, "rule.json"), rule);
  await writeJson(path.join(dir, "attendance.json"), attendance);
  await writeJson(path.join(dir, "scores.json"), scores);
  await writeJson(path.join(dir, "finals.json"), finals);
  await writeJson(path.join(dir, "diff.json"), diff);
  await writeJson(path.join(dir, "explanation.json"), []);
  await writeJson(path.join(dir, "versions.json"), versions);
  await fs.writeFile(path.join(dir, "README.md"), "Test evidence pack\n");

  return dir;
}

function verifyPack(dir: string) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/verify-evidence-pack.ts", dir],
    {
      cwd: process.cwd(),
      encoding: "utf8",
    },
  );
}

describe("evidence pack verifier", () => {
  it("valid pack should verify", async () => {
    const dir = await makePack();
    const result = verifyPack(dir);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("MATCH");
  });

  it("missing required file causes error", async () => {
    const dir = await makePack();
    await fs.rm(path.join(dir, "attendance.json"));

    const result = verifyPack(dir);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("missing required file");
  });

  it("malformed JSON causes error", async () => {
    const dir = await makePack();
    await fs.writeFile(path.join(dir, "scores.json"), "{ bad json");

    const result = verifyPack(dir);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("not valid JSON");
  });

  it("changed scores.json triggers mismatch", async () => {
    const dir = await makePack();
    const scoresPath = path.join(dir, "scores.json");
    const scores = await readJson(scoresPath);

    scores[0].raw_score = 80;
    await writeJson(scoresPath, scores);

    const result = verifyPack(dir);

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/canonical file digest mismatch|diff digest mismatch/);
  });

  it("changed rule.json triggers mismatch", async () => {
    const dir = await makePack();
    const rulePath = path.join(dir, "rule.json");
    const rule = await readJson(rulePath);

    rule.components[0].weight = 0.5;
    await writeJson(rulePath, rule);

    const result = verifyPack(dir);

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/canonical file digest mismatch|diff digest mismatch/);
  });

  it("changed finals.json triggers mismatch", async () => {
    const dir = await makePack();
    const finalsPath = path.join(dir, "finals.json");
    const finals = await readJson(finalsPath);

    finals[0].final_numeric = 50;
    await writeJson(finalsPath, finals);

    const result = verifyPack(dir);

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/canonical file digest mismatch|diff digest mismatch/);
  });

  it("changed diff.json triggers mismatch", async () => {
    const dir = await makePack();
    const diffPath = path.join(dir, "diff.json");
    const diff = await readJson(diffPath);

    diff.recomputed.numeric = 50;
    await writeJson(diffPath, diff);

    const result = verifyPack(dir);

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/canonical file digest mismatch|diff digest mismatch/);
  });

  it("changed explanation.json does not affect verification", async () => {
    const dir = await makePack();

    await writeJson(path.join(dir, "explanation.json"), [
      {
        changed: true,
        note: "derived file is not part of canonical verification",
      },
    ]);

    const result = verifyPack(dir);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("MATCH");
  });
});
