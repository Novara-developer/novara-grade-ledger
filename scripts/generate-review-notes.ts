import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import {
  buildGradeLedgerReceipt,
  buildHumanReviewNote,
  type GradeLedgerInput,
  type GradeLedgerReceipt,
  type HumanReviewNoteInput
} from "../shared/gradeLedgerEngine";

function readReceiptOrBuild(input: GradeLedgerInput, studentId: string): GradeLedgerReceipt {
  const decisionId = "GRADE-" + input.course_rule.course_id + "-" + studentId;
  const receiptPath = join("out/grade-ledger", decisionId + ".json");

  if (existsSync(receiptPath)) {
    return JSON.parse(readFileSync(receiptPath, "utf8")) as GradeLedgerReceipt;
  }

  return buildGradeLedgerReceipt(input, studentId);
}

function reviewInputForStudent(studentId: string): HumanReviewNoteInput {
  if (studentId === "STUDENT001") {
    return {
      review_status: "NOT_REQUIRED",
      reviewer_role: "teacher_mock",
      reason_codes: [],
      review_summary: "Synthetic sample: computed and declared grade evidence match; no human review required."
    };
  }

  if (studentId === "STUDENT002") {
    return {
      review_status: "REVIEW_REQUIRED",
      reviewer_role: "teacher_mock",
      reason_codes: ["CALCULATION_MISMATCH", "LETTER_GRADE_MISMATCH"],
      review_summary: "Synthetic sample: declared total and letter grade should be reviewed against the computed evidence."
    };
  }

  return {
    review_status: "REVIEW_REQUIRED",
    reviewer_role: "teacher_mock",
    reason_codes: ["HUMAN_JUDGMENT_REQUIRED"],
    review_summary: "Synthetic sample: additional human review requested."
  };
}

function main() {
  const inputPath = process.argv[2] || "data/sample-grade-ledger.json";
  const input = JSON.parse(readFileSync(inputPath, "utf8")) as GradeLedgerInput;

  mkdirSync("out/grade-ledger", { recursive: true });

  const notes = input.final_grades.map((record) => {
    const receipt = readReceiptOrBuild(input, record.student_id);
    const note = buildHumanReviewNote(receipt, reviewInputForStudent(record.student_id));
    const outputPath = join("out/grade-ledger", note.decision_id + "-HUMAN-REVIEW-NOTE.json");

    writeFileSync(outputPath, JSON.stringify(note, null, 2) + "\n", "utf8");

    return {
      student_id: record.student_id,
      decision_id: note.decision_id,
      review_status: note.review_status,
      output_path: outputPath
    };
  });

  console.log("NOVARA HUMAN REVIEW NOTE GENERATOR");
  console.log("");
  for (const note of notes) {
    console.log("Decision:", note.decision_id);
    console.log("Student:", note.student_id);
    console.log("Review status:", note.review_status);
    console.log("Output:", note.output_path);
    console.log("");
  }
}

main();
