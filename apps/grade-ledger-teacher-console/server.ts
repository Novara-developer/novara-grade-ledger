import express, { type Request, type Response } from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  buildTeacherConsoleResult,
  defaultPolicyProfile,
  defaultTeacherConsoleInput,
  verifyTeacherConsoleArtifacts,
  type PolicyProfile,
  type TeacherConsoleInput,
  type TeacherConsoleResult,
} from "./gradeConsole";
import {
  STORE_ROOT,
  artifactPath,
  getPolicy,
  getRecord,
  listPolicies,
  policiesVisibleTo,
  readRecordIndex,
  recordsVisibleTo,
  savePolicy,
  saveRecord,
  searchRecords,
} from "./localStore";
import {
  canAccessGradebook,
  calculateGradebookRow,
  buildGradebookEvidencePack,
  finalizeGradebook,
  getGradebook,
  gradebookFinalizationStatus,
  gradebookMetadata,
  gradebookRowToTeacherInput,
  gradebookToCsv,
  gradebooksVisibleTo,
  linkGradebookRecord,
  listGradebooks,
  parseScorePaste,
  parseRosterPaste,
  saveGradebook,
  saveGradebookWithLedger,
  searchGradebooks,
  verifyGradebookLedgerChain,
  type Gradebook,
} from "./gradebookStore";
import { buildDemoGradebook, buildDemoPolicy } from "./demoGradebook";
import {
  feedbackVisibleTo,
  listTeacherFeedback,
  saveTeacherFeedback,
} from "./feedbackStore";
import {
  authenticateTeacher,
  changeTeacherPassword,
  createSession,
  createTeacherAccount,
  deleteSession,
  getSessionTeacher,
  listPublicTeachers,
  publicTeacher,
  setupAdmin,
  teacherCount,
  type TeacherAccount,
} from "./authStore";
import { verificationLabel, type ConsoleLanguage } from "./consoleI18n";
import type {
  GradeReceiptV015,
  HumanReviewSidecarV015,
  TeacherRuleDocumentV015,
} from "../../shared/gradeLedgerDemoV015";

const host = "127.0.0.1";
const port = Number(process.env.PORT || 4175);
const publicDir = join(dirname(fileURLToPath(import.meta.url)), "public");
const SESSION_COOKIE = "novara_teacher_session";
const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));
app.use(express.static(publicDir));

function cookieValue(request: Request, name: string): string | undefined {
  const cookie = request.headers.cookie || "";
  for (const part of cookie.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return undefined;
}

function setSessionCookie(response: Response, token: string): void {
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200`
  );
}

function clearSessionCookie(response: Response): void {
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
  );
}

function sessionTeacher(request: Request): TeacherAccount | null {
  return getSessionTeacher(cookieValue(request, SESSION_COOKIE));
}

function requireTeacher(
  request: Request,
  response: Response
): TeacherAccount | null {
  const teacher = sessionTeacher(request);
  if (!teacher)
    response.status(401).json({ error: "Authentication required." });
  return teacher;
}

function requireAdmin(
  request: Request,
  response: Response
): TeacherAccount | null {
  const teacher = requireTeacher(request, response);
  if (!teacher) return null;
  if (teacher.role !== "admin") {
    response.status(403).json({ error: "Admin role required." });
    return null;
  }
  return teacher;
}

function canAccessPolicy(
  teacher: TeacherAccount,
  policy: PolicyProfile
): boolean {
  return (
    teacher.role === "admin" || policy.owner_teacher_id === teacher.teacher_id
  );
}

function filtersFromQuery(
  request: Request
): Record<string, string | undefined> {
  return Object.fromEntries(
    Object.entries(request.query).map(([key, value]) => [
      key,
      typeof value === "string" ? value : undefined,
    ])
  );
}

function stampGradebookOwnership(
  gradebook: Gradebook,
  teacher: TeacherAccount,
  existing?: Gradebook | null
): Gradebook {
  return {
    ...gradebook,
    profile: {
      ...gradebook.profile,
      owner_teacher_id:
        existing?.profile.owner_teacher_id || teacher.teacher_id,
      owner_teacher_display_name:
        existing?.profile.owner_teacher_display_name || teacher.display_name,
    },
  };
}

function requireGradebookForTeacher(
  request: Request,
  response: Response,
  teacher: TeacherAccount
): Gradebook | null {
  const gradebook = getGradebook(request.params.id);
  if (
    !gradebook ||
    !canAccessGradebook(gradebook.profile, teacher.teacher_id, teacher.role)
  ) {
    response.status(404).json({ error: "Gradebook not found." });
    return null;
  }
  return gradebook;
}

app.get("/api/session", (request, response) => {
  const teacher = sessionTeacher(request);
  response.json({
    authenticated: Boolean(teacher),
    setup_required: teacherCount() === 0,
    teacher: teacher ? publicTeacher(teacher) : null,
  });
});

app.post("/api/auth/setup-admin", (request, response) => {
  try {
    const account = setupAdmin(request.body);
    const session = createSession(account.teacher_id);
    setSessionCookie(response, session.token);
    response.status(201).json({ teacher: publicTeacher(account) });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to set up admin.",
    });
  }
});

app.post("/api/auth/create-teacher", (request, response) => {
  if (!requireAdmin(request, response)) return;
  try {
    const account = createTeacherAccount({
      ...request.body,
      must_change_password: request.body.must_change_password ?? true,
    });
    response.status(201).json({ teacher: publicTeacher(account) });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to create teacher.",
    });
  }
});

app.post("/api/auth/login", (request, response) => {
  const account = authenticateTeacher(
    String(request.body.teacher_id || ""),
    String(request.body.password || "")
  );
  if (!account)
    return response
      .status(401)
      .json({ error: "Invalid teacher ID or password." });
  const session = createSession(account.teacher_id);
  setSessionCookie(response, session.token);
  response.json({ teacher: publicTeacher(account) });
});

app.post("/api/auth/logout", (request, response) => {
  deleteSession(cookieValue(request, SESSION_COOKIE));
  clearSessionCookie(response);
  response.json({ success: true });
});

app.post("/api/auth/change-password", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const updated = changeTeacherPassword(
      teacher.teacher_id,
      String(request.body.current_password || ""),
      String(request.body.new_password || "")
    );
    response.json({ teacher: publicTeacher(updated) });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to change password.",
    });
  }
});

app.get("/api/teachers", (request, response) => {
  if (!requireAdmin(request, response)) return;
  response.json({ teachers: listPublicTeachers() });
});

app.get("/api/default", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const policy = {
    ...defaultPolicyProfile(),
    owner_teacher_id: teacher.teacher_id,
    owner_teacher_display_name: teacher.display_name,
    department_id: teacher.department_id,
    department_name: teacher.department_name,
    teacher_label: teacher.display_name,
  };
  response.json({
    input: {
      ...defaultTeacherConsoleInput,
      policy,
      reviewer_ref: teacher.teacher_id,
    },
    policy,
  });
});

app.get("/api/policies", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  response.json({
    policies: policiesVisibleTo(
      listPolicies(),
      teacher.teacher_id,
      teacher.role
    ),
  });
});

app.get("/api/policies/:id", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const policy = getPolicy(request.params.id);
  if (!policy || !canAccessPolicy(teacher, policy))
    return response.status(404).json({ error: "Policy profile not found." });
  response.json({ policy });
});

app.post("/api/policies", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const existing = request.body.profile_id
      ? getPolicy(String(request.body.profile_id))
      : null;
    if (existing && !canAccessPolicy(teacher, existing))
      return response
        .status(409)
        .json({ error: "Policy ID is already in use." });
    const policy = savePolicy({
      ...request.body,
      owner_teacher_id: existing?.owner_teacher_id || teacher.teacher_id,
      owner_teacher_display_name:
        existing?.owner_teacher_display_name || teacher.display_name,
      teacher_label: existing?.teacher_label || teacher.display_name,
    });
    response.status(201).json({ policy });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Invalid policy profile.",
    });
  }
});

app.post("/api/generate", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const input = request.body as TeacherConsoleInput;
    const policy = getPolicy(input.policy?.profile_id || "");
    if (!policy || !canAccessPolicy(teacher, policy))
      return response.status(404).json({ error: "Policy profile not found." });
    response.json(buildTeacherConsoleResult({ ...input, policy }));
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Invalid teacher input.",
    });
  }
});

app.post("/api/verify", (request, response) => {
  if (!requireTeacher(request, response)) return;
  try {
    const body = request.body as {
      receipt: GradeReceiptV015;
      rule: TeacherRuleDocumentV015;
      sidecar: HumanReviewSidecarV015;
    };
    response.json(
      verifyTeacherConsoleArtifacts(body.receipt, body.rule, body.sidecar)
    );
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Invalid verification input.",
    });
  }
});

app.get("/api/gradebooks", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const filters = filtersFromQuery(request);
  const visible = gradebooksVisibleTo(
    listGradebooks(),
    teacher.teacher_id,
    teacher.role
  );
  response.json({ gradebooks: searchGradebooks(visible, filters) });
});

app.post("/api/gradebooks/demo", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const policy = savePolicy(buildDemoPolicy(teacher));
    const demoGradebook = buildDemoGradebook(teacher);
    const existing = getGradebook(demoGradebook.profile.gradebook_id);
    const gradebook =
      existing &&
      canAccessGradebook(existing.profile, teacher.teacher_id, teacher.role)
        ? existing
        : saveGradebook(demoGradebook);
    response.status(201).json({ policy, gradebook });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to create demo class.",
    });
  }
});

app.get("/api/gradebooks/:id", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const gradebook = requireGradebookForTeacher(request, response, teacher);
  if (!gradebook) return;
  response.json({ gradebook });
});

app.get("/api/gradebooks/:id/export", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const gradebook = requireGradebookForTeacher(request, response, teacher);
  if (!gradebook) return;
  response.setHeader("Content-Type", "text/csv; charset=utf-8");
  response.setHeader(
    "Content-Disposition",
    `attachment; filename="${gradebook.profile.gradebook_id}.csv"`
  );
  response.send(gradebookToCsv(gradebook));
});

app.post("/api/gradebooks/parse-roster", (request, response) => {
  if (!requireTeacher(request, response)) return;
  response.json({ roster: parseRosterPaste(String(request.body?.text || "")) });
});

app.post("/api/gradebooks", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebook = request.body as Gradebook;
    const existing = gradebook.profile?.gradebook_id
      ? getGradebook(String(gradebook.profile.gradebook_id))
      : null;
    if (
      existing &&
      !canAccessGradebook(existing.profile, teacher.teacher_id, teacher.role)
    )
      return response
        .status(409)
        .json({ error: "Gradebook ID is already in use." });
    const policy = getPolicy(
      String(gradebook.profile?.policy_profile_id || "")
    );
    if (!policy || !canAccessPolicy(teacher, policy))
      return response.status(404).json({ error: "Policy profile not found." });
    const stamped = stampGradebookOwnership(gradebook, teacher, existing);
    const saved = saveGradebookWithLedger(
      {
        ...stamped,
        rows: (stamped.rows || []).map(row =>
          calculateGradebookRow(row, stamped.components || [])
        ),
      },
      teacher,
      STORE_ROOT,
      "gradebook_saved"
    );
    response.status(201).json({ gradebook: saved });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to save gradebook.",
    });
  }
});

app.post("/api/gradebooks/:id/roster", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebook = requireGradebookForTeacher(request, response, teacher);
    if (!gradebook) return;
    const roster = Array.isArray(request.body?.roster)
      ? request.body.roster
      : parseRosterPaste(String(request.body?.text || ""));
    const saved = saveGradebookWithLedger(
      stampGradebookOwnership(
        {
          ...gradebook,
          roster,
        },
        teacher,
        gradebook
      ),
      teacher,
      STORE_ROOT,
      "roster_updated"
    );
    response.status(201).json({ gradebook: saved });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to update roster.",
    });
  }
});

app.post("/api/gradebooks/:id/components", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebook = requireGradebookForTeacher(request, response, teacher);
    if (!gradebook) return;
    const saved = saveGradebookWithLedger(
      stampGradebookOwnership(
        {
          ...gradebook,
          components: Array.isArray(request.body?.components)
            ? request.body.components
            : gradebook.components,
        },
        teacher,
        gradebook
      ),
      teacher,
      STORE_ROOT,
      "components_updated"
    );
    response.status(201).json({ gradebook: saved });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to update components.",
    });
  }
});

app.post("/api/gradebooks/:id/scores", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebook = requireGradebookForTeacher(request, response, teacher);
    if (!gradebook) return;
    const parsed = request.body?.csv
      ? parseScorePaste(String(request.body.csv), gradebook)
      : null;
    const rows = parsed
      ? parsed.rows
      : Array.isArray(request.body?.rows)
        ? request.body.rows
        : gradebook.rows;
    const saved = saveGradebookWithLedger(
      stampGradebookOwnership(
        {
          ...gradebook,
          rows: rows.map(row =>
            calculateGradebookRow(row, gradebook.components)
          ),
        },
        teacher,
        gradebook
      ),
      teacher,
      STORE_ROOT,
      request.body?.csv ? "score_csv_imported" : "scores_updated"
    );
    response.status(201).json({
      gradebook: saved,
      unknown_student_refs: parsed?.unknown_student_refs || [],
      unknown_component_names: parsed?.unknown_component_names || [],
    });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to update scores.",
    });
  }
});

app.post("/api/gradebooks/:id/finalize", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebook = requireGradebookForTeacher(request, response, teacher);
    if (!gradebook) return;
    const finalization = finalizeGradebook(gradebook, teacher);
    response.status(201).json({
      finalization,
      status: gradebookFinalizationStatus(gradebook),
    });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to finalize gradebook.",
    });
  }
});

app.get("/api/gradebooks/:id/finalization-status", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const gradebook = requireGradebookForTeacher(request, response, teacher);
  if (!gradebook) return;
  response.json(
    gradebookFinalizationStatus(
      gradebook,
      STORE_ROOT,
      typeof request.query.external_checkpoint_hash === "string"
        ? request.query.external_checkpoint_hash
        : undefined
    )
  );
});

app.get("/api/gradebooks/:id/ledger-status", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const gradebook = requireGradebookForTeacher(request, response, teacher);
  if (!gradebook) return;
  response.json(verifyGradebookLedgerChain(gradebook.profile.gradebook_id));
});

app.get("/api/gradebooks/:id/evidence-pack", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const gradebook = requireGradebookForTeacher(request, response, teacher);
  if (!gradebook) return;
  const pack = buildGradebookEvidencePack(
    gradebook,
    STORE_ROOT,
    typeof request.query.external_checkpoint_hash === "string"
      ? request.query.external_checkpoint_hash
      : undefined
  );
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader(
    "Content-Disposition",
    `attachment; filename="novara-evidence-pack-${gradebook.profile.gradebook_id}.json"`
  );
  response.send(`${JSON.stringify(pack, null, 2)}\n`);
});

function generateGradebookRecord(
  request: Request,
  response: Response,
  teacher: TeacherAccount
): void {
  try {
    const gradebook = requireGradebookForTeacher(request, response, teacher);
    if (!gradebook) return;
    const policy = getPolicy(gradebook.profile.policy_profile_id);
    if (!policy || !canAccessPolicy(teacher, policy)) {
      response.status(404).json({ error: "Policy profile not found." });
      return;
    }
    const studentRef = request.params.student_ref || request.params.studentRef;
    const row = gradebook.rows.find(
      candidate => candidate.student_ref === studentRef
    );
    if (!row) {
      response.status(404).json({ error: "Student row not found." });
      return;
    }
    const input = gradebookRowToTeacherInput(
      gradebook,
      row,
      policy,
      teacher.teacher_id
    );
    const result = buildTeacherConsoleResult(input);
    const language =
      request.body?.language === "en" || request.body?.language === "zh-TW"
        ? request.body.language
        : "ja";
    const record = saveRecord(
      result,
      verificationLabel(language, result.verification.result),
      STORE_ROOT,
      { teacher_id: teacher.teacher_id, display_name: teacher.display_name },
      gradebookMetadata(gradebook, row)
    );
    const updatedGradebook = linkGradebookRecord(
      gradebook,
      row.student_ref,
      record,
      STORE_ROOT,
      teacher
    );
    response.status(201).json({ result, record, gradebook: updatedGradebook });
  } catch (error) {
    response.status(400).json({
      error:
        error instanceof Error
          ? error.message
          : "Unable to generate gradebook receipt.",
    });
  }
}

app.post(
  "/api/gradebooks/:id/generate-record/:student_ref",
  (request, response) => {
    const teacher = requireTeacher(request, response);
    if (!teacher) return;
    generateGradebookRecord(request, response, teacher);
  }
);

app.post("/api/gradebooks/:id/receipt/:studentRef", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  generateGradebookRecord(request, response, teacher);
});

app.post("/api/records", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const body = request.body as {
      result: TeacherConsoleResult;
      language?: ConsoleLanguage;
    };
    const policy = getPolicy(body.result.policy?.profile_id || "");
    if (!policy || !canAccessPolicy(teacher, policy))
      return response.status(404).json({ error: "Policy profile not found." });
    body.result.policy = policy;
    const language =
      body.language === "en" || body.language === "zh-TW"
        ? body.language
        : "ja";
    const label = verificationLabel(
      language,
      body.result?.verification?.result || "UNVERIFIABLE"
    );
    response.status(201).json({
      record: saveRecord(body.result, label, STORE_ROOT, {
        teacher_id: teacher.teacher_id,
        display_name: teacher.display_name,
      }),
    });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to save record.",
    });
  }
});

app.get("/api/records", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const filters = Object.fromEntries(
    Object.entries(request.query).map(([key, value]) => [
      key,
      typeof value === "string" ? value : undefined,
    ])
  );
  const visible = recordsVisibleTo(
    readRecordIndex(),
    teacher.teacher_id,
    teacher.role
  );
  response.json({ records: searchRecords(visible, filters) });
});

app.get("/api/records/export", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  response.setHeader(
    "Content-Disposition",
    'attachment; filename="teacher-console-records-index.json"'
  );
  response.json(
    recordsVisibleTo(readRecordIndex(), teacher.teacher_id, teacher.role)
  );
});

app.get("/api/records/:id", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  const record = getRecord(request.params.id);
  if (
    !record ||
    !recordsVisibleTo([record], teacher.teacher_id, teacher.role).length
  )
    return response.status(404).json({ error: "Record not found." });
  response.json({ record });
});

app.get("/api/records/:id/artifacts/:kind", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const record = getRecord(request.params.id);
    if (
      !record ||
      !recordsVisibleTo([record], teacher.teacher_id, teacher.role).length
    )
      return response.status(404).json({ error: "Record not found." });
    response.download(artifactPath(record, request.params.kind));
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Unknown artifact.",
    });
  }
});

app.get("/api/feedback", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  response.json({
    feedback: feedbackVisibleTo(
      listTeacherFeedback(),
      teacher.teacher_id,
      teacher.role
    ),
  });
});

app.post("/api/feedback", (request, response) => {
  const teacher = requireTeacher(request, response);
  if (!teacher) return;
  try {
    const gradebookId = String(request.body?.gradebook_id || "");
    const feedback = saveTeacherFeedback({
      teacher_id: teacher.teacher_id,
      teacher_display_name: teacher.display_name,
      gradebook_id: gradebookId || undefined,
      answers: request.body?.answers || {},
    });
    response.status(201).json({ feedback });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Unable to save feedback.",
    });
  }
});

app.listen(port, host, () => {
  console.log("Novara Grade Ledger v0.1.9 Teacher Console");
  console.log(`Open http://${host}:${port}`);
  console.log(`Loopback only. Data is stored under ${STORE_ROOT}.`);
});
