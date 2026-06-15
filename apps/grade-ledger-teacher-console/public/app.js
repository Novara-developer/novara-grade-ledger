const translations = {
  ja: {
    title: "Teacher Console",
    loginTitle: "先生ログイン",
    loginHelp:
      "この端末内の先生アカウントでログインしてください。初回のみ管理者アカウントを設定します。",
    teacherId: "先生ID",
    displayName: "表示名",
    password: "パスワード",
    login: "ログイン",
    setupAdmin: "最初の管理者を設定",
    logout: "ログアウト",
    changePassword: "パスワードを変更",
    currentPassword: "現在のパスワード",
    newPassword: "新しいパスワード",
    savePassword: "新しいパスワードを保存",
    passwordChangeRequired:
      "初回ログインです。採点を始める前にパスワードを変更してください。",
    teacherAccounts: "先生アカウント管理",
    role: "権限",
    teacherRole: "先生",
    adminRole: "管理者",
    temporaryPassword: "仮パスワード",
    createTeacher: "先生アカウントを作成",
    teacherCreated: "先生アカウントを作成しました。",
    lede: "学年・クラス・授業から学生記録まで、先生の採点業務に沿って管理します。",
    language: "言語",
    localNotice:
      "ローカル専用です。外部API、クラウド、外部データベースには接続しません。",
    policyNotice:
      "Novaraは採点方針を定義しません。先生が方針を定義し、Novaraはその適用を記録・検証します。",
    policyTitle: "授業と採点方針",
    savedPolicies: "保存済み方針",
    newPolicy: "新しい方針を定義",
    academicYear: "年度",
    gradeYear: "学年",
    departmentName: "学科・部門名",
    departmentId: "学科・部門ID",
    classGroup: "クラス組",
    classLabel: "クラス表示名",
    courseName: "コース名",
    subjectName: "科目名",
    assignmentName: "課題名",
    teacherLabel: "先生表示名",
    policyVersion: "方針バージョン",
    advanced: "詳細設定",
    autoIdHelp:
      "Profile ID、Course ID、Assignment IDは空欄の場合、先生向け項目から自動生成されます。",
    gradingItems: "採点項目",
    addItem: "項目を追加",
    scoreStep: "得点入力の刻み",
    stepOne: "1点刻み",
    stepHalf: "0.5点刻み",
    stepTenth: "0.1点刻み",
    stepAny: "自由入力",
    criterion: "採点項目",
    pointsPossible: "配点",
    studentScore: "学生の得点",
    weight: "重み (%)",
    operations: "運用ルール",
    latePoints: "遅延1日あたり減点",
    lateReason: "遅延ルールの理由",
    manualReason: "手動調整ルールの理由",
    attendanceRules: "出欠・欠席ルール",
    totalClasses: "授業回数",
    absenceRatio: "欠席しきい値（比率）",
    absenceAction: "しきい値到達時",
    reviewRequired: "要確認",
    evaluationHold: "評価保留",
    creditAtRisk: "単位不可候補",
    attendanceSafety:
      "しきい値を超えても自動的に不合格とは判定しません。欠席条件により先生確認が必要です。",
    thresholds: "成績しきい値",
    savePolicy: "方針を保存",
    usePolicy: "この方針で学生記録を作成する",
    policySaved:
      "採点方針を保存しました。\n次に、この方針を使って学生の成績記録を作成します。",
    studentScores: "学生記録と得点",
    selectPolicyFirst: "先に採点方針を選択または保存してください。",
    studentRef: "学生参照ID",
    absentClasses: "欠席回数",
    lateDays: "遅延日数",
    manualAdjustment: "手動調整",
    scoreItems: "学生の得点",
    reviewerRef: "確認者参照",
    teacherComment: "先生コメント",
    generateReceipt: "Receiptを生成",
    resultTitle: "計算・検証結果",
    notGenerated: "未生成",
    notGeneratedNote: "まだReceiptは作成されていません。",
    baseScore: "基礎点",
    latePenalty: "遅延減点",
    finalTotal: "最終得点",
    letterGrade: "評価",
    teacherReview: "先生確認",
    saveRecord: "記録を保存",
    recordSaved: "学生記録をローカル保存しました。",
    notCertificate: "これは計算記録であり、証明書ではありません。",
    noGuarantee: "Novaraは成績の正しさ、公平性、法的適合性を保証しません。",
    receipt: "計算証跡を保存",
    review: "先生確認メモを保存",
    summary: "学生向け説明を保存",
    receiptExplain:
      "採点方針、入力点、計算結果、検証情報を保存したファイルです。",
    reviewExplain: "先生による手動調整や確認コメントを保存したファイルです。",
    summaryExplain: "学生に見せるための、計算過程を読みやすくした説明文です。",
    savedRecords: "保存済み記録",
    exportIndex: "全記録インデックスを出力",
    search: "検索",
    resultFilter: "検証結果",
    all: "すべて",
    searchRecords: "記録を検索",
    advancedSearch: "技術IDで検索",
    selectRecord: "記録を選択すると詳細を表示します。",
    noRecords: "一致する保存記録はありません。",
    downloadArtifacts: "保存ファイル",
    developerVerification: "開発者向け検証",
    developerVerificationHelp:
      "これはデモ用です。保存済みファイルを意図的に変更した場合、検証結果が不一致になることを確認するための開発者向けテストです。",
    attendanceWithin: "欠席条件のしきい値以内です。",
    attendanceExceeded: "欠席条件により先生確認が必要です。",
  },
  en: {
    title: "Teacher Console",
    loginTitle: "Teacher Login",
    loginHelp:
      "Sign in with a teacher account stored on this device. The first use sets up the local administrator.",
    teacherId: "Teacher ID",
    displayName: "Display name",
    password: "Password",
    login: "Log in",
    setupAdmin: "Set up first administrator",
    logout: "Log out",
    changePassword: "Change password",
    currentPassword: "Current password",
    newPassword: "New password",
    savePassword: "Save new password",
    passwordChangeRequired:
      "This is your first login. Change your password before grading.",
    teacherAccounts: "Teacher Account Management",
    role: "Role",
    teacherRole: "Teacher",
    adminRole: "Administrator",
    temporaryPassword: "Temporary password",
    createTeacher: "Create teacher account",
    teacherCreated: "Teacher account created.",
    lede: "Manage grading from academic year and class through student records in a teacher-first workflow.",
    language: "Language",
    localNotice:
      "Local only. No external APIs, cloud services, or external databases are used.",
    policyNotice:
      "Novara does not define the grading policy. The teacher defines the policy. Novara records and verifies its application.",
    policyTitle: "Class and Grading Policy",
    savedPolicies: "Saved policies",
    newPolicy: "Define new policy",
    academicYear: "Academic year",
    gradeYear: "Grade year",
    departmentName: "Department name",
    departmentId: "Department ID",
    classGroup: "Class group",
    classLabel: "Class label",
    courseName: "Course name",
    subjectName: "Subject name",
    assignmentName: "Assignment name",
    teacherLabel: "Teacher name",
    policyVersion: "Policy version",
    advanced: "Advanced",
    autoIdHelp:
      "Profile ID, Course ID, and Assignment ID are generated from teacher-visible fields when left blank.",
    gradingItems: "Grading items",
    addItem: "Add item",
    scoreStep: "Score increment",
    stepOne: "1 point",
    stepHalf: "0.5 point",
    stepTenth: "0.1 point",
    stepAny: "Free input",
    criterion: "Grading item",
    pointsPossible: "Points possible",
    studentScore: "Student score",
    weight: "Weight (%)",
    operations: "Operational rules",
    latePoints: "Late penalty per day",
    lateReason: "Late rule reason",
    manualReason: "Manual adjustment rule reason",
    attendanceRules: "Attendance and absence rule",
    totalClasses: "Total classes",
    absenceRatio: "Absence threshold ratio",
    absenceAction: "Action at threshold",
    reviewRequired: "Review required",
    evaluationHold: "Evaluation hold",
    creditAtRisk: "Credit at risk",
    attendanceSafety:
      "Crossing the threshold does not automatically mean failure. Teacher review is required due to the absence condition.",
    thresholds: "Grade thresholds",
    savePolicy: "Save Policy",
    usePolicy: "Create student record with this policy",
    policySaved:
      "Grading policy saved.\nNext, create a student grade record using this policy.",
    studentScores: "Student Record and Scores",
    selectPolicyFirst: "Select or save a grading policy first.",
    studentRef: "Student reference",
    absentClasses: "Classes absent",
    lateDays: "Late days",
    manualAdjustment: "Manual adjustment",
    scoreItems: "Student scores",
    reviewerRef: "Reviewer reference",
    teacherComment: "Teacher comment",
    generateReceipt: "Generate Receipt",
    resultTitle: "Calculation and Verification",
    notGenerated: "Not generated",
    notGeneratedNote: "No receipt has been generated yet.",
    baseScore: "Base score",
    latePenalty: "Late penalty",
    finalTotal: "Final total",
    letterGrade: "Letter grade",
    teacherReview: "Teacher review",
    saveRecord: "Save Record",
    recordSaved: "Student record saved locally.",
    notCertificate: "This is a calculation record, not a certificate.",
    noGuarantee:
      "Novara does not guarantee grade correctness, fairness, or legal compliance.",
    receipt: "Save calculation evidence",
    review: "Save teacher review note",
    summary: "Save student explanation",
    receiptExplain:
      "Saves the grading policy, input scores, calculation result, and verification information.",
    reviewExplain: "Saves the teacher's manual adjustment and review comments.",
    summaryExplain:
      "A readable explanation of the calculation process for the student.",
    savedRecords: "Saved Records",
    exportIndex: "Export All Records Index",
    search: "Search",
    resultFilter: "Verification result",
    all: "All",
    searchRecords: "Search Records",
    advancedSearch: "Search by technical IDs",
    selectRecord: "Select a record to view its details.",
    noRecords: "No saved records match these filters.",
    downloadArtifacts: "Saved files",
    developerVerification: "Developer Verification",
    developerVerificationHelp:
      "Demo only. This developer test confirms that intentionally changing a saved file produces a mismatch verification result.",
    attendanceWithin: "Attendance is within the configured threshold.",
    attendanceExceeded:
      "Teacher review is required due to the absence condition.",
  },
  "zh-TW": {
    title: "教師控制台",
    loginTitle: "教師登入",
    loginHelp:
      "請使用儲存在此裝置上的教師帳號登入。首次使用時需設定本機管理員。",
    teacherId: "教師 ID",
    displayName: "顯示名稱",
    password: "密碼",
    login: "登入",
    setupAdmin: "設定第一位管理員",
    logout: "登出",
    changePassword: "變更密碼",
    currentPassword: "目前密碼",
    newPassword: "新密碼",
    savePassword: "保存新密碼",
    passwordChangeRequired: "這是首次登入。開始評分前請先變更密碼。",
    teacherAccounts: "教師帳號管理",
    role: "角色",
    teacherRole: "教師",
    adminRole: "管理員",
    temporaryPassword: "臨時密碼",
    createTeacher: "建立教師帳號",
    teacherCreated: "教師帳號已建立。",
    lede: "依照教師工作流程，從學年度、班級到學生紀錄管理評分。",
    language: "語言",
    localNotice: "僅限本機使用。不連接外部 API、雲端服務或外部資料庫。",
    policyNotice:
      "Novara 不定義評分政策。政策由教師定義，Novara 記錄並驗證其套用方式。",
    policyTitle: "班級與評分政策",
    savedPolicies: "已保存政策",
    newPolicy: "定義新政策",
    academicYear: "學年度",
    gradeYear: "年級",
    departmentName: "科系／部門名稱",
    departmentId: "科系／部門 ID",
    classGroup: "班級組別",
    classLabel: "班級顯示名稱",
    courseName: "課程名稱",
    subjectName: "科目名稱",
    assignmentName: "作業名稱",
    teacherLabel: "教師名稱",
    policyVersion: "政策版本",
    advanced: "進階設定",
    autoIdHelp:
      "Profile ID、Course ID 與 Assignment ID 留空時，會依教師可見欄位自動產生。",
    gradingItems: "評分項目",
    addItem: "新增項目",
    scoreStep: "分數輸入級距",
    stepOne: "每次 1 分",
    stepHalf: "每次 0.5 分",
    stepTenth: "每次 0.1 分",
    stepAny: "自由輸入",
    criterion: "評分項目",
    pointsPossible: "配分",
    studentScore: "學生得分",
    weight: "權重 (%)",
    operations: "操作規則",
    latePoints: "每日遲交扣分",
    lateReason: "遲交規則理由",
    manualReason: "手動調整規則理由",
    attendanceRules: "出席與缺席規則",
    totalClasses: "總上課次數",
    absenceRatio: "缺席門檻比例",
    absenceAction: "達到門檻時",
    reviewRequired: "需要確認",
    evaluationHold: "暫緩評分",
    creditAtRisk: "可能無法取得學分",
    attendanceSafety: "達到門檻不會自動判定不及格。因缺席條件需要教師確認。",
    thresholds: "成績門檻",
    savePolicy: "保存政策",
    usePolicy: "使用此政策建立學生紀錄",
    policySaved: "評分政策已保存。\n接下來，使用此政策建立學生成績紀錄。",
    studentScores: "學生紀錄與得分",
    selectPolicyFirst: "請先選擇或保存評分政策。",
    studentRef: "學生參照 ID",
    absentClasses: "缺席次數",
    lateDays: "遲交天數",
    manualAdjustment: "手動調整",
    scoreItems: "學生得分",
    reviewerRef: "審閱者參照",
    teacherComment: "教師評語",
    generateReceipt: "產生 Receipt",
    resultTitle: "計算與驗證結果",
    notGenerated: "尚未產生",
    notGeneratedNote: "尚未產生 Receipt。",
    baseScore: "基礎分數",
    latePenalty: "遲交扣分",
    finalTotal: "最終分數",
    letterGrade: "等第",
    teacherReview: "教師審閱",
    saveRecord: "保存紀錄",
    recordSaved: "學生紀錄已保存在本機。",
    notCertificate: "這是計算紀錄，不是證書。",
    noGuarantee: "Novara 不保證成績正確、公平或符合法律要求。",
    receipt: "保存計算軌跡",
    review: "保存教師確認備註",
    summary: "保存學生說明",
    receiptExplain: "保存評分政策、輸入分數、計算結果與驗證資訊。",
    reviewExplain: "保存教師的手動調整與確認意見。",
    summaryExplain: "提供學生閱讀的易懂計算過程說明。",
    savedRecords: "已保存紀錄",
    exportIndex: "匯出所有紀錄索引",
    search: "搜尋",
    resultFilter: "驗證結果",
    all: "全部",
    searchRecords: "搜尋紀錄",
    advancedSearch: "依技術 ID 搜尋",
    selectRecord: "選擇紀錄以查看詳細內容。",
    noRecords: "沒有符合篩選條件的紀錄。",
    downloadArtifacts: "已保存檔案",
    developerVerification: "開發者驗證",
    developerVerificationHelp:
      "此為示範功能。這項開發者測試用來確認故意修改已保存檔案時，驗證結果會顯示不一致。",
    attendanceWithin: "缺席次數在設定門檻內。",
    attendanceExceeded: "因缺席條件需要教師確認。",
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
    MISMATCH: "ルール適用またはファイルに不一致を検出しました。",
    UNVERIFIABLE: "現在のデータでは確認できません。",
  },
  en: {
    MATCH:
      "The calculation is consistent with the teacher-defined policy. This does not guarantee correctness or fairness.",
    MISMATCH: "An inconsistency was detected in the rule application or files.",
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
  defaultData = null,
  sessionTeacher = null,
  setupRequired = false;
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
  const response = await fetch(url, options),
    value = await response.json();
  if (!response.ok) {
    if (response.status === 401 && url !== "/api/auth/login") showLoggedOut();
    throw new Error(value.error || "Local request failed.");
  }
  return value;
}
function setForm(form, name, value) {
  const field = form.elements.namedItem(name);
  if (field) field.value = value ?? "";
}
function scoreStep() {
  return document.querySelector("#score-step").value;
}
function applyScoreStep() {
  const step = scoreStep();
  document
    .querySelectorAll('[data-field="max_score"], [data-score-input]')
    .forEach(input => (input.step = step));
}
function applyLanguage() {
  document.documentElement.lang = language;
  document
    .querySelectorAll("[data-i18n]")
    .forEach(node => (node.textContent = t(node.dataset.i18n)));
  document
    .querySelectorAll("[data-result-option]")
    .forEach(
      option =>
        (option.textContent =
          verificationLabels[language][option.dataset.resultOption])
    );
  document
    .querySelectorAll("[data-artifact-label]")
    .forEach(node => (node.textContent = t(node.dataset.artifactLabel)));
  currentResult
    ? renderVerification(currentResult.verification)
    : renderInitialVerification();
  if (activePolicy) renderActivePolicy();
  renderAuthState();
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
  row.innerHTML = `<input data-field="item_id" aria-label="Item ID" value="${esc(item.item_id)}" required><input data-field="item_name" aria-label="Item name" value="${esc(item.item_name)}" required><input data-field="max_score" aria-label="Points possible" type="number" min="0.01" step="${scoreStep()}" value="${esc(item.max_score)}" required><input data-field="weight" aria-label="Weight" type="number" min="0.01" step="0.01" value="${esc(item.weight)}" required><button type="button" class="button secondary remove-item">×</button>`;
  row
    .querySelector(".remove-item")
    .addEventListener("click", () => row.remove());
  policyItems.append(row);
}
function normalizePolicy(policy) {
  return {
    academic_year: "",
    grade_year: "",
    department_name: "",
    department_id: "",
    class_group: "",
    class_label: "",
    attendance_rule: {
      total_classes: 0,
      absence_threshold_ratio: 1 / 3,
      action_when_exceeded: "REVIEW_REQUIRED",
    },
    ...policy,
  };
}
function populatePolicy(source) {
  const policy = normalizePolicy(source);
  policyItems.innerHTML = "";
  [
    "profile_id",
    "academic_year",
    "grade_year",
    "department_name",
    "department_id",
    "class_group",
    "class_label",
    "course_id",
    "course_name",
    "subject_name",
    "teacher_label",
    "assignment_id",
    "assignment_name",
    "policy_version",
  ].forEach(field => setForm(policyForm, field, policy[field]));
  const late = policy.operational_rules.find(
      rule => rule.rule_type === "late_penalty"
    ),
    manual = policy.operational_rules.find(
      rule => rule.rule_type === "manual_adjustment"
    );
  setForm(policyForm, "late_points", late?.parameters?.points_per_day ?? 0);
  setForm(policyForm, "late_reason", late?.teacher_reason || "");
  setForm(policyForm, "manual_reason", manual?.teacher_reason || "");
  setForm(policyForm, "total_classes", policy.attendance_rule.total_classes);
  setForm(
    policyForm,
    "absence_threshold_ratio",
    policy.attendance_rule.absence_threshold_ratio
  );
  setForm(
    policyForm,
    "action_when_exceeded",
    policy.attendance_rule.action_when_exceeded
  );
  policy.grading_items.forEach(itemRow);
  ["A", "B", "C", "D", "F"].forEach(letter =>
    setForm(
      policyForm,
      `threshold_${letter}`,
      policy.grade_thresholds.find(entry => entry.letter === letter)
        ?.min_score ?? 0
    )
  );
}
function clearTechnicalIds() {
  ["profile_id", "course_id", "assignment_id"].forEach(field =>
    setForm(policyForm, field, "")
  );
}
function slug(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase();
}
function policyFromForm() {
  const data = new FormData(policyForm),
    number = name => Number(data.get(name));
  const courseId =
    String(data.get("course_id")) ||
    slug(
      [
        data.get("academic_year"),
        data.get("department_id") || data.get("department_name"),
        data.get("course_name"),
      ].join("-")
    ) ||
    "COURSE";
  const assignmentId =
    String(data.get("assignment_id")) ||
    slug(data.get("assignment_name")) ||
    "ASSIGNMENT";
  const profileId =
    String(data.get("profile_id")) ||
    slug(
      [
        sessionTeacher?.teacher_id,
        courseId,
        data.get("class_group") || data.get("class_label"),
        assignmentId,
        data.get("policy_version"),
      ].join("-")
    );
  return {
    profile_id: profileId,
    academic_year: String(data.get("academic_year")),
    grade_year: String(data.get("grade_year")),
    department_name: String(data.get("department_name")),
    department_id: String(data.get("department_id")),
    class_group: String(data.get("class_group")),
    class_label: String(data.get("class_label")),
    course_id: courseId,
    course_name: String(data.get("course_name")),
    subject_name: String(data.get("subject_name")),
    teacher_label: String(data.get("teacher_label")),
    assignment_id: assignmentId,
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
    attendance_rule: {
      total_classes: number("total_classes"),
      absence_threshold_ratio: number("absence_threshold_ratio"),
      action_when_exceeded: String(data.get("action_when_exceeded")),
    },
    grade_thresholds: ["A", "B", "C", "D", "F"].map(letter => ({
      letter,
      min_score: number(`threshold_${letter}`),
    })),
  };
}
function activatePolicy(policy) {
  activePolicy = normalizePolicy(policy);
  gradeForm.classList.remove("inactive");
  document.querySelector("#use-policy").disabled = false;
  renderActivePolicy();
}
function renderActivePolicy() {
  document.querySelector("#active-policy").textContent =
    `${activePolicy.academic_year} / ${activePolicy.grade_year} / ${activePolicy.department_name} / ${activePolicy.class_label} / ${activePolicy.course_name} / ${activePolicy.subject_name} / ${activePolicy.assignment_name}`;
  scoreFields.innerHTML = "";
  activePolicy.grading_items.forEach(item => {
    const row = document.createElement("div");
    row.className = "score-row";
    row.innerHTML = `<strong>${esc(item.item_name)}</strong><span>${esc(item.max_score)}</span><input name="score_${esc(item.item_id)}" data-score-input aria-label="${esc(item.item_name)} student score" type="number" min="0" max="${item.max_score}" step="${scoreStep()}" required>`;
    scoreFields.append(row);
  });
  setForm(gradeForm, "reviewer_ref", activePolicy.teacher_label);
  renderAttendancePreview();
}
async function loadPolicies(selected) {
  const { policies } = await request("/api/policies"),
    select = document.querySelector("#policy-select");
  select.innerHTML = `<option value="">${esc(t("newPolicy"))}</option>`;
  policies.forEach(policy => {
    const option = document.createElement("option");
    option.value = policy.profile_id;
    option.textContent = `${policy.academic_year || "-"} / ${policy.class_label || policy.class_group || "-"} / ${policy.course_name} / ${policy.assignment_name}`;
    select.append(option);
  });
  if (selected) select.value = selected;
}

["A", "B", "C", "D", "F"].forEach(letter => {
  const label = document.createElement("label");
  label.innerHTML = `${letter}<input name="threshold_${letter}" type="number" step="0.01" required>`;
  document.querySelector("#threshold-fields").append(label);
});
document
  .querySelector("#score-step")
  .addEventListener("change", applyScoreStep);
document.querySelector("#add-item").addEventListener("click", () => itemRow());
document.querySelector("#new-policy").addEventListener("click", () => {
  activePolicy = null;
  gradeForm.classList.add("inactive");
  document.querySelector("#use-policy").disabled = true;
  populatePolicy(defaultData.policy);
  clearTechnicalIds();
  renderInitialVerification();
});
document
  .querySelector("#policy-select")
  .addEventListener("change", async event => {
    if (!event.target.value) return;
    const { policy } = await request(
      `/api/policies/${encodeURIComponent(event.target.value)}`
    );
    populatePolicy(policy);
    activatePolicy(policy);
  });
document.querySelector("#use-policy").addEventListener("click", () => {
  if (activePolicy) {
    gradeForm.scrollIntoView({ behavior: "smooth", block: "start" });
    gradeForm.elements.namedItem("student_ref").focus();
  }
});
policyForm.addEventListener("submit", async event => {
  event.preventDefault();
  const status = document.querySelector("#policy-error");
  status.textContent = "";
  try {
    const { policy } = await request("/api/policies", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(policyFromForm()),
    });
    populatePolicy(policy);
    activatePolicy(policy);
    await loadPolicies(policy.profile_id);
    status.className = "status-line policy-success";
    status.textContent = t("policySaved");
  } catch (reason) {
    status.className = "error";
    status.textContent = reason.message;
  }
});

function renderAttendancePreview() {
  const node = document.querySelector("#attendance-status");
  if (!activePolicy) {
    node.textContent = "";
    return;
  }
  const absent = Number(
      gradeForm.elements.namedItem("absent_classes").value || 0
    ),
    total = Number(activePolicy.attendance_rule.total_classes || 0),
    exceeded =
      total > 0 &&
      absent / total >
        Number(activePolicy.attendance_rule.absence_threshold_ratio);
  node.className = `attendance-status ${exceeded ? "attention" : ""}`;
  node.textContent = `${absent} / ${total} · ${t(exceeded ? "attendanceExceeded" : "attendanceWithin")}`;
}
gradeForm.elements
  .namedItem("absent_classes")
  .addEventListener("input", renderAttendancePreview);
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
          max_score: item.max_score,
        },
      ])
    ),
    absent_classes: Number(data.get("absent_classes")),
    late_days: Number(data.get("late_days")),
    manual_adjustment: Number(data.get("manual_adjustment")),
    teacher_comment: String(data.get("teacher_comment")),
    reviewer_ref: String(data.get("reviewer_ref")),
  };
}
function renderInitialVerification() {
  const verdict = document.querySelector("#verdict");
  verdict.dataset.result = "PENDING";
  verdict.className = "verdict pending";
  verdict.textContent = t("notGenerated");
  document.querySelector("#verification-annotation").textContent =
    t("notGeneratedNote");
  document.querySelector("#fail-codes").innerHTML = "";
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
  document.querySelector("#attendance-status").textContent =
    result.attendance.message;
  document
    .querySelectorAll(
      "[data-download],#save-record,#tamper-receipt,#tamper-sidecar"
    )
    .forEach(button => (button.disabled = false));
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
document.querySelectorAll("[data-download]").forEach(button =>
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
  })
);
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
  renderVerification(
    await request("/api/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(value),
    })
  );
}
document
  .querySelector("#tamper-receipt")
  .addEventListener("click", () => tamper("receipt"));
document
  .querySelector("#tamper-sidecar")
  .addEventListener("click", () => tamper("sidecar"));

function artifactLink(record, kind, filename) {
  return `<a class="button secondary link-button" href="/api/records/${encodeURIComponent(record.record_id)}/artifacts/${kind}"><strong>${esc(t(kind))}</strong><small>${filename}</small></a>`;
}
function showRecord(record) {
  const attendance = record.attendance
    ? `${record.attendance.absent_classes} / ${record.attendance.total_classes}${record.attendance.threshold_exceeded ? ` · ${t("attendanceExceeded")}` : ""}`
    : "--";
  document.querySelector("#record-detail").innerHTML =
    `<h3>${esc(record.student_ref)}</h3><dl class="record-meta"><div><dt>${esc(t("teacherId"))}</dt><dd>${esc(record.teacher_display_name)} (${esc(record.teacher_id)})</dd></div><div><dt>${esc(t("academicYear"))}</dt><dd>${esc(record.academic_year)}</dd></div><div><dt>${esc(t("gradeYear"))}</dt><dd>${esc(record.grade_year)}</dd></div><div><dt>${esc(t("departmentName"))}</dt><dd>${esc(record.department_name)} (${esc(record.department_id)})</dd></div><div><dt>${esc(t("classGroup"))}</dt><dd>${esc(record.class_label || record.class_group)}</dd></div><div><dt>${esc(t("courseName"))}</dt><dd>${esc(record.course_name)}</dd></div><div><dt>${esc(t("subjectName"))}</dt><dd>${esc(record.subject_name)}</dd></div><div><dt>${esc(t("assignmentName"))}</dt><dd>${esc(record.assignment_name)}</dd></div><div><dt>${esc(t("absentClasses"))}</dt><dd>${esc(attendance)}</dd></div><div><dt>${esc(t("finalTotal"))}</dt><dd>${esc(record.computed_total)} / ${esc(record.computed_letter_grade)}</dd></div><div><dt>${esc(t("resultFilter"))}</dt><dd>${esc(verificationLabels[language][record.verification_result] || record.verification_label)}</dd></div></dl><details class="advanced"><summary>${esc(t("advanced"))}</summary><dl class="record-meta"><div><dt>Record ID</dt><dd>${esc(record.record_id)}</dd></div><div><dt>Course ID</dt><dd>${esc(record.course_id)}</dd></div><div><dt>Assignment ID</dt><dd>${esc(record.assignment_id)}</dd></div><div><dt>Receipt digest</dt><dd><code>${esc(record.receipt_digest)}</code></dd></div></dl></details><h4>${esc(t("downloadArtifacts"))}</h4><div class="result-actions saved-artifacts">${artifactLink(record, "receipt", "receipt.json")}${artifactLink(record, "review", "human_review_note.json")}${artifactLink(record, "summary", "student_summary.txt")}</div>`;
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
  records.forEach(record => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "record-card";
    button.innerHTML = `<strong>${esc(record.student_ref)}</strong><span>${esc(record.teacher_display_name || record.teacher_id || "-")}</span><span>${esc(record.academic_year || "-")} / ${esc(record.grade_year || "-")} / ${esc(record.department_name || "-")} / ${esc(record.class_label || record.class_group || "-")}</span><span>${esc(record.course_name)} / ${esc(record.assignment_name)}</span><span>${esc(record.computed_total)} · ${esc(record.computed_letter_grade)} · ${esc(verificationLabels[language][record.verification_result] || record.verification_label)}</span>`;
    button.addEventListener("click", () => showRecord(record));
    list.append(button);
  });
}
document.querySelector("#search-form").addEventListener("submit", event => {
  event.preventDefault();
  searchRecords();
});

function formObject(form) {
  return Object.fromEntries(new FormData(form));
}

function renderAuthState() {
  const authPanel = document.querySelector("#auth-panel"),
    loginForm = document.querySelector("#login-form"),
    setupForm = document.querySelector("#setup-form");
  document.body.classList.toggle("authenticated", Boolean(sessionTeacher));
  document.body.classList.toggle(
    "password-required",
    Boolean(sessionTeacher?.must_change_password)
  );
  authPanel.hidden = Boolean(sessionTeacher);
  loginForm.hidden = Boolean(sessionTeacher) || setupRequired;
  setupForm.hidden = Boolean(sessionTeacher) || !setupRequired;
  document.querySelector("#auth-title").textContent = setupRequired
    ? t("setupAdmin")
    : t("loginTitle");
  document.querySelector("#auth-help").textContent = t("loginHelp");
  if (!sessionTeacher) return;
  document.querySelector("#session-teacher").textContent =
    `${sessionTeacher.display_name} (${sessionTeacher.teacher_id})`;
  document.querySelector("#session-department").textContent =
    `${sessionTeacher.department_name} / ${sessionTeacher.role}`;
  const passwordPanel = document.querySelector("#password-panel");
  passwordPanel.hidden = !sessionTeacher.must_change_password;
  document.querySelector("#password-help").textContent =
    sessionTeacher.must_change_password ? t("passwordChangeRequired") : "";
  const adminPanel = document.querySelector("#admin-panel");
  adminPanel.hidden = sessionTeacher.role !== "admin";
}

function showLoggedOut() {
  sessionTeacher = null;
  activePolicy = null;
  currentResult = null;
  renderAuthState();
}

async function loadTeachers() {
  if (sessionTeacher?.role !== "admin") return;
  const { teachers } = await request("/api/teachers"),
    list = document.querySelector("#teacher-list");
  list.innerHTML = teachers
    .map(
      teacher =>
        `<div><strong>${esc(teacher.display_name)}</strong><span>${esc(teacher.teacher_id)} · ${esc(teacher.department_name)} · ${esc(teacher.role)}</span></div>`
    )
    .join("");
}

async function loadWorkspace() {
  defaultData = await request("/api/default");
  populatePolicy(defaultData.policy);
  clearTechnicalIds();
  setForm(gradeForm, "student_ref", defaultData.input.student_ref);
  setForm(gradeForm, "absent_classes", defaultData.input.absent_classes);
  setForm(gradeForm, "late_days", defaultData.input.late_days);
  setForm(gradeForm, "manual_adjustment", defaultData.input.manual_adjustment);
  setForm(gradeForm, "teacher_comment", defaultData.input.teacher_comment);
  setForm(gradeForm, "reviewer_ref", defaultData.input.reviewer_ref);
  await loadPolicies();
  applyLanguage();
  await searchRecords();
  await loadTeachers();
}

async function acceptSession(teacher) {
  sessionTeacher = teacher;
  setupRequired = false;
  renderAuthState();
  if (!teacher.must_change_password) await loadWorkspace();
  if (teacher.role === "admin") await loadTeachers();
}

document
  .querySelector("#login-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const error = document.querySelector("#auth-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(event.currentTarget)),
      });
      event.currentTarget.reset();
      await acceptSession(teacher);
    } catch (reason) {
      error.textContent = reason.message;
    }
  });

document
  .querySelector("#setup-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const error = document.querySelector("#auth-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/setup-admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(event.currentTarget)),
      });
      event.currentTarget.reset();
      await acceptSession(teacher);
    } catch (reason) {
      error.textContent = reason.message;
    }
  });

document.querySelector("#logout").addEventListener("click", async () => {
  await request("/api/auth/logout", { method: "POST" });
  showLoggedOut();
  const session = await request("/api/session");
  setupRequired = session.setup_required;
  renderAuthState();
});

document
  .querySelector("#change-password-open")
  .addEventListener("click", () => {
    const panel = document.querySelector("#password-panel");
    panel.hidden = !panel.hidden;
  });

document
  .querySelector("#password-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const error = document.querySelector("#password-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(event.currentTarget)),
      });
      event.currentTarget.reset();
      sessionTeacher = teacher;
      renderAuthState();
      document.querySelector("#password-panel").hidden = true;
      await loadWorkspace();
    } catch (reason) {
      error.textContent = reason.message;
    }
  });

document
  .querySelector("#teacher-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const status = document.querySelector("#teacher-error");
    status.textContent = "";
    try {
      await request("/api/auth/create-teacher", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...formObject(event.currentTarget),
          must_change_password: true,
        }),
      });
      event.currentTarget.reset();
      status.className = "status-line";
      status.textContent = t("teacherCreated");
      await loadTeachers();
    } catch (reason) {
      status.className = "error";
      status.textContent = reason.message;
    }
  });

async function init() {
  applyLanguage();
  const session = await request("/api/session");
  setupRequired = session.setup_required;
  if (session.authenticated) await acceptSession(session.teacher);
  else renderAuthState();
}

init().catch(error => {
  document.querySelector("#auth-error").textContent = error.message;
});
