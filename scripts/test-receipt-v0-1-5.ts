import {
  buildGradeLedgerReceiptV015,
  verifyGradeLedgerReceiptV015,
  type GradeLedgerReceiptV015
} from "../shared/gradeLedgerReceiptV015";
import type { GradeLedgerInput } from "../shared/gradeLedgerEngine";
import { parseRuleFactsCsvV015, parseTeacherRulesCsvV015 } from "../shared/teacherRulesV015";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}

const input: GradeLedgerInput = {
  course_rule: {
    course_id: "TRACE101",
    title: "Trace Receipt Test Course",
    version: "v0.1.5-test",
    components: [
      {
        id: "content",
        name: "Content",
        weight: 60,
        required: true
      },
      {
        id: "exam",
        name: "Exam",
        weight: 40,
        required: true
      }
    ],
    grade_scale: {
      pass_threshold: 60,
      letter_boundaries: {
        A: 90,
        B: 80,
        C: 70,
        D: 60,
        F: 0
      }
    }
  },
  scores: [
    {
      student_id: "TRACE_STUDENT",
      component_id: "content",
      raw_score: 50,
      max_score: 100
    },
    {
      student_id: "TRACE_STUDENT",
      component_id: "exam",
      raw_score: 90,
      max_score: 100
    }
  ],
  final_grades: [
    {
      student_id: "TRACE_STUDENT",
      declared_total: 0,
      declared_letter_grade: "F",
      declared_pass_status: "FAIL"
    }
  ]
};

const rules = parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R_PASS,pass_threshold,,60,,false,Final score must meet 60.
R_LATE,late_penalty,,,2,false,Two points per late day.
R_MIN,min_required,Content,60,,true,Content minimum must be met.
R_MANUAL,manual_adjustment,,,,true,Teacher adjustment requires review.
`);

const facts = parseRuleFactsCsvV015(
  `
student_id,rule_id,fact_name,fact_value,teacher_reason
TRACE_STUDENT,R_LATE,days_late,2,
TRACE_STUDENT,R_MANUAL,manual_adjustment_points,3,Teacher reviewed participation evidence.
`,
  rules
);

function cloneReceipt(receipt: GradeLedgerReceiptV015): GradeLedgerReceiptV015 {
  return JSON.parse(JSON.stringify(receipt)) as GradeLedgerReceiptV015;
}

const receipt = buildGradeLedgerReceiptV015(input, "TRACE_STUDENT", rules, facts);
const matchResult = verifyGradeLedgerReceiptV015(receipt);

assert(receipt.schema_version === "0.1.5", "v0.1.5 receipt should carry schema_version 0.1.5");
assert(receipt.rule_trace_digest.startsWith("TD:RULE_TRACE:"), "v0.1.5 receipt should include rule_trace_digest");
assert(receipt.declared_result.declared_total === "65.00", "declared_total should come from RuleTrace");
assert(receipt.declared_result.declared_letter_grade === "D", "declared_letter_grade should come from RuleTrace");
assert(receipt.declared_result.declared_pass_status === "PASS", "declared_pass_status should come from RuleTrace");
assert(receipt.rule_trace.final_pass_status === "PASS", "RuleTrace should preserve final pass status");
assert(matchResult.result === "MATCH", "v0.1.5 receipt should verify as MATCH");
assert(matchResult.fail_codes.length === 0, "v0.1.5 MATCH receipt should have no fail codes");

const tamperedTrace = cloneReceipt(receipt);
tamperedTrace.rule_trace.final_score_before_letter = "66.00";
const tamperedTraceResult = verifyGradeLedgerReceiptV015(tamperedTrace);

assert(tamperedTraceResult.result === "MISMATCH", "RuleTrace mutation should verify as MISMATCH");
assert(
  tamperedTraceResult.fail_codes.includes("FAIL_RULE_TRACE_DIGEST_MISMATCH"),
  "RuleTrace mutation should include FAIL_RULE_TRACE_DIGEST_MISMATCH"
);
assert(
  tamperedTraceResult.fail_codes.includes("FAIL_RULE_TRACE_DECLARED_TOTAL_MISMATCH"),
  "RuleTrace mutation should include FAIL_RULE_TRACE_DECLARED_TOTAL_MISMATCH"
);
assert(
  tamperedTraceResult.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "RuleTrace mutation should include FAIL_RECEIPT_DIGEST_MISMATCH"
);
assert(
  tamperedTraceResult.fail_codes.includes("FAIL_RECEIPT_SIGNATURE_INVALID"),
  "RuleTrace mutation should include FAIL_RECEIPT_SIGNATURE_INVALID"
);

const tamperedDigest = cloneReceipt(receipt);
tamperedDigest.rule_trace_digest = "TD:RULE_TRACE:tampered";
const tamperedDigestResult = verifyGradeLedgerReceiptV015(tamperedDigest);

assert(tamperedDigestResult.result === "MISMATCH", "RuleTrace digest mutation should verify as MISMATCH");
assert(
  tamperedDigestResult.fail_codes.includes("FAIL_RULE_TRACE_DIGEST_MISMATCH"),
  "RuleTrace digest mutation should include FAIL_RULE_TRACE_DIGEST_MISMATCH"
);
assert(
  tamperedDigestResult.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "RuleTrace digest mutation should include FAIL_RECEIPT_DIGEST_MISMATCH"
);
assert(
  tamperedDigestResult.fail_codes.includes("FAIL_RECEIPT_SIGNATURE_INVALID"),
  "RuleTrace digest mutation should include FAIL_RECEIPT_SIGNATURE_INVALID"
);

const tamperedDeclaredLetter = cloneReceipt(receipt);
tamperedDeclaredLetter.declared_result.declared_letter_grade = "A";
const tamperedDeclaredLetterResult = verifyGradeLedgerReceiptV015(tamperedDeclaredLetter);

assert(
  tamperedDeclaredLetterResult.result === "MISMATCH",
  "Declared letter mutation should verify as MISMATCH"
);
assert(
  tamperedDeclaredLetterResult.fail_codes.includes("FAIL_RULE_TRACE_DECLARED_LETTER_GRADE_MISMATCH"),
  "Declared letter mutation should include FAIL_RULE_TRACE_DECLARED_LETTER_GRADE_MISMATCH"
);
assert(
  tamperedDeclaredLetterResult.fail_codes.includes("FAIL_RECEIPT_DIGEST_MISMATCH"),
  "Declared letter mutation should include FAIL_RECEIPT_DIGEST_MISMATCH"
);
assert(
  tamperedDeclaredLetterResult.fail_codes.includes("FAIL_RECEIPT_SIGNATURE_INVALID"),
  "Declared letter mutation should include FAIL_RECEIPT_SIGNATURE_INVALID"
);

console.log("NOVARA GRADE LEDGER RECEIPT v0.1.5 TESTS");
console.log("");
console.log("Receipt:", matchResult.result);
console.log("RuleTrace mutation:", tamperedTraceResult.result);
console.log("RuleTrace digest mutation:", tamperedDigestResult.result);
console.log("Declared letter mutation:", tamperedDeclaredLetterResult.result);
console.log("");
console.log("PASS: all v0.1.5 receipt checks passed");
