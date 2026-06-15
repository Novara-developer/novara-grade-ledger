import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import {
  buildGradeLedgerReceipt,
  type GradeLedgerInput
} from "../shared/gradeLedgerEngine";

function main() {
  const inputPath = process.argv[2] || "data/sample-grade-ledger.json";
  const raw = readFileSync(inputPath, "utf8");
  const input = JSON.parse(raw) as GradeLedgerInput;

  mkdirSync("out/grade-ledger", { recursive: true });

  const receipts = input.final_grades.map((record) => {
    const receipt = buildGradeLedgerReceipt(input, record.student_id);
    const outputPath = join("out/grade-ledger", receipt.decision_id + ".json");
    writeFileSync(outputPath, JSON.stringify(receipt, null, 2) + "\n", "utf8");

    return {
      student_id: record.student_id,
      decision_id: receipt.decision_id,
      result: receipt.verdict.result,
      fail_codes: receipt.verdict.fail_codes,
      output_path: outputPath
    };
  });

  console.log("NOVARA GRADE LEDGER VERIFIER");
  console.log("");
  for (const receipt of receipts) {
    console.log("Decision:", receipt.decision_id);
    console.log("Student:", receipt.student_id);
    console.log("Result:", receipt.result);
    console.log("Fail codes:", receipt.fail_codes.length === 0 ? "NONE" : receipt.fail_codes.join(", "));
    console.log("Output:", receipt.output_path);
    console.log("");
  }
}

main();
