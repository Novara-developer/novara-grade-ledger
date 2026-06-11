import { readFileSync } from "fs";
import {
  parseRuleFactsCsvV015,
  parseTeacherRulesCsvV015,
  readTeacherRulesV015,
  type TeacherRule
} from "../shared/teacherRulesV015";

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
assert(valid.facts.length === 4, "valid rule_facts.csv should parse four facts");
assert(valid.rules[0].rule_type === "min_required", "rules should be sorted after base weighted_sum order");
assert(valid.rules[1].rule_type === "late_penalty", "late_penalty should follow min_required");
assert(valid.rules[2].rule_type === "manual_adjustment", "manual_adjustment should follow late_penalty");
assert(valid.rules[3].rule_type === "pass_threshold", "pass_threshold should follow manual_adjustment");

const manualAdjustmentRule = valid.rules.find((rule) => rule.rule_type === "manual_adjustment");
assert(!!manualAdjustmentRule, "manual_adjustment rule should exist");
assert(manualAdjustmentRule?.requires_review === true, "manual_adjustment must require review");
assert(manualAdjustmentRule?.value === undefined, "manual_adjustment value must not come from rules.csv");

const manualAdjustmentFact = valid.facts.find((fact) => fact.rule_id === manualAdjustmentRule?.rule_id);
assert(!!manualAdjustmentFact, "manual_adjustment fact should exist");
assert(manualAdjustmentFact?.fact_name === "manual_adjustment_points", "manual_adjustment fact should carry adjustment points");
assert(manualAdjustmentFact?.fact_value === 3, "manual_adjustment fact should carry per-student adjustment value");
assert(
  manualAdjustmentFact?.teacher_reason === "Strong improvement confirmed by teacher.",
  "manual_adjustment fact should carry teacher-readable reason"
);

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

console.log("NOVARA TEACHER RULES v0.1.5 TESTS");
console.log("");
console.log("Rules:", valid.rules.length);
console.log("Facts:", valid.facts.length);
console.log("");
console.log("PASS: all teacher rule parser checks passed");
