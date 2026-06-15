import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  buildTeacherConsoleResult,
  defaultPolicyProfile,
  defaultTeacherConsoleInput,
  verifyTeacherConsoleArtifacts,
  type TeacherConsoleInput,
  type TeacherConsoleResult,
} from "./gradeConsole";
import {
  artifactPath,
  getPolicy,
  getRecord,
  listPolicies,
  readRecordIndex,
  savePolicy,
  saveRecord,
  searchRecords,
} from "./localStore";
import { verificationLabel, type ConsoleLanguage } from "./consoleI18n";
import type {
  GradeReceiptV015,
  HumanReviewSidecarV015,
  TeacherRuleDocumentV015,
} from "../../shared/gradeLedgerDemoV015";

const host = "127.0.0.1";
const port = Number(process.env.PORT || 4175);
const publicDir = join(dirname(fileURLToPath(import.meta.url)), "public");
const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));
app.use(express.static(publicDir));

app.get("/api/default", (_request, response) => {
  response.json({
    input: defaultTeacherConsoleInput,
    policy: defaultPolicyProfile(),
  });
});

app.get("/api/policies", (_request, response) =>
  response.json({ policies: listPolicies() })
);

app.get("/api/policies/:id", (request, response) => {
  const policy = getPolicy(request.params.id);
  if (!policy)
    return response.status(404).json({ error: "Policy profile not found." });
  response.json({ policy });
});

app.post("/api/policies", (request, response) => {
  try {
    response.status(201).json({ policy: savePolicy(request.body) });
  } catch (error) {
    response
      .status(400)
      .json({
        error:
          error instanceof Error ? error.message : "Invalid policy profile.",
      });
  }
});

app.post("/api/generate", (request, response) => {
  try {
    response.json(
      buildTeacherConsoleResult(request.body as TeacherConsoleInput)
    );
  } catch (error) {
    response
      .status(400)
      .json({
        error:
          error instanceof Error ? error.message : "Invalid teacher input.",
      });
  }
});

app.post("/api/verify", (request, response) => {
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
    response
      .status(400)
      .json({
        error:
          error instanceof Error
            ? error.message
            : "Invalid verification input.",
      });
  }
});

app.post("/api/records", (request, response) => {
  try {
    const body = request.body as {
      result: TeacherConsoleResult;
      language?: ConsoleLanguage;
    };
    const language =
      body.language === "en" || body.language === "zh-TW"
        ? body.language
        : "ja";
    const label = verificationLabel(
      language,
      body.result?.verification?.result || "UNVERIFIABLE"
    );
    response.status(201).json({ record: saveRecord(body.result, label) });
  } catch (error) {
    response
      .status(400)
      .json({
        error:
          error instanceof Error ? error.message : "Unable to save record.",
      });
  }
});

app.get("/api/records", (request, response) => {
  const filters = Object.fromEntries(
    Object.entries(request.query).map(([key, value]) => [
      key,
      typeof value === "string" ? value : undefined,
    ])
  );
  response.json({ records: searchRecords(readRecordIndex(), filters) });
});

app.get("/api/records/export", (_request, response) => {
  response.setHeader(
    "Content-Disposition",
    'attachment; filename="teacher-console-records-index.json"'
  );
  response.json(readRecordIndex());
});

app.get("/api/records/:id", (request, response) => {
  const record = getRecord(request.params.id);
  if (!record) return response.status(404).json({ error: "Record not found." });
  response.json({ record });
});

app.get("/api/records/:id/artifacts/:kind", (request, response) => {
  try {
    const record = getRecord(request.params.id);
    if (!record)
      return response.status(404).json({ error: "Record not found." });
    response.download(artifactPath(record, request.params.kind));
  } catch (error) {
    response
      .status(400)
      .json({
        error: error instanceof Error ? error.message : "Unknown artifact.",
      });
  }
});

app.listen(port, host, () => {
  console.log("Novara Grade Ledger v0.1.8 Teacher Console");
  console.log(`Open http://${host}:${port}`);
  console.log("Loopback only. Data is stored under out/teacher-console-store.");
});
