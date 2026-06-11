import { existsSync, readdirSync, readFileSync } from "fs";
import { basename } from "path";
import {
  verifyGradeLedgerReceipt,
  verifyHumanReviewNote,
  type GradeLedgerReceipt,
  type HumanReviewNote
} from "../shared/gradeLedgerEngine";
import { runTeacherStarterKit, type TeacherStarterKitResult } from "./teacher-starter-kit";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function assertNoRawStudentIdsInPublicOutputs(result: TeacherStarterKitResult): void {
  const rawStudentIds = result.input.final_grades.map((record) => record.student_id);
  const demoPackFiles = readdirSync(result.demoPackPath).sort();
  const teacherReadyFiles = readdirSync(result.teacherReadyPath).sort();
  const publicFiles = [
    result.publicIndexPath,
    result.teacherSummaryPath,
    result.japaneseMessagesPath,
    result.traditionalChineseMessagesPath,
    result.teacherReadyReadmePath
  ];

  for (const rawStudentId of rawStudentIds) {
    for (const fileName of demoPackFiles) {
      assert(!fileName.includes(rawStudentId), `demo-pack filename should not include raw student id ${rawStudentId}`);
    }

    for (const fileName of teacherReadyFiles) {
      assert(!fileName.includes(rawStudentId), `teacher-ready filename should not include raw student id ${rawStudentId}`);
    }

    for (const path of publicFiles) {
      const content = readFileSync(path, "utf8");
      assert(!content.includes(rawStudentId), `${path} should not include raw student id ${rawStudentId}`);
    }
  }
}

function assertGeneratedOutputs(result: TeacherStarterKitResult, expectedWeightMode: TeacherStarterKitResult["weightMode"]): void {
  assert(result.input.course_rule.components.length === 4, "starter kit should produce four components");
  assert(result.input.final_grades.length === 3, "starter kit should produce three final grades");
  assert(result.outputs.length === 3, "starter kit should produce three student output sets");
  assert(result.weightMode === expectedWeightMode, `weight mode should be ${expectedWeightMode}`);

  assert(existsSync(result.teacherSummaryPath), "teacher_summary.html should exist");
  assert(existsSync(result.japaneseMessagesPath), "student_messages_ja.txt should exist");
  assert(existsSync(result.traditionalChineseMessagesPath), "student_messages_zh-TW.txt should exist");
  assert(existsSync(result.teacherReadyReadmePath), "teacher-ready README.txt should exist");

  const teacherSummary = readFileSync(result.teacherSummaryPath, "utf8");
  const japaneseMessages = readFileSync(result.japaneseMessagesPath, "utf8");
  const traditionalChineseMessages = readFileSync(result.traditionalChineseMessagesPath, "utf8");
  const readme = readFileSync(result.teacherReadyReadmePath, "utf8");

  assert(teacherSummary.includes("Short Essay Assignment"), "teacher summary should show assignment title");
  assert(teacherSummary.includes("Students: 3"), "teacher summary should show student count");
  assert(teacherSummary.includes("Calculation questions -> receipt."), "teacher summary should show calculation guidance");
  assert(teacherSummary.includes("Teacher judgment questions -> teacher."), "teacher summary should show teacher guidance");
  assert(japaneseMessages.includes("あなたの点数は85点です。"), "Japanese messages should include deterministic score text");
  assert(japaneseMessages.includes("Novaraは先生の判断を置き換えるものではありません。"), "Japanese messages should include teacher judgment limit");
  assert(traditionalChineseMessages.includes("你的分數是85分。"), "Traditional Chinese messages should include deterministic score text");
  assert(traditionalChineseMessages.includes("Novara不取代老師的判斷。"), "Traditional Chinese messages should include teacher judgment limit");
  assert(readme.includes("Open first:"), "README should tell the teacher what to open first");
  assert(readme.includes("teacher_summary.html"), "README should point to teacher_summary.html");

  for (const output of result.outputs) {
    const receipt = readJson<GradeLedgerReceipt>(output.receiptPath);
    const reviewNote = readJson<HumanReviewNote>(output.reviewNotePath);
    const receiptVerification = verifyGradeLedgerReceipt(receipt);
    const reviewVerification = verifyHumanReviewNote(reviewNote, receipt);
    const explanation = readFileSync(output.explanationPath, "utf8");
    const demoReceipt = readJson<GradeLedgerReceipt>(output.demoReceiptPath);
    const demoReviewNote = readJson<HumanReviewNote>(output.demoReviewNotePath);

    assert(receiptVerification.result === "MATCH", `${output.alias} receipt should verify as MATCH`);
    assert(receiptVerification.fail_codes.length === 0, `${output.alias} receipt should have no fail codes`);
    assert(reviewVerification.result === "MATCH", `${output.alias} review note should verify as MATCH`);
    assert(reviewVerification.fail_codes.length === 0, `${output.alias} review note should have no fail codes`);
    assert(verifyGradeLedgerReceipt(demoReceipt).result === "MATCH", `${output.alias} demo receipt should verify as MATCH`);
    assert(verifyHumanReviewNote(demoReviewNote, demoReceipt).result === "MATCH", `${output.alias} demo review note should verify as MATCH`);
    assert(explanation.includes("Calculation can be checked in the receipt."), `${output.alias} explanation should be deterministic`);
    assert(basename(output.explanationPath) === `${output.alias}-explanation.txt`, `${output.alias} explanation filename should use alias`);
    assert(basename(output.demoReceiptPath) === `${output.alias}-receipt.json`, `${output.alias} demo receipt filename should use alias`);
    assert(
      basename(output.demoReviewNotePath) === `${output.alias}-human-review-note.json`,
      `${output.alias} demo review note filename should use alias`
    );
  }

  assert(
    result.outputs[0].explanationText.includes("Breakdown: content 34/40, structure 17/20, expression 16/20, submission 18/20."),
    "first student explanation should include deterministic component breakdown"
  );
  assert(
    result.outputs[0].reviewNote.review_summary === "Good content development; structure can be tightened.",
    "first non-empty teacher memo should be used as review summary"
  );
  assert(
    result.outputs[2].reviewNote.review_summary === "Teacher memo: no additional note provided.",
    "missing teacher memo should use deterministic default"
  );

  assertNoRawStudentIdsInPublicOutputs(result);
}

const assignmentResult = runTeacherStarterKit({
  assignmentPath: "data/teacher-starter-kit/assignment.csv",
  outDir: "out/teacher-starter-kit"
});
assertGeneratedOutputs(assignmentResult, "provided_by_assignment_csv");
assert(
  readFileSync(assignmentResult.teacherSummaryPath, "utf8").includes("Weights were provided by assignment.csv."),
  "teacher summary should disclose assignment.csv weights"
);

const twoFileResult = runTeacherStarterKit({
  assignmentPath: null,
  rubricPath: "data/teacher-starter-kit/rubric.csv",
  scoresPath: "data/teacher-starter-kit/scores.csv",
  outDir: "out/teacher-starter-kit-two-file-test"
});
assertGeneratedOutputs(twoFileResult, "provided_by_rubric_csv");
assert(
  readFileSync(twoFileResult.teacherSummaryPath, "utf8").includes("Weights were provided by rubric.csv."),
  "teacher summary should disclose rubric.csv weights"
);

console.log("NOVARA TEACHER STARTER KIT TESTS");
console.log("");
console.log("assignment.csv students:", assignmentResult.outputs.length);
console.log("two-file students:", twoFileResult.outputs.length);
console.log("Teacher-ready:", assignmentResult.teacherReadyPath);
console.log("Demo pack:", assignmentResult.demoPackPath);
console.log("");
console.log("PASS: all teacher starter kit checks passed");
