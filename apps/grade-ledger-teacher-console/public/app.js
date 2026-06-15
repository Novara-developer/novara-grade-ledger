const scoreItems = ["content", "structure", "expression", "submission"];
const form = document.querySelector("#grade-form");
const scoreFields = document.querySelector("#score-fields");
const formError = document.querySelector("#form-error");
let artifacts = null;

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
  const number = name => Number(data.get(name));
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

async function request(url, options) {
  const response = await fetch(url, options);
  const value = await response.json();
  if (!response.ok)
    throw new Error(value.error || "Local console request failed.");
  return value;
}

function renderVerification(verification) {
  const verdict = document.querySelector("#verdict");
  verdict.textContent = verification.result;
  verdict.className = `verdict ${verification.result.toLowerCase()}`;
  const codes = verification.fail_codes.length
    ? verification.fail_codes
    : ["NONE"];
  document.querySelector("#fail-codes").innerHTML = codes
    .map(code => `<code>${code}</code>`)
    .join("");
}

function render(result) {
  artifacts = {
    rule: clone(result.rule),
    receipt: clone(result.receipt),
    sidecar: clone(result.sidecar),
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
  renderVerification(result.verification);
}

async function loadDefault() {
  formError.textContent = "";
  const value = await request("/api/default");
  populate(value.input);
  render(value.result);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.textContent = "";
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

document
  .querySelector("#reset-button")
  .addEventListener("click", () =>
    loadDefault().catch(error => (formError.textContent = error.message))
  );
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
