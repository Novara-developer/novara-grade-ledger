const scoreItems = ["content", "structure", "expression", "submission"];
const form = document.querySelector("#grade-form");
const scoreFields = document.querySelector("#score-fields");
const formError = document.querySelector("#form-error");
let artifacts = null;
let defaultInput = null;

for (const item of scoreItems) {
  const row = document.createElement("div");
  row.className = "score-row";
  row.innerHTML = `
    <strong>${item[0].toUpperCase()}${item.slice(1)}</strong>
    <input aria-label="${item} raw score" name="${item}_raw" type="number" min="0" step="0.01" required />
    <input aria-label="${item} max score" name="${item}_max" type="number" min="0.01" step="0.01" required />
  `;
  scoreFields.append(row);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function setField(name, value) {
  form.elements.namedItem(name).value = value;
}

function populate(input) {
  setField("course_id", input.course_id);
  setField("assignment_id", input.assignment_id);
  setField("student_id", input.student_id);
  setField("late_days", input.late_days);
  setField("manual_adjustment", input.manual_adjustment);
  setField("teacher_comment", input.teacher_comment);
  setField("reviewer_ref", input.reviewer_ref);
  for (const item of scoreItems) {
    setField(`${item}_raw`, input.scores[item].raw_score);
    setField(`${item}_max`, input.scores[item].max_score);
  }
}

function inputFromForm() {
  const data = new FormData(form);
  const number = name => {
    const value = String(data.get(name) ?? "").trim();
    return value === "" ? Number.NaN : Number(value);
  };
  return {
    course_id: data.get("course_id"),
    assignment_id: data.get("assignment_id"),
    student_id: data.get("student_id"),
    scores: Object.fromEntries(
      scoreItems.map(item => [
        item,
        {
          raw_score: number(`${item}_raw`),
          max_score: number(`${item}_max`),
        },
      ])
    ),
    late_days: number("late_days"),
    manual_adjustment: number("manual_adjustment"),
    teacher_comment: data.get("teacher_comment"),
    reviewer_ref: data.get("reviewer_ref"),
  };
}

function validateNumericFields() {
  const messages = [];
  const numericFields = form.querySelectorAll('input[type="number"]');
  for (const field of numericFields) {
    field.setCustomValidity("");
    const label = field.getAttribute("aria-label") || field.name;
    const rawValue = field.value.trim();
    let message = "";
    if (!rawValue) {
      message = `${label} を入力してください。`;
    } else if (!Number.isFinite(Number(rawValue))) {
      message = `${label} は数値で入力してください。`;
    } else if (field.validity.rangeUnderflow) {
      message = `${label} は ${field.min} 以上で入力してください。`;
    } else if (field.validity.rangeOverflow) {
      message = `${label} は ${field.max} 以下で入力してください。`;
    }
    field.setCustomValidity(message);
    if (message) messages.push(message);
  }

  for (const item of scoreItems) {
    const rawField = form.elements.namedItem(`${item}_raw`);
    const maxField = form.elements.namedItem(`${item}_max`);
    if (
      rawField.value.trim() &&
      maxField.value.trim() &&
      Number(rawField.value) > Number(maxField.value)
    ) {
      const message = `${item} raw score は max score 以下で入力してください。`;
      rawField.setCustomValidity(message);
      messages.push(message);
    }
  }
  return messages;
}

async function request(url, options) {
  const response = await fetch(url, options);
  const value = await response.json();
  if (!response.ok)
    throw new Error(value.error || "Local console request failed.");
  return value;
}

function renderVerification(verification) {
  const verdict = document.querySelector("#verdict");
  const result = verification?.result;
  const labels = {
    MATCH: "ルール一致を確認",
    MISMATCH: "ルール不一致を検出",
    UNVERIFIABLE: "確認不能",
  };
  const annotations = {
    MATCH:
      "先生のルールと計算結果が一致しています。成績の正しさ・公平性を意味しません。採点ルールへの疑問は、先生または学校の所定手続きに従って確認してください。",
    MISMATCH:
      "計算上の不一致を検出しました。原因の確認が必要です。入力差分、ルール差分、計算差分、Receipt破損などの可能性があります。",
    UNVERIFIABLE:
      "このReceiptは現在の確認条件では確認できません。元データ、形式、または確認環境を確認してください。",
  };
  verdict.textContent =
    verification?.label || labels[result] || labels.UNVERIFIABLE;
  verdict.className = `verdict ${(result || "UNVERIFIABLE").toLowerCase()}`;
  document.querySelector("#verification-annotation").textContent =
    verification?.annotation || annotations[result] || annotations.UNVERIFIABLE;
  const failCodes = verification?.fail_codes || [];
  const codes = failCodes.length ? failCodes : ["NONE"];
  document.querySelector("#fail-codes").innerHTML = codes
    .map(code => `<code>${code}</code>`)
    .join("");
}

function render(result) {
  artifacts = {
    rule: clone(result.rule),
    receipt: clone(result.receipt),
    sidecar: clone(result.sidecar),
    studentSummary: result.student_summary,
  };
  document.querySelector("#base-score").textContent = result.summary.base_score;
  document.querySelector("#late-penalty").textContent =
    result.summary.late_penalty;
  document.querySelector("#manual-adjustment").textContent =
    `+${result.summary.manual_adjustment}`.replace("+-", "-");
  document.querySelector("#final-total").textContent =
    result.summary.final_total;
  document.querySelector("#letter-grade").textContent =
    result.summary.letter_grade;
  document.querySelector("#review-status").textContent =
    result.summary.teacher_review_status;
  document.querySelector("#rule-course").textContent = result.rule.course_id;
  document.querySelector("#rule-assignment").textContent =
    result.rule.assignment_id || result.rule.grading_context || "--";
  document.querySelector("#rule-version").textContent =
    result.rule.policy_version;
  document.querySelector("#rule-author").textContent = result.rule.rule_author;
  document.querySelector("#rule-items").innerHTML = result.rule.grading_items
    .map(item => `<li>${item.name}: ${item.weight}%</li>`)
    .join("");
  document.querySelector("#rule-operations").innerHTML =
    result.rule.operational_rules
      .map(
        rule =>
          `<li><code>${rule.rule_id}</code> ${rule.rule_type}: ${rule.teacher_reason}</li>`
      )
      .join("");
  document.querySelector("#receipt-json").textContent = JSON.stringify(
    result.receipt,
    null,
    2
  );
  document.querySelector("#sidecar-json").textContent = JSON.stringify(
    result.sidecar,
    null,
    2
  );
  document.querySelector("#student-summary").textContent =
    result.student_summary;
  renderVerification({
    ...result.verification,
    ...result.verification_copy,
  });
  for (const button of document.querySelectorAll("[data-download]")) {
    button.disabled = false;
  }
}

async function loadDefault() {
  formError.textContent = "";
  const value = await request("/api/default");
  defaultInput = clone(value.input);
  populate(value.input);
  render(value.result);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.textContent = "";
  const validationMessages = validateNumericFields();
  if (!form.checkValidity() || validationMessages.length) {
    formError.textContent =
      validationMessages[0] || "入力内容を確認してください。";
    form.reportValidity();
    return;
  }
  try {
    const result = await request("/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(inputFromForm()),
    });
    render(result);
  } catch (error) {
    formError.textContent = error.message;
  }
});

form.addEventListener("input", event => {
  if (
    event.target instanceof HTMLInputElement &&
    event.target.type === "number"
  ) {
    event.target.setCustomValidity("");
  }
  formError.textContent = "";
});

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadArtifact(kind) {
  if (!artifacts) return;
  if (kind === "receipt") {
    download(
      "receipt.json",
      `${JSON.stringify(artifacts.receipt, null, 2)}\n`,
      "application/json"
    );
  } else if (kind === "review") {
    download(
      "human_review_note.json",
      `${JSON.stringify(artifacts.sidecar, null, 2)}\n`,
      "application/json"
    );
  } else {
    download("student_summary.txt", artifacts.studentSummary, "text/plain");
  }
}

async function verifyTamper(kind) {
  if (!artifacts) return;
  const tampered = clone(artifacts);
  if (kind === "receipt") {
    tampered.receipt.computed_total = "99.00";
  } else {
    tampered.sidecar.teacher_comment =
      "This teacher comment was altered after review.";
  }
  const verification = await request("/api/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(tampered),
  });
  document.querySelector("#receipt-json").textContent = JSON.stringify(
    tampered.receipt,
    null,
    2
  );
  document.querySelector("#sidecar-json").textContent = JSON.stringify(
    tampered.sidecar,
    null,
    2
  );
  document.querySelector("#final-total").textContent =
    tampered.receipt.computed_total;
  renderVerification(verification);
}

document.querySelector("#reset-button").addEventListener("click", () => {
  formError.textContent = "";
  form.reset();
  if (defaultInput) populate(defaultInput);
  loadDefault().catch(error => (formError.textContent = error.message));
});
for (const button of document.querySelectorAll("[data-download]")) {
  button.addEventListener("click", () =>
    downloadArtifact(button.dataset.download)
  );
}
document
  .querySelector("#tamper-receipt")
  .addEventListener("click", () =>
    verifyTamper("receipt").catch(
      error => (formError.textContent = error.message)
    )
  );
document
  .querySelector("#tamper-sidecar")
  .addEventListener("click", () =>
    verifyTamper("sidecar").catch(
      error => (formError.textContent = error.message)
    )
  );

loadDefault().catch(error => (formError.textContent = error.message));
