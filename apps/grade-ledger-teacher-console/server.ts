import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import {
  buildTeacherConsoleResult,
  defaultTeacherConsoleInput,
  verifyTeacherConsoleArtifacts,
  type TeacherConsoleInput,
} from "./gradeConsole";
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
app.use(express.json({ limit: "1mb" }));
app.use(express.static(publicDir));

app.get("/api/default", (_request, response) => {
  response.json({
    input: defaultTeacherConsoleInput,
    result: buildTeacherConsoleResult(defaultTeacherConsoleInput),
  });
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

app.listen(port, host, () => {
  console.log(`Novara Grade Ledger v0.1.5 Teacher Input Console`);
  console.log(`Open http://${host}:${port}`);
  console.log("Loopback only. No external network service is used.");
});
