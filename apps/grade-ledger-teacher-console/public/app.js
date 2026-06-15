const translations = {
  ja: {
    title: "Teacher Console",
    lede: "採点方針、学生Receipt、保存記録を管理するローカル専用コンソール。",
    language: "言語",
    localNotice:
      "ローカル専用です。外部API、クラウド、外部データベースには接続しません。",
    policyNotice:
      "Novaraは採点方針を定義しません。先生が方針を定義し、Novaraはその適用を記録・検証します。",
    policyTitle: "採点方針プロファイル",
    savedPolicies: "保存済み方針",
    newPolicy: "新しい方針を定義",
    courseName: "コース名",
    subjectName: "科目名",
    teacherLabel: "先生表示名",
    assignmentName: "課題名",
    policyVersion: "方針バージョン",
    gradingItems: "採点項目",
    addItem: "項目を追加",
    operations: "運用ルール",
    latePoints: "遅延1日あたり減点",
    lateReason: "遅延ルールの理由",
    manualReason: "手動調整ルールの理由",
    thresholds: "成績しきい値",
    savePolicy: "方針を保存",
    studentScores: "学生の得点入力",
    selectPolicyFirst: "先に採点方針を選択または保存してください。",
    studentRef: "学生参照ID",
    lateDays: "遅延日数",
    manualAdjustment: "手動調整",
    scoreItems: "得点項目",
    criterion: "項目",
    rawScore: "得点",
    maxScore: "満点",
    reviewerRef: "確認者参照",
    teacherComment: "先生コメント",
    generateReceipt: "Receiptを生成",
    resultTitle: "計算・検証結果",
    baseScore: "基礎点",
    latePenalty: "遅延減点",
    finalTotal: "最終得点",
    letterGrade: "評価",
    teacherReview: "先生確認",
    saveRecord: "記録を保存",
    notCertificate: "これは計算記録であり、証明書ではありません。",
    noGuarantee: "Novaraは成績の正しさ、公平性、法的適合性を保証しません。",
    savedRecords: "保存済み記録",
    exportIndex: "全記録インデックスを出力",
    search: "検索",
    resultFilter: "検証結果",
    all: "すべて",
    searchRecords: "記録を検索",
    selectRecord: "記録を選択すると詳細を表示します。",
    technicalArtifacts: "技術アーティファクトと改ざんテスト",
    policySaved: "採点方針をローカル保存しました。",
    recordSaved: "学生記録をローカル保存しました。",
    noRecords: "一致する保存記録はありません。",
    downloadArtifacts: "保存アーティファクト",
  },
  en: {
    title: "Teacher Console",
    lede: "A local-only console for grading policies, student receipts, and saved records.",
    language: "Language",
    localNotice:
      "Local only. No external APIs, cloud services, or external databases are used.",
    policyNotice:
      "Novara does not define the grading policy. The teacher defines the policy. Novara records and verifies its application.",
    policyTitle: "Grading Policy Profile",
    savedPolicies: "Saved policies",
    newPolicy: "Define new policy",
    courseName: "Course name",
    subjectName: "Subject name",
    teacherLabel: "Teacher label",
    assignmentName: "Assignment name",
    policyVersion: "Policy version",
    gradingItems: "Grading items",
    addItem: "Add item",
    operations: "Operational rules",
    latePoints: "Late penalty per day",
    lateReason: "Late rule reason",
    manualReason: "Manual adjustment rule reason",
    thresholds: "Grade thresholds",
    savePolicy: "Save Policy",
    studentScores: "Enter Student Scores",
    selectPolicyFirst: "Select or save a grading policy first.",
    studentRef: "Student reference",
    lateDays: "Late days",
    manualAdjustment: "Manual adjustment",
    scoreItems: "Score items",
    criterion: "Criterion",
    rawScore: "Raw score",
    maxScore: "Max score",
    reviewerRef: "Reviewer reference",
    teacherComment: "Teacher comment",
    generateReceipt: "Generate Receipt",
    resultTitle: "Calculation and Verification",
    baseScore: "Base score",
    latePenalty: "Late penalty",
    finalTotal: "Final total",
    letterGrade: "Letter grade",
    teacherReview: "Teacher review",
    saveRecord: "Save Record",
    notCertificate: "This is a calculation record, not a certificate.",
    noGuarantee:
      "Novara does not guarantee grade correctness, fairness, or legal compliance.",
    savedRecords: "Saved Records",
    exportIndex: "Export All Records Index",
    search: "Search",
    resultFilter: "Verification result",
    all: "All",
    searchRecords: "Search Records",
    selectRecord: "Select a record to view its details.",
    technicalArtifacts: "Technical artifacts and tamper tests",
    policySaved: "Policy saved locally.",
    recordSaved: "Student record saved locally.",
    noRecords: "No saved records match these filters.",
    downloadArtifacts: "Saved artifacts",
  },
  "zh-TW": {
    title: "教師控制台",
    lede: "管理評分政策、學生收據與已保存紀錄的本機控制台。",
    language: "語言",
    localNotice: "僅限本機使用。不連接外部 API、雲端服務或外部資料庫。",
    policyNotice:
      "Novara 不定義評分政策。政策由教師定義，Novara 記錄並驗證其套用方式。",
    policyTitle: "評分政策設定檔",
    savedPolicies: "已保存政策",
    newPolicy: "定義新政策",
    courseName: "課程名稱",
    subjectName: "科目名稱",
    teacherLabel: "教師標籤",
    assignmentName: "作業名稱",
    policyVersion: "政策版本",
    gradingItems: "評分項目",
    addItem: "新增項目",
    operations: "操作規則",
    latePoints: "每日遲交扣分",
    lateReason: "遲交規則理由",
    manualReason: "手動調整規則理由",
    thresholds: "成績門檻",
    savePolicy: "保存政策",
    studentScores: "輸入學生成績",
    selectPolicyFirst: "請先選擇或保存評分政策。",
    studentRef: "學生參照 ID",
    lateDays: "遲交天數",
    manualAdjustment: "手動調整",
    scoreItems: "評分項目",
    criterion: "項目",
    rawScore: "得分",
    maxScore: "滿分",
    reviewerRef: "審閱者參照",
    teacherComment: "教師評語",
    generateReceipt: "產生收據",
    resultTitle: "計算與驗證結果",
    baseScore: "基礎分數",
    latePenalty: "遲交扣分",
    finalTotal: "最終分數",
    letterGrade: "等第",
    teacherReview: "教師審閱",
    saveRecord: "保存紀錄",
    notCertificate: "這是計算紀錄，不是證書。",
    noGuarantee: "Novara 不保證成績正確、公平或符合法律要求。",
    savedRecords: "已保存紀錄",
    exportIndex: "匯出所有紀錄索引",
    search: "搜尋",
    resultFilter: "驗證結果",
    all: "全部",
    searchRecords: "搜尋紀錄",
    selectRecord: "選擇紀錄以查看詳細內容。",
    technicalArtifacts: "技術檔案與竄改測試",
    policySaved: "政策已保存在本機。",
    recordSaved: "學生紀錄已保存在本機。",
    noRecords: "沒有符合篩選條件的紀錄。",
    downloadArtifacts: "已保存檔案",
  },
};
const verificationLabels = {
  ja: {
    MATCH: "ルール一致を確認",
    MISMATCH: "ルール不一致を検出",
    UNVERIFIABLE: "確認不能",
  },
  en: {
    MATCH: "Rule consistency confirmed",
    MISMATCH: "Rule inconsistency detected",
    UNVERIFIABLE: "Unverifiable",
  },
  "zh-TW": {
    MATCH: "已確認規則一致",
    MISMATCH: "偵測到規則不一致",
    UNVERIFIABLE: "無法確認",
  },
};
const verificationNotes = {
  ja: {
    MATCH:
      "先生が定義したルールと計算結果の一致を確認しました。成績の正しさや公平性の保証ではありません。",
    MISMATCH: "ルール適用またはアーティファクトに不一致を検出しました。",
    UNVERIFIABLE: "現在のデータでは確認できません。",
  },
  en: {
    MATCH:
      "The calculation is consistent with the teacher-defined policy. This does not guarantee correctness or fairness.",
    MISMATCH:
      "An inconsistency was detected in the rule application or artifacts.",
    UNVERIFIABLE: "The current data cannot be verified.",
  },
  "zh-TW": {
    MATCH: "計算結果與教師定義的政策一致。這不保證成績正確或公平。",
    MISMATCH: "規則套用或檔案中偵測到不一致。",
    UNVERIFIABLE: "目前資料無法確認。",
  },
};

const policyForm = document.querySelector("#policy-form"),
  gradeForm = document.querySelector("#grade-form"),
  policyItems = document.querySelector("#policy-items"),
  scoreFields = document.querySelector("#score-fields"),
  languageSelect = document.querySelector("#language-select");
let language = localStorage.getItem("novara-console-language") || "ja",
  activePolicy = null,
  currentResult = null,
  defaultData = null;
languageSelect.value = language;
const clone = value => JSON.parse(JSON.stringify(value));
const esc = value =>
  String(value ?? "").replace(
    /[&<>"']/g,
    char =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]
  );
const t = key => translations[language][key] || translations.en[key] || key;
async function request(url, options) {
  const response = await fetch(url, options);
  const value = await response.json();
  if (!response.ok) throw new Error(value.error || "Local request failed.");
  return value;
}
function setForm(form, name, value) {
  const field = form.elements.namedItem(name);
  if (field) field.value = value ?? "";
}

function applyLanguage() {
  document.documentElement.lang = language;
  for (const node of document.querySelectorAll("[data-i18n]"))
    node.textContent = t(node.dataset.i18n);
  for (const option of document.querySelectorAll("[data-result-option]"))
    option.textContent =
      verificationLabels[language][option.dataset.resultOption];
  renderVerification(
    currentResult?.verification || { result: "UNVERIFIABLE", fail_codes: [] }
  );
  if (activePolicy) renderActivePolicy();
}
languageSelect.addEventListener("change", () => {
  language = languageSelect.value;
  localStorage.setItem("novara-console-language", language);
  applyLanguage();
});

function itemRow(
  item = { item_id: "", item_name: "", max_score: 20, weight: 20 }
) {
  const row = document.createElement("div");
  row.className = "policy-item-row";
  row.innerHTML = `<input data-field="item_id" aria-label="Item ID" value="${esc(item.item_id)}" required><input data-field="item_name" aria-label="Item name" value="${esc(item.item_name)}" required><input data-field="max_score" aria-label="Max score" type="number" min="0.01" step="0.01" value="${esc(item.max_score)}" required><input data-field="weight" aria-label="Weight" type="number" min="0.01" step="0.01" value="${esc(item.weight)}" required><button type="button" class="button secondary remove-item">×</button>`;
  row
    .querySelector(".remove-item")
    .addEventListener("click", () => row.remove());
  policyItems.append(row);
}
function populatePolicy(policy) {
  policyItems.innerHTML = "";
  for (const field of [
    "profile_id",
    "course_id",
    "course_name",
    "subject_name",
    "teacher_label",
    "assignment_id",
    "assignment_name",
    "policy_version",
  ])
    setForm(policyForm, field, policy[field]);
  setForm(
    policyForm,
    "late_points",
    policy.operational_rules.find(rule => rule.rule_type === "late_penalty")
      ?.parameters?.points_per_day ?? 0
  );
  setForm(
    policyForm,
    "late_reason",
    policy.operational_rules.find(rule => rule.rule_type === "late_penalty")
      ?.teacher_reason || ""
  );
  setForm(
    policyForm,
    "manual_reason",
    policy.operational_rules.find(
      rule => rule.rule_type === "manual_adjustment"
    )?.teacher_reason || ""
  );
  policy.grading_items.forEach(itemRow);
  for (const letter of ["A", "B", "C", "D", "F"])
    setForm(
      policyForm,
      `threshold_${letter}`,
      policy.grade_thresholds.find(entry => entry.letter === letter)
        ?.min_score ?? 0
    );
}
function policyFromForm() {
  const data = new FormData(policyForm),
    number = name => Number(data.get(name));
  return {
    profile_id: String(data.get("profile_id")),
    course_id: String(data.get("course_id")),
    course_name: String(data.get("course_name")),
    subject_name: String(data.get("subject_name")),
    teacher_label: String(data.get("teacher_label")),
    assignment_id: String(data.get("assignment_id")),
    assignment_name: String(data.get("assignment_name")),
    policy_version: String(data.get("policy_version")),
    created_at: new Date().toISOString(),
    grading_items: [...policyItems.children].map(row => ({
      item_id: row.querySelector('[data-field="item_id"]').value,
      item_name: row.querySelector('[data-field="item_name"]').value,
      max_score: Number(row.querySelector('[data-field="max_score"]').value),
      weight: Number(row.querySelector('[data-field="weight"]').value),
    })),
    operational_rules: [
      {
        rule_id: "late_penalty",
        rule_type: "late_penalty",
        parameters: { points_per_day: number("late_points") },
        teacher_reason: String(data.get("late_reason")),
      },
      {
        rule_id: "manual_adjustment",
        rule_type: "manual_adjustment",
        parameters: { requires_review: true },
        teacher_reason: String(data.get("manual_reason")),
      },
    ],
    grade_thresholds: ["A", "B", "C", "D", "F"].map(letter => ({
      letter,
      min_score: number(`threshold_${letter}`),
    })),
  };
}
function renderActivePolicy() {
  document.querySelector("#active-policy").textContent =
    `${activePolicy.course_name} / ${activePolicy.subject_name} / ${activePolicy.assignment_name} (${activePolicy.policy_version})`;
  scoreFields.innerHTML = "";
  for (const item of activePolicy.grading_items) {
    const row = document.createElement("div");
    row.className = "score-row";
    row.innerHTML = `<strong>${esc(item.item_name)}</strong><input name="score_${esc(item.item_id)}" aria-label="${esc(item.item_name)} raw score" type="number" min="0" max="${item.max_score}" step="0.01" required><input name="max_${esc(item.item_id)}" aria-label="${esc(item.item_name)} max score" type="number" value="${item.max_score}" readonly>`;
    scoreFields.append(row);
  }
  setForm(gradeForm, "reviewer_ref", activePolicy.teacher_label);
}
async function loadPolicies(selected) {
  const { policies } = await request("/api/policies"),
    select = document.querySelector("#policy-select");
  select.innerHTML = `<option value="">${esc(t("newPolicy"))}</option>`;
  for (const policy of policies) {
    const option = document.createElement("option");
    option.value = policy.profile_id;
    option.textContent = `${policy.course_name} / ${policy.assignment_name} / ${policy.policy_version}`;
    select.append(option);
  }
  if (selected) select.value = selected;
}

for (const letter of ["A", "B", "C", "D", "F"]) {
  const label = document.createElement("label");
  label.innerHTML = `${letter}<input name="threshold_${letter}" type="number" step="0.01" required>`;
  document.querySelector("#threshold-fields").append(label);
}
document.querySelector("#add-item").addEventListener("click", () => itemRow());
document
  .querySelector("#new-policy")
  .addEventListener("click", () => populatePolicy(defaultData.policy));
document
  .querySelector("#policy-select")
  .addEventListener("change", async event => {
    if (!event.target.value) return;
    const { policy } = await request(
      `/api/policies/${encodeURIComponent(event.target.value)}`
    );
    activePolicy = policy;
    populatePolicy(policy);
    renderActivePolicy();
  });
policyForm.addEventListener("submit", async event => {
  event.preventDefault();
  const error = document.querySelector("#policy-error");
  error.textContent = "";
  try {
    const { policy } = await request("/api/policies", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(policyFromForm()),
    });
    activePolicy = policy;
    populatePolicy(policy);
    renderActivePolicy();
    await loadPolicies(policy.profile_id);
    error.className = "status-line";
    error.textContent = t("policySaved");
  } catch (reason) {
    error.className = "error";
    error.textContent = reason.message;
  }
});

function gradeInput() {
  const data = new FormData(gradeForm);
  return {
    policy: activePolicy,
    student_ref: String(data.get("student_ref")),
    scores: Object.fromEntries(
      activePolicy.grading_items.map(item => [
        item.item_id,
        {
          raw_score: Number(data.get(`score_${item.item_id}`)),
          max_score: Number(data.get(`max_${item.item_id}`)),
        },
      ])
    ),
    late_days: Number(data.get("late_days")),
    manual_adjustment: Number(data.get("manual_adjustment")),
    teacher_comment: String(data.get("teacher_comment")),
    reviewer_ref: String(data.get("reviewer_ref")),
  };
}
function renderVerification(verification) {
  const result = verification?.result || "UNVERIFIABLE",
    verdict = document.querySelector("#verdict");
  verdict.dataset.result = result;
  verdict.className = `verdict ${result.toLowerCase()}`;
  verdict.textContent = verificationLabels[language][result];
  document.querySelector("#verification-annotation").textContent =
    verificationNotes[language][result];
  const codes = verification?.fail_codes?.length
    ? verification.fail_codes
    : ["NONE"];
  document.querySelector("#fail-codes").innerHTML = codes
    .map(code => `<code>${esc(code)}</code>`)
    .join("");
}
function renderResult(result) {
  currentResult = clone(result);
  document.querySelector("#base-score").textContent = result.summary.base_score;
  document.querySelector("#late-penalty").textContent =
    result.summary.late_penalty;
  document.querySelector("#manual-adjustment").textContent =
    result.summary.manual_adjustment;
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
  document.querySelector("#student-summary").textContent =
    result.student_summary;
  renderVerification(result.verification);
  for (const button of document.querySelectorAll(
    "[data-download],#save-record,#tamper-receipt,#tamper-sidecar"
  ))
    button.disabled = false;
}
gradeForm.addEventListener("submit", async event => {
  event.preventDefault();
  const error = document.querySelector("#form-error");
  error.textContent = "";
  if (!activePolicy) {
    error.textContent = t("selectPolicyFirst");
    return;
  }
  try {
    renderResult(
      await request("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(gradeInput()),
      })
    );
  } catch (reason) {
    error.textContent = reason.message;
  }
});

function download(name, content, type) {
  const blob = new Blob([content], { type }),
    url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
for (const button of document.querySelectorAll("[data-download]"))
  button.addEventListener("click", () => {
    if (!currentResult) return;
    const kind = button.dataset.download;
    if (kind === "receipt")
      download(
        "receipt.json",
        JSON.stringify(currentResult.receipt, null, 2) + "\n",
        "application/json"
      );
    else if (kind === "review")
      download(
        "human_review_note.json",
        JSON.stringify(currentResult.sidecar, null, 2) + "\n",
        "application/json"
      );
    else
      download(
        "student_summary.txt",
        currentResult.student_summary,
        "text/plain"
      );
  });
document.querySelector("#save-record").addEventListener("click", async () => {
  const status = document.querySelector("#save-status");
  try {
    const { record } = await request("/api/records", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ result: currentResult, language }),
    });
    status.textContent = t("recordSaved");
    await searchRecords();
    showRecord(record);
  } catch (reason) {
    status.textContent = reason.message;
  }
});
async function tamper(kind) {
  const value = clone(currentResult);
  if (kind === "receipt") value.receipt.computed_total = "99.00";
  else value.sidecar.teacher_comment = "Altered after review.";
  const verification = await request("/api/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
  });
  renderVerification(verification);
}
document
  .querySelector("#tamper-receipt")
  .addEventListener("click", () => tamper("receipt"));
document
  .querySelector("#tamper-sidecar")
  .addEventListener("click", () => tamper("sidecar"));

function showRecord(record) {
  document.querySelector("#record-detail").innerHTML =
    `<h3>${esc(record.student_ref)}</h3><dl class="record-meta"><div><dt>Created</dt><dd>${esc(record.created_at)}</dd></div><div><dt>Record ID</dt><dd>${esc(record.record_id)}</dd></div><div><dt>Course</dt><dd>${esc(record.course_name)} (${esc(record.course_id)})</dd></div><div><dt>Subject</dt><dd>${esc(record.subject_name)}</dd></div><div><dt>Assignment</dt><dd>${esc(record.assignment_name)} (${esc(record.assignment_id)})</dd></div><div><dt>${esc(t("finalTotal"))}</dt><dd>${esc(record.computed_total)} / ${esc(record.computed_letter_grade)}</dd></div><div><dt>${esc(t("resultFilter"))}</dt><dd>${esc(verificationLabels[language][record.verification_result] || record.verification_label)}</dd></div><div><dt>Receipt digest</dt><dd><code>${esc(record.receipt_digest)}</code></dd></div></dl><h4>${esc(t("downloadArtifacts"))}</h4><div class="result-actions"><a class="button secondary link-button" href="/api/records/${encodeURIComponent(record.record_id)}/artifacts/receipt">receipt.json</a><a class="button secondary link-button" href="/api/records/${encodeURIComponent(record.record_id)}/artifacts/review">human_review_note.json</a><a class="button secondary link-button" href="/api/records/${encodeURIComponent(record.record_id)}/artifacts/summary">student_summary.txt</a></div>`;
}
async function searchRecords() {
  const params = new URLSearchParams(
      new FormData(document.querySelector("#search-form"))
    ),
    { records } = await request(`/api/records?${params}`),
    list = document.querySelector("#record-list");
  list.innerHTML = "";
  if (!records.length) {
    list.innerHTML = `<p>${esc(t("noRecords"))}</p>`;
    return;
  }
  for (const record of records) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "record-card";
    button.innerHTML = `<strong>${esc(record.student_ref)}</strong><span>${esc(record.course_id)} / ${esc(record.assignment_id)}</span><span>${esc(record.computed_total)} · ${esc(record.computed_letter_grade)} · ${esc(verificationLabels[language][record.verification_result] || record.verification_label)}</span>`;
    button.addEventListener("click", () => showRecord(record));
    list.append(button);
  }
}
document.querySelector("#search-form").addEventListener("submit", event => {
  event.preventDefault();
  searchRecords();
});

async function init() {
  defaultData = await request("/api/default");
  populatePolicy(defaultData.policy);
  setForm(gradeForm, "student_ref", defaultData.input.student_ref);
  setForm(gradeForm, "late_days", defaultData.input.late_days);
  setForm(gradeForm, "manual_adjustment", defaultData.input.manual_adjustment);
  setForm(gradeForm, "teacher_comment", defaultData.input.teacher_comment);
  setForm(gradeForm, "reviewer_ref", defaultData.input.reviewer_ref);
  await loadPolicies();
  applyLanguage();
  await searchRecords();
}
init().catch(
  error => (document.querySelector("#policy-error").textContent = error.message)
);
