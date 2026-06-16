import { readFileSync } from "fs";
import { generateGradeLedgerDemoV015 } from "./generate-grade-ledger-v0-1-5-demo";
import { verifyFilesV015 } from "./verify-grade-ledger-v0-1-5";
import {
  buildTeacherConsoleResult,
  buildStudentSummaryV017,
  autoGeneratePolicyIds,
  defaultTeacherConsoleInput,
  defaultPolicyProfile,
  policyProfileToRule,
  verifyTeacherConsoleArtifacts,
} from "../apps/grade-ledger-teacher-console/gradeConsole";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import {
  listPolicies,
  policiesVisibleTo,
  readRecordIndex,
  recordsVisibleTo,
  savePolicy,
  saveRecord,
  searchRecords,
} from "../apps/grade-ledger-teacher-console/localStore";
import {
  calculateGradebookRow,
  gradeComponentWeightTotal,
  gradebookMetadata,
  gradebookRowToTeacherInput,
  gradebookToCsv,
  linkGradebookRecord,
  listGradebooks,
  parseScorePaste,
  parseRosterPaste,
  remainingWeight,
  requiredRemainingScore,
  saveGradebook,
  searchGradebooks,
  type Gradebook,
} from "../apps/grade-ledger-teacher-console/gradebookStore";
import {
  ARTIFACT_LABELS,
  INITIAL_VERIFICATION_COPY,
  verificationLabel,
} from "../apps/grade-ledger-teacher-console/consoleI18n";
import {
  authenticateTeacher,
  createSession,
  createTeacherAccount,
  getSessionTeacher,
  listPublicTeachers,
  setupAdmin,
} from "../apps/grade-ledger-teacher-console/authStore";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const output = generateGradeLedgerDemoV015("out/grade-ledger-v0-1-5-test");
const valid = verifyFilesV015(output.validReceipt, output.validSidecar);
const tamperedReceipt = verifyFilesV015(
  output.tamperedReceipt,
  output.validSidecar
);
const tamperedSidecar = verifyFilesV015(
  output.validReceipt,
  output.tamperedSidecar
);

assert(valid.result === "MATCH", "valid receipt and sidecar must MATCH");
assert(tamperedReceipt.result === "MISMATCH", "tampered receipt must MISMATCH");
assert(
  tamperedReceipt.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "tampered receipt must fail its digest"
);
assert(
  tamperedReceipt.fail_codes.includes("FAIL_TOTAL_MISMATCH"),
  "tampered total must fail recomputation"
);
assert(tamperedSidecar.result === "MISMATCH", "tampered sidecar must MISMATCH");
assert(
  tamperedSidecar.fail_codes.includes("FAIL_SIDECAR_DIGEST_MISMATCH"),
  "tampered sidecar must fail its digest"
);
assert(
  readFileSync(
    "out/grade-ledger-v0-1-5-test/summaries/STUDENT_B.txt",
    "utf8"
  ).includes("Verifier result: MATCH"),
  "summary must include verifier result"
);

const consoleResult = buildTeacherConsoleResult(defaultTeacherConsoleInput);
assert(
  consoleResult.summary.base_score === "80.00",
  "teacher console sample base score must be 80.00"
);
assert(
  consoleResult.summary.late_penalty === "-4.00",
  "teacher console sample late penalty must be -4.00"
);
assert(
  consoleResult.summary.manual_adjustment === "3.00",
  "teacher console sample adjustment must be 3.00"
);
assert(
  consoleResult.summary.final_total === "79.00",
  "teacher console sample final total must be 79.00"
);
assert(
  consoleResult.summary.letter_grade === "B",
  "teacher console sample letter grade must be B"
);
assert(
  consoleResult.verification.result === "MATCH",
  "teacher console sample must MATCH"
);
const attendanceExceeded = buildTeacherConsoleResult({
  ...defaultTeacherConsoleInput,
  absent_classes: 6,
});
assert(
  attendanceExceeded.attendance.threshold_exceeded === true &&
    attendanceExceeded.attendance.teacher_review_required === true &&
    attendanceExceeded.attendance.action_when_exceeded === "REVIEW_REQUIRED" &&
    attendanceExceeded.attendance.message ===
      "欠席条件により先生確認が必要です。",
  "attendance threshold metadata must require teacher review without claiming failure"
);
assert(
  buildStudentSummaryV017(
    consoleResult.receipt,
    consoleResult.rule,
    consoleResult.sidecar
  ).includes("This is a calculation record, not a certificate."),
  "student summary must include the fixed disclaimer"
);

const profile = defaultPolicyProfile();
const serializedProfile = JSON.parse(JSON.stringify(profile));
assert(
  policyProfileToRule(serializedProfile).grading_items.length === 4,
  "policy profile must serialize and map to the existing teacher rule model"
);
const generatedIds = autoGeneratePolicyIds({
  owner_teacher_id: "teacher-physics",
  academic_year: "2026",
  department_id: "SCI",
  course_name: "Physics",
  class_group: "2A",
  assignment_name: "Lab Report 1",
  policy_version: "0.1.9",
});
assert(
  generatedIds.course_id === "2026-SCI-PHYSICS" &&
    generatedIds.assignment_id === "LAB-REPORT-1" &&
    generatedIds.profile_id.includes("2A"),
  "teacher-visible fields must generate stable technical IDs"
);
assert(
  INITIAL_VERIFICATION_COPY.ja.label === "未生成" &&
    INITIAL_VERIFICATION_COPY.ja.note === "まだReceiptは作成されていません。",
  "initial verification copy must not claim UNVERIFIABLE"
);
assert(
  ARTIFACT_LABELS.ja.receipt === "計算証跡を保存" &&
    ARTIFACT_LABELS.en.review === "Save teacher review note" &&
    ARTIFACT_LABELS["zh-TW"].summary === "保存學生說明",
  "artifact actions must have localized teacher-facing labels"
);
assert(
  verificationLabel("ja", "MATCH") === "ルール一致を確認" &&
    verificationLabel("en", "MISMATCH") === "Rule inconsistency detected" &&
    verificationLabel("zh-TW", "UNVERIFIABLE") === "無法確認",
  "language verification labels must map without exposing raw status as primary copy"
);
const teacherConsoleAppSource = readFileSync(
  "apps/grade-ledger-teacher-console/public/app.js",
  "utf8"
);
assert(
  !teacherConsoleAppSource.includes("formObject(event.currentTarget)") &&
    !teacherConsoleAppSource.includes("event.currentTarget.reset()"),
  "async auth submit handlers must avoid using event.currentTarget after await"
);

const storeRoot = mkdtempSync(join(tmpdir(), "novara-teacher-console-"));
const adminPassword = "LocalAdmin-Password-01";
const teacherPassword = "LocalTeacher-Password-01";
const admin = setupAdmin(
  {
    teacher_id: "admin-local",
    display_name: "Local Administrator",
    department_id: "ADMIN",
    department_name: "Administration",
    password: adminPassword,
    must_change_password: false,
  },
  storeRoot
);
const teacher = createTeacherAccount(
  {
    teacher_id: "teacher-writing",
    display_name: "Writing Teacher",
    department_id: "HUM",
    department_name: "Humanities",
    role: "teacher",
    password: teacherPassword,
    must_change_password: true,
  },
  storeRoot
);
const teachersFile = readFileSync(
  join(storeRoot, "auth", "teachers.json"),
  "utf8"
);
assert(
  !teachersFile.includes(adminPassword) &&
    !teachersFile.includes(teacherPassword) &&
    teachersFile.includes("password_hash") &&
    teachersFile.includes("password_salt"),
  "teacher account storage must hash passwords without storing plaintext"
);
assert(
  authenticateTeacher(teacher.teacher_id, teacherPassword, storeRoot)
    ?.teacher_id === teacher.teacher_id &&
    authenticateTeacher(teacher.teacher_id, "incorrect-password", storeRoot) ===
      null,
  "teacher login must accept the correct password and reject an incorrect password"
);
const session = createSession(teacher.teacher_id, storeRoot);
assert(
  getSessionTeacher(session.token, storeRoot)?.teacher_id ===
    teacher.teacher_id &&
    !readFileSync(join(storeRoot, "auth", "sessions.json"), "utf8").includes(
      session.token
    ),
  "local sessions must resolve teachers without storing the raw token"
);
assert(
  listPublicTeachers(storeRoot).length === 2 &&
    listPublicTeachers(storeRoot).every(
      account => !("password_hash" in account) && !("password_salt" in account)
    ),
  "admin teacher listing must include all teachers without password material"
);
const ownedProfile = savePolicy(
  {
    ...profile,
    profile_id: "TEACHER-WRITING-POLICY",
    owner_teacher_id: teacher.teacher_id,
    owner_teacher_display_name: teacher.display_name,
  },
  storeRoot
);
savePolicy(
  {
    ...profile,
    profile_id: "ADMIN-POLICY",
    owner_teacher_id: admin.teacher_id,
    owner_teacher_display_name: admin.display_name,
  },
  storeRoot
);
assert(
  policiesVisibleTo(
    listPolicies(storeRoot),
    teacher.teacher_id,
    teacher.role
  ).every(policy => policy.owner_teacher_id === teacher.teacher_id) &&
    policiesVisibleTo(listPolicies(storeRoot), admin.teacher_id, admin.role)
      .length === 2,
  "teachers must see owned policies while admins can see all policies"
);
const ownedConsoleResult = buildTeacherConsoleResult({
  ...defaultTeacherConsoleInput,
  policy: ownedProfile,
});
const storedRecord = saveRecord(
  ownedConsoleResult,
  verificationLabel("en", ownedConsoleResult.verification.result),
  storeRoot,
  { teacher_id: teacher.teacher_id, display_name: teacher.display_name }
);
const adminConsoleResult = buildTeacherConsoleResult({
  ...defaultTeacherConsoleInput,
  policy: {
    ...profile,
    profile_id: "ADMIN-POLICY",
    owner_teacher_id: admin.teacher_id,
    owner_teacher_display_name: admin.display_name,
  },
  student_ref: "STUDENT-ADMIN",
});
saveRecord(
  adminConsoleResult,
  verificationLabel("en", adminConsoleResult.verification.result),
  storeRoot,
  { teacher_id: admin.teacher_id, display_name: admin.display_name }
);
assert(
  storedRecord.teacher_id === teacher.teacher_id &&
    storedRecord.teacher_display_name === teacher.display_name &&
    storedRecord.created_by_teacher_id === teacher.teacher_id &&
    storedRecord.last_modified_by_teacher_id === teacher.teacher_id,
  "saved records must retain authenticated teacher ownership"
);
assert(
  recordsVisibleTo(
    readRecordIndex(storeRoot),
    teacher.teacher_id,
    teacher.role
  ).every(record => record.teacher_id === teacher.teacher_id) &&
    recordsVisibleTo(readRecordIndex(storeRoot), admin.teacher_id, admin.role)
      .length === 2,
  "non-admin teachers must see only their records while admins see all records"
);
assert(
  storedRecord.academic_year === profile.academic_year &&
    storedRecord.grade_year === profile.grade_year &&
    storedRecord.department_id === profile.department_id &&
    storedRecord.class_group === profile.class_group,
  "saved records must include academic and class metadata"
);
assert(
  storedRecord.attendance?.absence_threshold_ratio === 1 / 3 &&
    storedRecord.attendance?.absent_classes === 2 &&
    storedRecord.attendance?.teacher_review_required === false,
  "saved records must retain attendance threshold metadata"
);
assert(
  JSON.parse(
    readFileSync(
      join(storeRoot, storedRecord.artifact_paths.local_metadata_path!),
      "utf8"
    )
  ).attendance.absent_classes === 2,
  "attendance facts must be written to local sidecar metadata"
);
const gradebookComponents = [
  {
    component_id: "ATTENDANCE",
    component_name: "Attendance",
    component_type: "attendance" as const,
    max_score: 100,
    weight: 10,
    status: "active" as const,
    due_label: "",
    event_label: "",
    teacher_note: "",
  },
  {
    component_id: "QUIZ-1",
    component_name: "Quiz 1",
    component_type: "quiz" as const,
    max_score: 100,
    weight: 30,
    status: "active" as const,
    due_label: "",
    event_label: "",
    teacher_note: "",
  },
  {
    component_id: "FINAL",
    component_name: "Final",
    component_type: "final" as const,
    max_score: 100,
    weight: 60,
    status: "unsubmitted" as const,
    due_label: "",
    event_label: "",
    teacher_note: "",
  },
];
assert(
  gradeComponentWeightTotal(gradebookComponents) === 100 &&
    gradeComponentWeightTotal([
      ...gradebookComponents,
      { ...gradebookComponents[0], component_id: "EXTRA", weight: 5 },
    ]) === 105,
  "grade component weight total must be calculated without rejecting non-100 totals"
);
const roster = parseRosterPaste(
  "student_ref,student_display_name\nA001,Student One\nA002,Student Two"
);
assert(
  roster.length === 2 &&
    roster[0].student_ref === "A001" &&
    roster[1].student_display_name === "Student Two",
  "roster paste parsing must accept student_ref,student_display_name lines"
);
const tabRoster = parseRosterPaste("A003\tStudent Three\nA004\tStudent Four");
assert(
  tabRoster.length === 2 &&
    tabRoster[0].student_ref === "A003" &&
    tabRoster[1].student_display_name === "Student Four",
  "roster paste parsing must accept tab-separated spreadsheet lines"
);
const calculatedGradebookRow = calculateGradebookRow(
  {
    student_ref: "A001",
    component_scores: [
      {
        component_id: "ATTENDANCE",
        raw_score: 100,
        max_score: 100,
        submitted: true,
        late_days: 0,
        teacher_note: "",
      },
      {
        component_id: "QUIZ-1",
        raw_score: 80,
        max_score: 100,
        submitted: true,
        late_days: 0,
        teacher_note: "",
      },
    ],
    attendance: { total_classes: 15, absent_classes: 1 },
    manual_adjustment: 1,
    current_score: 0,
    current_weight_completed: 0,
    projected_final_score_if_missing_zero: 0,
    verification_status: "not_generated",
  },
  gradebookComponents
);
assert(
  calculatedGradebookRow.current_score === 35 &&
    calculatedGradebookRow.current_weight_completed === 40 &&
    calculatedGradebookRow.projected_final_score_if_missing_zero === 35,
  "gradebook row current score, completed weight, and zero-missing projection must calculate"
);
assert(
  remainingWeight(calculatedGradebookRow) === 60,
  "gradebook row remaining weight must calculate from completed weight"
);
assert(
  requiredRemainingScore(63, 30, 80) === 56.67,
  "required remaining score helper must calculate target average"
);
const gradebook: Gradebook = saveGradebook(
  {
    profile: {
      gradebook_id: "GB-2026-HUM-A-WRITING",
      owner_teacher_id: teacher.teacher_id,
      owner_teacher_display_name: teacher.display_name,
      academic_year: "2026",
      grade_year: "1",
      department_id: "HUM",
      department_name: "Humanities",
      class_group: "A",
      class_label: "Year 1 Class A",
      course_id: ownedProfile.course_id,
      course_name: ownedProfile.course_name,
      subject_name: ownedProfile.subject_name,
      policy_profile_id: ownedProfile.profile_id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    components: gradebookComponents,
    roster,
    rows: [calculatedGradebookRow],
  },
  storeRoot
);
const scorePaste = parseScorePaste(
  "student_ref,attendance,quiz1,final\nA001,8,75,\nA002,9,90,88",
  gradebook
);
const a001ScorePasteRow = scorePaste.rows.find(
  row => row.student_ref === "A001"
)!;
const a001FinalScore = a001ScorePasteRow.component_scores.find(
  score => score.component_id === "FINAL"
)!;
assert(
  scorePaste.unknown_student_refs.length === 0 &&
    scorePaste.unknown_component_names.length === 0 &&
    a001FinalScore.raw_score === null &&
    a001FinalScore.submitted === false,
  "CSV score paste import must leave missing final exam blank and unsubmitted"
);
assert(
  gradebookToCsv({
    ...gradebook,
    rows: scorePaste.rows,
  }).includes("remaining_weight"),
  "gradebook CSV export must include score and progress columns"
);
assert(
  listGradebooks(storeRoot).length === 1 &&
    searchGradebooks(listGradebooks(storeRoot), {
      class_group: "A",
      student_ref: "A001",
      component_name: "Quiz",
    }).length === 1,
  "gradebook index search must filter by class, student, and component"
);
const gradebookReceiptResult = buildTeacherConsoleResult(
  gradebookRowToTeacherInput(
    gradebook,
    gradebook.rows[0],
    ownedProfile,
    teacher.teacher_id
  )
);
const gradebookRecord = saveRecord(
  gradebookReceiptResult,
  verificationLabel("en", gradebookReceiptResult.verification.result),
  storeRoot,
  { teacher_id: teacher.teacher_id, display_name: teacher.display_name },
  gradebookMetadata(gradebook, gradebook.rows[0])
);
const linkedGradebook = linkGradebookRecord(
  gradebook,
  gradebook.rows[0].student_ref,
  gradebookRecord,
  storeRoot
);
assert(
  linkedGradebook.rows[0].linked_record_id === gradebookRecord.record_id &&
    linkedGradebook.rows[0].verification_status === "receipt_generated",
  "generated gradebook row record must link record_id back to the row"
);
const gradebookLocalMetadata = JSON.parse(
  readFileSync(
    join(storeRoot, gradebookRecord.artifact_paths.local_metadata_path!),
    "utf8"
  )
);
assert(
  gradebookLocalMetadata.gradebook_components.length === 3 &&
    gradebookLocalMetadata.receipt_scope.includes("does not prove final grade"),
  "local metadata must include gradebook components and safe receipt scope"
);
assert(
  readRecordIndex(storeRoot).length === 3,
  "record save must create index.json"
);
assert(
  searchRecords(readRecordIndex(storeRoot), {
    student_ref: storedRecord.student_ref,
    course_id: storedRecord.course_id,
    assignment_id: storedRecord.assignment_id,
    computed_letter_grade: "B",
    verification_result: "MATCH",
  }).length === 1,
  "record index search must filter saved records"
);
assert(
  searchRecords(readRecordIndex(storeRoot), {
    student_ref: "A001",
    component_id: "FINAL",
    component_name: "Final",
  }).length === 1,
  "saved record search must find gradebook row receipts by student and component"
);
assert(
  searchRecords(readRecordIndex(storeRoot), { query: "not-present" }).length ===
    0,
  "record index search must reject non-matching free text"
);
rmSync(storeRoot, { recursive: true, force: true });

const consoleTamperedReceipt = JSON.parse(
  JSON.stringify(consoleResult.receipt)
);
consoleTamperedReceipt.computed_total = "99.00";
const consoleReceiptVerification = verifyTeacherConsoleArtifacts(
  consoleTamperedReceipt,
  consoleResult.rule,
  consoleResult.sidecar
);
assert(
  consoleReceiptVerification.result === "MISMATCH",
  "teacher console receipt tamper must MISMATCH"
);
assert(
  consoleReceiptVerification.fail_codes.includes(
    "FAIL_RECEIPT_DIGEST_MISMATCH"
  ),
  "teacher console receipt tamper must fail its digest"
);
assert(
  consoleReceiptVerification.fail_codes.includes("FAIL_TOTAL_MISMATCH"),
  "teacher console receipt tamper must fail total recomputation"
);

const consoleTamperedSidecar = JSON.parse(
  JSON.stringify(consoleResult.sidecar)
);
consoleTamperedSidecar.teacher_comment =
  "This teacher comment was altered after review.";
const consoleSidecarVerification = verifyTeacherConsoleArtifacts(
  consoleResult.receipt,
  consoleResult.rule,
  consoleTamperedSidecar
);
assert(
  consoleSidecarVerification.result === "MISMATCH",
  "teacher console sidecar tamper must MISMATCH"
);
assert(
  consoleSidecarVerification.fail_codes.includes(
    "FAIL_SIDECAR_DIGEST_MISMATCH"
  ),
  "teacher console sidecar tamper must fail its digest"
);

console.log("NOVARA GRADE LEDGER v0.1.5 DEMO TESTS");
console.log(`valid: ${valid.result}`);
console.log(
  `tampered receipt: ${tamperedReceipt.result} ${tamperedReceipt.fail_codes.join(",")}`
);
console.log(
  `tampered sidecar: ${tamperedSidecar.result} ${tamperedSidecar.fail_codes.join(",")}`
);
console.log(
  `teacher console valid: ${consoleResult.verification.result} ${consoleResult.summary.final_total} ${consoleResult.summary.letter_grade}`
);
console.log(
  `teacher console receipt tamper: ${consoleReceiptVerification.result} ${consoleReceiptVerification.fail_codes.join(",")}`
);
console.log(
  `teacher console sidecar tamper: ${consoleSidecarVerification.result} ${consoleSidecarVerification.fail_codes.join(",")}`
);
console.log("PASS: v0.1.5 portable demo checks passed");
