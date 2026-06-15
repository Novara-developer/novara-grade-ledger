import { readFileSync } from "fs";
import {
  buildRuleTraceV015,
  parseRuleFactsCsvV015,
  parseTeacherRulesCsvV015,
  readTeacherRulesV015,
  type TeacherRule
} from "../shared/teacherRulesV015";
import type { GradeLedgerInput } from "../shared/gradeLedgerEngine";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}

function assertThrows(name: string, action: () => void, expectedMessage: string): void {
  try {
    action();
    assert(false, `${name} should fail`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    assert(message.includes(expectedMessage), `${name} should include "${expectedMessage}", got "${message}"`);
  }
}

const valid = readTeacherRulesV015();

assert(valid.rules.length === 4, "valid rules.csv should parse four rules");
assert(valid.facts.length === 6, "valid rule_facts.csv should parse six explicit facts");
assert(valid.rules[0].rule_type === "min_required", "rules should be sorted after base weighted_sum order");
assert(valid.rules[1].rule_type === "late_penalty", "late_penalty should follow min_required");
assert(valid.rules[2].rule_type === "manual_adjustment", "manual_adjustment should follow late_penalty");
assert(valid.rules[3].rule_type === "pass_threshold", "pass_threshold should follow manual_adjustment");

const manualAdjustmentRule = valid.rules.find((rule) => rule.rule_type === "manual_adjustment");
assert(!!manualAdjustmentRule, "manual_adjustment rule should exist");
assert(manualAdjustmentRule?.requires_review === true, "manual_adjustment must require review");
assert(manualAdjustmentRule?.value === undefined, "manual_adjustment value must not come from rules.csv");

const manualAdjustmentFact = valid.facts.find(
  (fact) => fact.student_id === "STUDENT_B" && fact.rule_id === manualAdjustmentRule?.rule_id
);
assert(!!manualAdjustmentFact, "manual_adjustment fact should exist");
assert(manualAdjustmentFact?.fact_name === "manual_adjustment_points", "manual_adjustment fact should carry adjustment points");
assert(manualAdjustmentFact?.fact_value === 3, "manual_adjustment fact should carry per-student adjustment value");
assert(
  manualAdjustmentFact?.teacher_reason === "Strong improvement confirmed by teacher.",
  "manual_adjustment fact should carry teacher-readable reason"
);
for (const studentId of ["STUDENT_A", "STUDENT_C"]) {
  const neutralManualAdjustmentFact = valid.facts.find(
    (fact) => fact.student_id === studentId && fact.rule_id === manualAdjustmentRule?.rule_id
  );
  assert(!!neutralManualAdjustmentFact, `${studentId} should have an explicit neutral manual_adjustment fact`);
  assert(
    neutralManualAdjustmentFact?.fact_value === 0,
    `${studentId} neutral manual_adjustment fact should carry zero adjustment points`
  );
  assert(
    neutralManualAdjustmentFact?.teacher_reason === "No manual adjustment recorded.",
    `${studentId} neutral manual_adjustment fact should carry teacher-readable reason`
  );
}

const baseRules = parseTeacherRulesCsvV015(readFileSync("data/teacher-starter-kit/rules.csv", "utf8"));

assertThrows(
  "unknown rule type",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R1,custom_formula,,60,,false,Unsupported formula.
`),
  "rule_type must be one of"
);

assertThrows(
  "missing min_required threshold",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R1,min_required,Content,,,true,Content review.
`),
  "threshold is missing"
);

assertThrows(
  "late_penalty missing value",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R2,late_penalty,,,,false,Late penalty policy.
`),
  "value is missing"
);

assertThrows(
  "manual_adjustment with value in rules.csv",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R3,manual_adjustment,,,3,true,Manual adjustment policy.
`),
  "value must be empty for manual_adjustment"
);

assertThrows(
  "manual_adjustment without review",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R3,manual_adjustment,,,,false,Manual adjustment policy.
`),
  "manual_adjustment must require review"
);

assertThrows(
  "missing teacher reason",
  () =>
    parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R4,pass_threshold,,60,,false,
`),
  "teacher_reason is missing"
);

assertThrows(
  "unknown rule id in facts",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R_UNKNOWN,days_late,1,
`,
      baseRules
    ),
  "rule_id R_UNKNOWN does not exist in rules.csv"
);

assertThrows(
  "invalid numeric fact",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R2,days_late,late,
`,
      baseRules
    ),
  "fact_value must be a number"
);

assertThrows(
  "negative days late",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R2,days_late,-1,
`,
      baseRules
    ),
  "days_late must be 0 or greater"
);

assertThrows(
  "manual adjustment missing reason",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R3,manual_adjustment_points,2,
`,
      baseRules
    ),
  "teacher_reason is required for manual_adjustment"
);

assertThrows(
  "wrong fact name",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R2,manual_adjustment_points,2,
`,
      baseRules
    ),
  "fact_name for late_penalty must be days_late"
);

assertThrows(
  "fact for pass threshold",
  () =>
    parseRuleFactsCsvV015(
      `
student_id,rule_id,fact_name,fact_value,teacher_reason
STUDENT_A,R4,pass_threshold,60,
`,
      baseRules
    ),
  "pass_threshold does not use rule_facts.csv rows"
);

const typedReceiptCheck: TeacherRule = valid.rules[0];
assert(typedReceiptCheck.rule_id.length > 0, "TeacherRule type should be usable by tests");

const traceInput: GradeLedgerInput = {
  course_rule: {
    course_id: "TRACE101",
    title: "Trace Test Course",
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
    },
    {
      student_id: "PASS_STUDENT",
      component_id: "content",
      raw_score: 90,
      max_score: 100
    },
    {
      student_id: "PASS_STUDENT",
      component_id: "exam",
      raw_score: 80,
      max_score: 100
    }
  ],
  final_grades: []
};

const traceRules = parseTeacherRulesCsvV015(`
rule_id,rule_type,component_name,threshold,value,requires_review,teacher_reason
R_PASS,pass_threshold,,60,,false,Final score must meet 60.
R_LATE,late_penalty,,,2,false,Two points per late day.
R_MIN,min_required,Content,60,,true,Content minimum must be met.
R_MANUAL,manual_adjustment,,,,true,Teacher adjustment requires review.
`);

const traceFacts = parseRuleFactsCsvV015(
  `
student_id,rule_id,fact_name,fact_value,teacher_reason
TRACE_STUDENT,R_LATE,days_late,2,
TRACE_STUDENT,R_MANUAL,manual_adjustment_points,3,Teacher reviewed participation evidence.
PASS_STUDENT,R_LATE,days_late,0,
PASS_STUDENT,R_MANUAL,manual_adjustment_points,0,No adjustment needed after review.
`,
  traceRules
);

const trace = buildRuleTraceV015(traceInput, traceRules, traceFacts, "TRACE_STUDENT");
const baseApplication = trace.rule_applications[0];
const minApplication = trace.rule_applications.find((application) => application.rule_id === "R_MIN");
const lateApplication = trace.rule_applications.find((application) => application.rule_id === "R_LATE");
const manualApplication = trace.rule_applications.find((application) => application.rule_id === "R_MANUAL");
const passApplication = trace.rule_applications.find((application) => application.rule_id === "R_PASS");
const letterApplication = trace.rule_applications.find((application) => application.rule_type === "final_letter_grade");

assert(trace.base_score === "66.00", "base weighted_sum trace should compute weighted score from input scores");
assert(baseApplication.rule_type === "base_weighted_sum", "first application should record base weighted_sum");
assert(baseApplication.before_score === "0.00", "base weighted_sum should start from 0.00");
assert(baseApplication.delta === "66.00", "base weighted_sum should record base score as delta");
assert(baseApplication.after_score === "66.00", "base weighted_sum should end at base score");

assert(!!lateApplication, "late_penalty application should exist");
assert(lateApplication?.before_score === "66.00", "late_penalty should see base score before penalty");
assert(lateApplication?.delta === "-4.00", "late_penalty should subtract days_late times rule value");
assert(lateApplication?.after_score === "62.00", "late_penalty should update score after penalty");
assert(lateApplication?.evidence_fact_used?.fact_name === "days_late", "late_penalty should record evidence fact name");
assert(lateApplication?.evidence_fact_used?.fact_value === "2.00", "late_penalty should record evidence fact value");

assertThrows(
  "missing days_late fact",
  () => buildRuleTraceV015(traceInput, traceRules, [], "TRACE_STUDENT"),
  "Missing days_late fact for student TRACE_STUDENT and rule R_LATE"
);

assert(!!manualApplication, "manual_adjustment application should exist");
assert(manualApplication?.before_score === "62.00", "manual_adjustment should apply after late_penalty");
assert(manualApplication?.delta === "3.00", "manual_adjustment should apply fact_value as delta");
assert(manualApplication?.after_score === "65.00", "manual_adjustment should update score");
assert(manualApplication?.teacher_judgment === true, "manual_adjustment should mark teacher_judgment true");
assert(manualApplication?.requires_review === true, "manual_adjustment should require review");
assert(
  manualApplication?.review_required_reason === "manual_adjustment",
  "manual_adjustment should record review_required_reason"
);
assert(
  manualApplication?.teacher_reason === "Teacher reviewed participation evidence.",
  "manual_adjustment should use teacher_reason from rule fact"
);

assert(!!minApplication, "min_required application should exist");
assert(minApplication?.verdict === "FAIL", "min_required below threshold should record FAIL");
assert(minApplication?.before_score === "66.00", "min_required should not change score before late_penalty");
assert(minApplication?.after_score === "66.00", "min_required should not change score in Phase 2");
assert(minApplication?.requires_review === true, "min_required FAIL should require review");
assert(minApplication?.review_required_reason === "min_required", "min_required FAIL should record review reason");

assert(!!passApplication, "pass_threshold application should exist");
assert(passApplication?.verdict === "PASS", "pass_threshold should record PASS based on final score");
assert(passApplication?.before_score === "65.00", "pass_threshold should use score after prior rules");
assert(passApplication?.after_score === "65.00", "pass_threshold should not change score");
assert(trace.final_pass_status === "PASS", "trace final pass status should match pass_threshold verdict");
assert(trace.final_score_before_letter === "65.00", "trace final score should include score-changing rules");
assert(trace.final_letter_grade === "D", "trace final letter grade should use final score");
assert(!!letterApplication, "final letter grade application should be recorded");

const failingPassTrace = buildRuleTraceV015(
  traceInput,
  traceRules,
  parseRuleFactsCsvV015(
    `
student_id,rule_id,fact_name,fact_value,teacher_reason
TRACE_STUDENT,R_LATE,days_late,5,
TRACE_STUDENT,R_MANUAL,manual_adjustment_points,0,No manual points after review.
`,
    traceRules
  ),
  "TRACE_STUDENT"
);
const failingPassApplication = failingPassTrace.rule_applications.find((application) => application.rule_id === "R_PASS");
assert(failingPassApplication?.verdict === "FAIL", "pass_threshold should record FAIL when final score is below threshold");
assert(failingPassTrace.final_pass_status === "FAIL", "trace final pass status should record FAIL");

console.log("NOVARA TEACHER RULES v0.1.5 TESTS");
console.log("");
console.log("Rules:", valid.rules.length);
console.log("Facts:", valid.facts.length);
console.log("");
console.log("PASS: all teacher rule parser and RuleTrace checks passed");
