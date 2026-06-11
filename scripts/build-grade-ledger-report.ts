import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import {
  verifyHumanReviewNote,
  verifyGradeLedgerReceipt,
  type GradeLedgerReceipt,
  type HumanReviewNote
} from "../shared/gradeLedgerEngine";

type TamperReport = {
  file: string;
  decision_id: string;
  result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  receipt_digest: string;
};

type ReviewNoteReport = {
  review_status: string;
  review_required: boolean;
  verification_result: "MATCH" | "MISMATCH";
  fail_codes: string[];
  review_note_digest: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function readJsonReceipt(path: string): GradeLedgerReceipt {
  const raw = readFileSync(path, "utf8");
  return JSON.parse(raw) as GradeLedgerReceipt;
}

function readReceipts(): GradeLedgerReceipt[] {
  const dir = "out/grade-ledger";
  const files = readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .filter((file) => !file.includes("TAMPERED"))
    .filter((file) => !file.includes("HUMAN-REVIEW-NOTE"))
    .sort();

  return files.map((file) => readJsonReceipt(join(dir, file)));
}

function readReviewNoteReports(receipts: GradeLedgerReceipt[]): Map<string, ReviewNoteReport> {
  const dir = "out/grade-ledger";
  const receiptByDecisionId = new Map(receipts.map((receipt) => [receipt.decision_id, receipt]));
  const reports = new Map<string, ReviewNoteReport>();
  const files = readdirSync(dir)
    .filter((file) => file.endsWith("-HUMAN-REVIEW-NOTE.json"))
    .sort();

  for (const file of files) {
    const path = join(dir, file);
    const note = JSON.parse(readFileSync(path, "utf8")) as HumanReviewNote;
    const receipt = receiptByDecisionId.get(note.decision_id);

    if (!receipt) continue;

    const verification = verifyHumanReviewNote(note, receipt);
    reports.set(note.decision_id, {
      review_status: note.review_status,
      review_required: note.review_status !== "NOT_REQUIRED",
      verification_result: verification.result,
      fail_codes: verification.fail_codes,
      review_note_digest: verification.review_note_digest
    });
  }

  return reports;
}

function createTamperedReceiptIfNeeded(): string | null {
  const src = "out/grade-ledger/GRADE-ITM101-STUDENT002.json";
  const dst = "out/grade-ledger/GRADE-ITM101-STUDENT002-TAMPERED.json";

  if (!existsSync(src)) return null;

  const data = readJsonReceipt(src);

  for (const check of data.checks) {
    if (check.result === "FAIL") {
      check.result = "PASS";
      delete check.fail_code;
    }
  }

  data.verdict.result = "MATCH";
  data.verdict.fail_codes = [];

  writeFileSync(dst, JSON.stringify(data, null, 2) + "\n", "utf8");
  return dst;
}

function readTamperReports(): TamperReport[] {
  createTamperedReceiptIfNeeded();

  const dir = "out/grade-ledger";
  const files = readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .filter((file) => file.includes("TAMPERED"))
    .sort();

  return files.map((file) => {
    const path = join(dir, file);
    const receipt = readJsonReceipt(path);
    const verification = verifyGradeLedgerReceipt(receipt);

    return {
      file: path,
      decision_id: receipt.decision_id,
      result: verification.result,
      fail_codes: verification.fail_codes,
      receipt_digest: verification.receipt_digest
    };
  });
}

function badge(result: string): string {
  const className = result === "MATCH" ? "match" : "mismatch";
  return `<span class="badge ${className}">${escapeHtml(result)}</span>`;
}

function failCodes(codes: string[]): string {
  if (codes.length === 0) {
    return `<span class="none">NONE</span>`;
  }

  return codes
    .map((code) => `<code>${escapeHtml(code)}</code>`)
    .join(" ");
}

function receiptFailCodes(receipt: GradeLedgerReceipt): string {
  return failCodes(receipt.verdict.fail_codes);
}

function signatureSummary(receipt: GradeLedgerReceipt): string {
  return [
    `<p><strong>Schema:</strong> <code>${escapeHtml(receipt.schema_version)}</code></p>`,
    `<p><strong>Issuer:</strong> <code>${escapeHtml(receipt.issuer.issuer_id)}</code></p>`,
    `<p><strong>Issuer key:</strong> <code>${escapeHtml(receipt.issuer.issuer_key_id)}</code></p>`,
    `<p><strong>Policy of Record:</strong> <code>${escapeHtml(receipt.policy_of_record.verifier_build_id)}</code></p>`,
    `<p><strong>PoR digest:</strong> <code>${escapeHtml(receipt.por_digest)}</code></p>`,
    `<p><strong>Signature payload:</strong> <code>${escapeHtml(receipt.receipt_signature.signed_payload_digest)}</code></p>`
  ].join("");
}

function reviewNoteSummary(reviewNote: ReviewNoteReport | undefined): string {
  if (!reviewNote) {
    return `
      <h3>Human Review</h3>
      <p>Status: <span class="none">NO NOTE</span></p>
      <p>Required: <span class="none">UNKNOWN</span></p>
    `;
  }

  return `
    <h3>Human Review</h3>
    <p>Status: <code>${escapeHtml(reviewNote.review_status)}</code></p>
    <p>Required: ${escapeHtml(reviewNote.review_required ? "YES" : "NO")}</p>
    <p>Note verification: ${badge(reviewNote.verification_result)}</p>
    <p>Fail codes: ${failCodes(reviewNote.fail_codes)}</p>
  `;
}

function checks(receipt: GradeLedgerReceipt): string {
  return receipt.checks
    .map((check) => {
      const className = check.result === "PASS" ? "pass" : "fail";
      const failCode = check.fail_code ? `<code>${escapeHtml(check.fail_code)}</code>` : "";
      return `
        <tr>
          <td>${escapeHtml(check.check_id)}</td>
          <td>${escapeHtml(check.name)}</td>
          <td class="${className}">${escapeHtml(check.result)}</td>
          <td>${failCode}</td>
        </tr>
      `;
    })
    .join("");
}

function receiptCard(receipt: GradeLedgerReceipt, reviewNote: ReviewNoteReport | undefined): string {
  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2>${escapeHtml(receipt.decision_id)}</h2>
          <p>${escapeHtml(receipt.student_ref)}</p>
        </div>
        ${badge(receipt.verdict.result)}
      </div>

      <div class="grid">
        <div>
          <h3>Declared</h3>
          <p>Total: ${escapeHtml(receipt.declared_result.declared_total)}</p>
          <p>Letter: ${escapeHtml(receipt.declared_result.declared_letter_grade)}</p>
          <p>Status: ${escapeHtml(receipt.declared_result.declared_pass_status)}</p>
        </div>

        <div>
          <h3>Computed</h3>
          <p>Total: ${escapeHtml(receipt.computed_result.computed_total)}</p>
          <p>Letter: ${escapeHtml(receipt.computed_result.computed_letter_grade)}</p>
          <p>Status: ${escapeHtml(receipt.computed_result.computed_pass_status)}</p>
        </div>

        <div>
          <h3>Fail Codes</h3>
          <p>${receiptFailCodes(receipt)}</p>
        </div>

        <div>
          ${reviewNoteSummary(reviewNote)}
        </div>
      </div>

      <h3>Checks</h3>
      <table>
        <thead>
          <tr>
            <th>Check ID</th>
            <th>Name</th>
            <th>Result</th>
            <th>Fail Code</th>
          </tr>
        </thead>
        <tbody>
          ${checks(receipt)}
        </tbody>
      </table>

      <h3>Evidence</h3>
      <p><strong>Receipt digest:</strong> <code>${escapeHtml(receipt.transparency_log_inclusion.receipt_digest)}</code></p>
      <p><strong>Verifier output:</strong> <code>${escapeHtml(receipt.verifier_execution.output)}</code></p>
      <p><strong>Transparency log:</strong> <code>${escapeHtml(receipt.transparency_log_inclusion.log_id)}</code></p>
      ${signatureSummary(receipt)}
    </section>
  `;
}

function tamperCard(report: TamperReport): string {
  return `
    <section class="card tamper-card">
      <div class="card-header">
        <div>
          <h2>Tampered Receipt Detection</h2>
          <p>${escapeHtml(report.file)}</p>
        </div>
        ${badge(report.result)}
      </div>

      <div class="grid">
        <div>
          <h3>Decision</h3>
          <p>${escapeHtml(report.decision_id)}</p>
        </div>

        <div>
          <h3>Verifier Result</h3>
          <p>${escapeHtml(report.result)}</p>
        </div>

        <div>
          <h3>Detected Fail Codes</h3>
          <p>${failCodes(report.fail_codes)}</p>
        </div>
      </div>

      <h3>What this means</h3>
      <p>
        The stored receipt was modified after generation. Novara recomputed the evidence and detected that the stored verdict, fail codes, receipt digest, transparency-log reference, and local demo issuer signature no longer match the expected record.
      </p>

      <h3>Recomputed Receipt Digest</h3>
      <p><code>${escapeHtml(report.receipt_digest)}</code></p>
    </section>
  `;
}

function main() {
  mkdirSync("out/grade-ledger", { recursive: true });

  const receipts = readReceipts();
  const reviewNoteReports = readReviewNoteReports(receipts);
  const tamperReports = readTamperReports();

  const matchCount = receipts.filter((receipt) => receipt.verdict.result === "MATCH").length;
  const mismatchCount = receipts.filter((receipt) => receipt.verdict.result === "MISMATCH").length;
  const tamperDetectedCount = tamperReports.filter((report) => report.result === "MISMATCH").length;

  const html = `<!doctype html>
<html lang="en" translate="no" class="notranslate">
<head>
  <meta charset="utf-8">\n  <meta name="google" content="notranslate">\n  <meta name="google" content="notranslate">
  <title>Novara Grade Ledger Dashboard</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      margin: 40px;
      background: radial-gradient(circle at top left, rgba(37, 99, 235, 0.08), transparent 30rem), #f6f7f9;
      color: #111827;
    }

    h1 {
      margin-bottom: 8px;
      letter-spacing: -0.04em;
    }

    h2 {
      letter-spacing: -0.03em;
    }

    .summary {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin: 24px 0 36px;
    }

    .summary-box {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 18px;
      padding: 18px 22px;
      min-width: 140px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
    }

    .summary-box strong {
      display: block;
      font-size: 28px;
      margin-top: 8px;
    }

    .card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 24px;
      padding: 28px;
      margin: 24px 0;
      box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08);
    }

    .tamper-card {
      border: 2px solid #fecaca;
      background: linear-gradient(180deg, #ffffff 0%, #fffafa 100%);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }

    .card-header h2 {
      margin: 0;
    }

    .card-header p {
      color: #6b7280;
      margin: 8px 0 0;
      word-break: break-all;
    }

    .badge {
      padding: 9px 14px;
      border-radius: 999px;
      font-weight: 800;
      font-size: 13px;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }

    .match {
      background: #dcfce7;
      color: #166534;
    }

    .mismatch {
      background: #fee2e2;
      color: #991b1b;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }

    .grid div {
      background: #f9fafb;
      border: 1px solid #eef2f7;
      border-radius: 18px;
      padding: 18px;
      min-height: 112px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      margin-bottom: 20px;
    }

    th, td {
      text-align: left;
      padding: 10px;
      border-bottom: 1px solid #e5e7eb;
      vertical-align: top;
    }

    th {
      color: #374151;
      background: #f9fafb;
    }

    .pass {
      color: #166534;
      font-weight: 700;
    }

    .fail {
      color: #991b1b;
      font-weight: 700;
    }

    code {
      background: #f3f4f6;
      padding: 4px 8px;
      border-radius: 8px;
      word-break: break-word;
      overflow-wrap: anywhere;
      display: inline-block;
      max-width: 100%;
      margin: 3px 4px 3px 0;
      font-size: 12px;
      line-height: 1.5;
    }

    .none {
      color: #6b7280;
    }
  </style>
</head>
<body>
  <h1>Novara Grade Ledger Dashboard</h1>
  <p>Decision-level grading receipts with MATCH, MISMATCH, and tamper detection. This report verifies whether declared grades match the computed evidence record.</p>

  <div class="summary">
    <div class="summary-box">
      Receipts
      <strong>${receipts.length}</strong>
    </div>
    <div class="summary-box">
      MATCH
      <strong>${matchCount}</strong>
    </div>
    <div class="summary-box">
      MISMATCH
      <strong>${mismatchCount}</strong>
    </div>
    <div class="summary-box">
      Tamper Detected
      <strong>${tamperDetectedCount}</strong>
    </div>
  </div>

  <h1>Tamper Detection</h1>
  ${tamperReports.map(tamperCard).join("\n")}

  <h1>Grade Receipts</h1>
  ${receipts.map((receipt) => receiptCard(receipt, reviewNoteReports.get(receipt.decision_id))).join("\n")}
</body>
</html>`;

  const outputPath = "out/grade-ledger/report.html";
  writeFileSync(outputPath, html, "utf8");

  console.log("NOVARA GRADE LEDGER REPORT");
  console.log("");
  console.log("Receipts:", receipts.length);
  console.log("MATCH:", matchCount);
  console.log("MISMATCH:", mismatchCount);
  console.log("Tamper detected:", tamperDetectedCount);
  console.log("Output:", outputPath);
}

main();
