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
    gradebookTitle: "クラス成績表 / Class Gradebook / 班級成績表",
    gradebookHelp:
      "クラス全体の出欠、参加、クイズ、試験、課題、調整を表で管理し、必要な学生だけReceiptを生成します。",
    createDemoClass: "デモ用クラスを作成",
    demoClassCreated: "デモ用クラスを読み込みました。",
    tronclassCopy:
      "TRONClassは点数を見る場所。Novaraは点数の理由と現在地を確認する場所。NovaraはTRONClassを置き換えるものではありません。TRONClassやExcelの点数を、先生と学生が説明・確認しやすい形にする補助レイヤーです。",
    tronclassTitle: "TRONClassとの差分",
    tronclassLabel: "TRONClass",
    novaraLabel: "Novara",
    tronclassItems: "教材・課題・点数表示 / 点数を見る場所",
    novaraItems:
      "点数の理由 / 現在地 / 残り必要点 / 欠席・遅延・手動調整の影響 / Receiptによる計算経路の保存",
    investorDemoTitle: "検算デモ手順",
    investorDemoStep1: "デモ用クラスを作成",
    investorDemoStep2: "成績表を確定",
    investorDemoStep3: "確定状態を検算",
    investorDemoStep4: "チェックポイントhashを外部保存",
    investorDemoStep5: "点数を1つ変更して保存",
    investorDemoStep6: "もう一度検算",
    investorDemoStep7: "証拠パックを出力",
    investorDemoPitch:
      "TronClassは点数を見る場所。Novaraは点数の理由を残し、確定後に変わったか検算する補助ツールです。",
    savedGradebooks: "保存済み成績表",
    newGradebook: "新しい成績表",
    gradeComponents: "評価項目",
    studentRoster: "学生名簿",
    gradebookTable: "成績表",
    generateStudentReceipt: "学生Receipt生成",
    addComponent: "項目を追加",
    componentName: "評価項目",
    componentType: "種類",
    status: "状態",
    dueLabel: "期限",
    draft: "下書き",
    active: "有効",
    published: "公開済み",
    unsubmitted: "未入力",
    addStudentRow: "学生行を追加",
    pasteRoster: "名簿を貼り付け",
    importRoster: "名簿を取り込む",
    scoreCsvImport: "CSV形式の得点取り込み",
    pasteScores: "得点CSVを貼り付け",
    importScores: "得点を取り込む",
    exportGradebookCsv: "成績表CSVを出力",
    studentDisplayName: "学生表示名",
    saveGradebook: "成績表を保存",
    searchGradebooks: "成績表を検索",
    studentProgressTitle:
      "学生進捗ビュー / Student Progress Viewer / 學生進度檢視",
    currentScore: "現在点",
    completedWeight: "完了重み",
    projectedFinal: "未入力を0点にした見込み",
    remainingWeight: "残り重み",
    requiredForA: "Aに届くために残り評価で必要な平均点",
    requiredForB: "Bを維持するために必要な平均点",
    requiredScoreDisclaimer: "これは目安であり、先生の最終判断を保証しません。",
    selectStudentProgress: "学生行を選択すると進捗を表示します。",
    remainingComponents: "未入力項目",
    attendanceRisk: "出欠リスク",
    linkedReceiptStatus: "Receipt状態",
    componentBreakdown: "評価項目内訳",
    classSize: "学生数",
    classCompletedWeight: "現在反映済み",
    classRemainingWeight: "残り評価",
    studentsAttendanceRisk: "欠席リスク",
    studentsMissingComponents: "未入力あり",
    receiptsGenerated: "Receipt生成済み",
    impossibleRequiredScore: "100点超が必要",
    alreadySatisfiedRequiredScore: "現時点で到達見込み",
    teacherFeedbackTitle: "先生フィードバック",
    feedbackExplainGrades: "学生への成績説明に役立ちそうですか？",
    feedbackStillAnnoying: "まだ面倒な点は何ですか？",
    feedbackEasierThanExcel: "Excelより使いやすくなるには何が必要ですか？",
    feedbackRealClassNeeded: "実際の授業で使うには何が必要ですか？",
    feedbackTronclassDifference: "TRONClassとの差分は分かりやすいですか？",
    saveFeedback: "フィードバックを保存",
    feedbackSaved: "フィードバックをローカル保存しました。",
    savedFeedback: "保存済みフィードバック",
    noFeedback: "保存済みフィードバックはまだありません。",
    weightWarning: "重み合計が100ではありません。保存はできます。",
    gradebookSaved: "成績表をローカル保存しました。",
    scoreImportDone: "得点CSVを取り込みました。",
    receiptGeneratedFromGradebook:
      "成績表の現在集計からReceiptを生成し、ローカル保存しました。",
    finalizeGradebook: "成績表を確定",
    verifyFinalizedState: "確定状態を検算",
    gradebookFinalized: "成績表を確定しました。",
    finalizedHash: "確定ハッシュ",
    copyCheckpointHash: "チェックポイントhashをコピー",
    checkpointSaveInstruction:
      "Save this hash outside the receipt/gradebook folder.",
    externalCheckpointHash: "外部チェックポイントhash",
    trustStatus: "信頼境界",
    checkpointMatches: "checkpoint一致",
    currentHash: "現在ハッシュ",
    finalizationResult: "検算結果",
    exportEvidencePack: "証拠パックを出力",
    evidencePackExported: "証拠パックを出力しました。",
    ledgerChainStatus: "台帳チェーン status",
    ledgerEventCount: "event count",
    latestLedgerHash: "latest ledger hash",
    explanation: "explanation",
    hashCopied: "確定ハッシュをコピーしました。",
    finalizedEditWarning:
      "この成績表はすでに確定されています。保存すると確定後変更として記録されます。",
    finalizationMismatchExplanation:
      "確定時点の成績表と現在の成績表が一致しません。確定後に変更があった可能性があります。変更履歴を確認してください。",
    finalizationMatchExplanation:
      "確定時点の成績表と現在の成績表は一致しています。",
    finalizationMissingExplanation:
      "この成績表はまだ確定されていません。",
    localVerificationRecord:
      "これは法的証明書ではなく、ローカル検算記録です。",
    noExternalCheckpointWarning:
      "外部チェックポイント未設定。これはローカル内の検算記録です。確定ハッシュを外部に保存すると、後からローカル履歴を書き換える余地を減らせます。",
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
    gradebookTitle: "クラス成績表 / Class Gradebook / 班級成績表",
    gradebookHelp:
      "Manage attendance, participation, quizzes, exams, assignments, and adjustments for the whole class in a table, then generate Receipts only when needed.",
    createDemoClass: "Create demo class",
    demoClassCreated: "Demo class loaded.",
    tronclassCopy:
      "TRONClassは点数を見る場所。Novaraは点数の理由と現在地を確認する場所。NovaraはTRONClassを置き換えるものではありません。TRONClassやExcelの点数を、先生と学生が説明・確認しやすい形にする補助レイヤーです。",
    tronclassTitle: "TRONClassとの差分",
    tronclassLabel: "TRONClass",
    novaraLabel: "Novara",
    tronclassItems: "教材・課題・点数表示 / 点数を見る場所",
    novaraItems:
      "点数の理由 / 現在地 / 残り必要点 / 欠席・遅延・手動調整の影響 / Receiptによる計算経路の保存",
    investorDemoTitle: "Verification demo steps",
    investorDemoStep1: "デモ用クラスを作成",
    investorDemoStep2: "成績表を確定",
    investorDemoStep3: "確定状態を検算",
    investorDemoStep4: "チェックポイントhashを外部保存",
    investorDemoStep5: "点数を1つ変更して保存",
    investorDemoStep6: "もう一度検算",
    investorDemoStep7: "証拠パックを出力",
    investorDemoPitch:
      "TronClass is where teachers view scores. Novara keeps the reasons behind scores and helps verify whether anything changed after finalization.",
    savedGradebooks: "Saved gradebooks",
    newGradebook: "New gradebook",
    gradeComponents: "Grade components",
    studentRoster: "Student roster",
    gradebookTable: "Gradebook table",
    generateStudentReceipt: "Generate student Receipt",
    addComponent: "Add component",
    componentName: "Component name",
    componentType: "Type",
    status: "Status",
    dueLabel: "Due label",
    draft: "Draft",
    active: "Active",
    published: "Published",
    unsubmitted: "Unsubmitted",
    addStudentRow: "Add student row",
    pasteRoster: "Paste roster",
    importRoster: "Import roster",
    scoreCsvImport: "CSV score import",
    pasteScores: "Paste score CSV",
    importScores: "Import scores",
    exportGradebookCsv: "Export gradebook CSV",
    studentDisplayName: "Student display name",
    saveGradebook: "Save Gradebook",
    searchGradebooks: "Search Gradebooks",
    studentProgressTitle:
      "学生進捗ビュー / Student Progress Viewer / 學生進度檢視",
    currentScore: "Current score",
    completedWeight: "Completed weight",
    projectedFinal: "Projection if missing is zero",
    remainingWeight: "Remaining weight",
    requiredForA: "Average needed on remaining work to reach A",
    requiredForB: "Average needed on remaining work to maintain B",
    requiredScoreDisclaimer:
      "This is an estimate and does not guarantee the teacher's final judgment.",
    selectStudentProgress: "Select a student row to view progress.",
    remainingComponents: "Remaining components",
    attendanceRisk: "Attendance risk",
    linkedReceiptStatus: "Linked Receipt status",
    componentBreakdown: "Component breakdown",
    classSize: "Class size",
    classCompletedWeight: "Completed weight",
    classRemainingWeight: "Remaining weight",
    studentsAttendanceRisk: "Attendance risk",
    studentsMissingComponents: "Missing components",
    receiptsGenerated: "Receipts generated",
    impossibleRequiredScore: "Needs over 100",
    alreadySatisfiedRequiredScore: "Already on track",
    teacherFeedbackTitle: "先生フィードバック",
    feedbackExplainGrades: "Would this help explain grades to students?",
    feedbackStillAnnoying: "What is still annoying?",
    feedbackEasierThanExcel: "What would make this easier than Excel?",
    feedbackRealClassNeeded: "What would be needed to use this in a real class?",
    feedbackTronclassDifference: "TRONClassとの差分は分かりやすいか？",
    saveFeedback: "Save feedback",
    feedbackSaved: "Feedback saved locally.",
    savedFeedback: "Saved feedback",
    noFeedback: "No feedback has been saved yet.",
    weightWarning: "Component weights do not total 100. You can still save.",
    gradebookSaved: "Gradebook saved locally.",
    scoreImportDone: "Score CSV imported.",
    receiptGeneratedFromGradebook:
      "Generated and saved a Receipt from the current gradebook aggregate.",
    finalizeGradebook: "Finalize gradebook",
    verifyFinalizedState: "Verify finalized state",
    gradebookFinalized: "Gradebook finalized.",
    finalizedHash: "Finalized hash",
    copyCheckpointHash: "Copy checkpoint hash",
    checkpointSaveInstruction:
      "Save this hash outside the receipt/gradebook folder.",
    externalCheckpointHash: "External checkpoint hash",
    trustStatus: "Trust boundary",
    checkpointMatches: "Checkpoint matches",
    currentHash: "Current hash",
    finalizationResult: "Result",
    exportEvidencePack: "Export evidence pack",
    evidencePackExported: "Evidence pack exported.",
    ledgerChainStatus: "Ledger chain status",
    ledgerEventCount: "event count",
    latestLedgerHash: "latest ledger hash",
    explanation: "explanation",
    hashCopied: "Finalized hash copied.",
    finalizedEditWarning:
      "This gradebook has already been finalized. Saving will be recorded as a post-finalization change.",
    finalizationMismatchExplanation:
      "The gradebook at finalization time and the current gradebook do not match. A change may have occurred after finalization. Check the change history.",
    finalizationMatchExplanation:
      "The current gradebook matches the finalized snapshot. This is a local verification record, not a legal certificate.",
    finalizationMissingExplanation: "This gradebook has not been finalized yet.",
    localVerificationRecord:
      "This is a local verification record, not a legal certificate.",
    noExternalCheckpointWarning:
      "外部チェックポイント未設定。これはローカル内の検算記録です。確定ハッシュを外部に保存すると、後からローカル履歴を書き換える余地を減らせます。",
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
    gradebookTitle: "クラス成績表 / Class Gradebook / 班級成績表",
    gradebookHelp:
      "以表格管理全班出席、參與、測驗、考試、作業與調整，並在需要時為單一學生產生 Receipt。",
    createDemoClass: "建立示範班級",
    demoClassCreated: "示範班級已載入。",
    tronclassCopy:
      "TRONClassは点数を見る場所。Novaraは点数の理由と現在地を確認する場所。NovaraはTRONClassを置き換えるものではありません。TRONClassやExcelの点数を、先生と学生が説明・確認しやすい形にする補助レイヤーです。",
    tronclassTitle: "TRONClassとの差分",
    tronclassLabel: "TRONClass",
    novaraLabel: "Novara",
    tronclassItems: "教材・課題・点数表示 / 点数を見る場所",
    novaraItems:
      "点数の理由 / 現在地 / 残り必要点 / 欠席・遅延・手動調整の影響 / Receiptによる計算経路の保存",
    investorDemoTitle: "檢算示範步驟",
    investorDemoStep1: "デモ用クラスを作成",
    investorDemoStep2: "成績表を確定",
    investorDemoStep3: "確定状態を検算",
    investorDemoStep4: "チェックポイントhashを外部保存",
    investorDemoStep5: "点数を1つ変更して保存",
    investorDemoStep6: "もう一度検算",
    investorDemoStep7: "証拠パックを出力",
    investorDemoPitch:
      "TronClass 是查看分數的地方。Novara 會保留分數理由，並協助檢算成績確定後是否有變動。",
    savedGradebooks: "已保存成績表",
    newGradebook: "新增成績表",
    gradeComponents: "成績項目",
    studentRoster: "學生名冊",
    gradebookTable: "成績表",
    generateStudentReceipt: "產生學生 Receipt",
    addComponent: "新增項目",
    componentName: "項目名稱",
    componentType: "類型",
    status: "狀態",
    dueLabel: "期限",
    draft: "草稿",
    active: "啟用",
    published: "已公開",
    unsubmitted: "未輸入",
    addStudentRow: "新增學生列",
    pasteRoster: "貼上名冊",
    importRoster: "匯入名冊",
    scoreCsvImport: "CSV 分數匯入",
    pasteScores: "貼上分數 CSV",
    importScores: "匯入分數",
    exportGradebookCsv: "匯出成績表 CSV",
    studentDisplayName: "學生顯示名稱",
    saveGradebook: "保存成績表",
    searchGradebooks: "搜尋成績表",
    studentProgressTitle:
      "學生進捗ビュー / Student Progress Viewer / 學生進度檢視",
    currentScore: "目前分數",
    completedWeight: "已完成權重",
    projectedFinal: "未輸入以0分計算的預估",
    remainingWeight: "剩餘權重",
    requiredForA: "達到 A 所需的剩餘平均分數",
    requiredForB: "維持 B 所需的剩餘平均分數",
    requiredScoreDisclaimer: "這是估算，不保證教師的最終判斷。",
    selectStudentProgress: "選擇學生列以查看進度。",
    remainingComponents: "未輸入項目",
    attendanceRisk: "出席風險",
    linkedReceiptStatus: "Receipt 狀態",
    componentBreakdown: "評分項目明細",
    classSize: "學生數",
    classCompletedWeight: "目前已反映",
    classRemainingWeight: "剩餘評量",
    studentsAttendanceRisk: "缺席風險",
    studentsMissingComponents: "有未輸入",
    receiptsGenerated: "已產生 Receipt",
    impossibleRequiredScore: "需要超過 100 分",
    alreadySatisfiedRequiredScore: "目前預計可達成",
    teacherFeedbackTitle: "先生フィードバック",
    feedbackExplainGrades: "這有助於向學生說明成績嗎？",
    feedbackStillAnnoying: "還有哪些地方麻煩？",
    feedbackEasierThanExcel: "要比 Excel 更容易使用，還需要什麼？",
    feedbackRealClassNeeded: "實際課堂使用還需要什麼？",
    feedbackTronclassDifference: "TRONClassとの差分は分かりやすいか？",
    saveFeedback: "保存回饋",
    feedbackSaved: "回饋已保存在本機。",
    savedFeedback: "已保存回饋",
    noFeedback: "尚未保存回饋。",
    weightWarning: "權重合計不是100。仍可保存。",
    gradebookSaved: "成績表已保存在本機。",
    scoreImportDone: "分數 CSV 已匯入。",
    receiptGeneratedFromGradebook: "已依成績表目前彙總產生並保存 Receipt。",
    finalizeGradebook: "確定成績表",
    verifyFinalizedState: "檢算確定狀態",
    gradebookFinalized: "成績表已確定。",
    finalizedHash: "確定雜湊",
    copyCheckpointHash: "複製 checkpoint hash",
    checkpointSaveInstruction:
      "Save this hash outside the receipt/gradebook folder.",
    externalCheckpointHash: "外部チェックポイントhash",
    trustStatus: "信任邊界",
    checkpointMatches: "checkpoint 一致",
    currentHash: "目前雜湊",
    finalizationResult: "檢算結果",
    exportEvidencePack: "証拠パックを出力",
    evidencePackExported: "證據包已輸出。",
    ledgerChainStatus: "台帳チェーン status",
    ledgerEventCount: "event count",
    latestLedgerHash: "latest ledger hash",
    explanation: "explanation",
    hashCopied: "確定雜湊已複製。",
    finalizedEditWarning:
      "此成績表已經確定。保存後將記錄為確定後變更。",
    finalizationMismatchExplanation:
      "確定時點的成績表與目前成績表不一致。確定後可能已有變更。請確認變更紀錄。",
    finalizationMatchExplanation:
      "目前成績表與確定快照一致。這是本機檢算紀錄，不是法律證書。",
    finalizationMissingExplanation: "此成績表尚未確定。",
    localVerificationRecord:
      "This is a local verification record, not a legal certificate.",
    noExternalCheckpointWarning:
      "外部チェックポイント未設定。これはローカル内の検算記録です。確定ハッシュを外部に保存すると、後からローカル履歴を書き換える余地を減らせます。",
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
  gradebookForm = document.querySelector("#gradebook-form"),
  gradeForm = document.querySelector("#grade-form"),
  policyItems = document.querySelector("#policy-items"),
  componentList = document.querySelector("#component-list"),
  rosterList = document.querySelector("#roster-list"),
  scoreFields = document.querySelector("#score-fields"),
  languageSelect = document.querySelector("#language-select");
let language = localStorage.getItem("novara-console-language") || "ja",
  activePolicy = null,
  activeGradebook = null,
  currentResult = null,
  activeFinalizationStatus = null,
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
  if (activeGradebook) renderGradebookTable();
  renderFinalizationStatus(activeFinalizationStatus);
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
  if (!activeGradebook) seedGradebookFromPolicy();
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

function componentTemplate(index = componentList.children.length + 1) {
  const presets = [
    ["attendance", "Attendance", 10],
    ["participation", "Participation", 10],
    ["quiz", `Quiz ${Math.max(1, index - 1)}`, 10],
    ["midterm", "Midterm", 30],
    ["final", "Final", 30],
  ];
  const preset = presets[index - 1] || ["custom", `Component ${index}`, 10];
  return {
    component_id: slug(preset[1]) || `COMP-${index}`,
    component_name: preset[1],
    component_type: preset[0],
    max_score: 100,
    weight: preset[2],
    status: "active",
    due_label: "",
    teacher_note: "",
  };
}

function componentRow(component = componentTemplate()) {
  const row = document.createElement("div");
  row.className = "component-row";
  row.innerHTML = `<input data-field="component_id" value="${esc(component.component_id)}" required><input data-field="component_name" value="${esc(component.component_name)}" required><select data-field="component_type"><option value="attendance">attendance</option><option value="participation">participation</option><option value="quiz">quiz</option><option value="assignment">assignment</option><option value="midterm">midterm</option><option value="final">final</option><option value="custom">custom</option></select><input data-field="max_score" type="number" min="0.01" step="${scoreStep()}" value="${esc(component.max_score)}" required><input data-field="weight" type="number" step="0.01" value="${esc(component.weight)}" required><select data-field="status"><option value="draft">${esc(t("draft"))}</option><option value="active">${esc(t("active"))}</option><option value="published">${esc(t("published"))}</option><option value="unsubmitted">${esc(t("unsubmitted"))}</option></select><input data-field="due_label" value="${esc(component.due_label || "")}"><button type="button" class="button secondary remove-component">×</button>`;
  row.querySelector('[data-field="component_type"]').value =
    component.component_type;
  row.querySelector('[data-field="status"]').value = component.status;
  row.querySelector(".remove-component").addEventListener("click", () => {
    row.remove();
    renderWeightTotal();
    renderGradebookTable();
  });
  row.querySelectorAll("input,select").forEach(input =>
    input.addEventListener("input", () => {
      renderWeightTotal();
      renderGradebookTable();
    })
  );
  componentList.append(row);
  renderWeightTotal();
}

function rosterRow(entry = { student_ref: "", student_display_name: "" }) {
  const row = document.createElement("div");
  row.className = "roster-row";
  row.innerHTML = `<input data-field="student_ref" value="${esc(entry.student_ref)}" required><input data-field="student_display_name" value="${esc(entry.student_display_name || entry.student_ref)}"><button type="button" class="button secondary remove-roster">×</button>`;
  row.querySelector(".remove-roster").addEventListener("click", () => {
    row.remove();
    renderGradebookTable();
  });
  row
    .querySelectorAll("input")
    .forEach(input => input.addEventListener("input", renderGradebookTable));
  rosterList.append(row);
}

function componentsFromForm() {
  return [...componentList.children].map(row => ({
    component_id: row.querySelector('[data-field="component_id"]').value,
    component_name: row.querySelector('[data-field="component_name"]').value,
    component_type: row.querySelector('[data-field="component_type"]').value,
    max_score: Number(row.querySelector('[data-field="max_score"]').value),
    weight: Number(row.querySelector('[data-field="weight"]').value),
    status: row.querySelector('[data-field="status"]').value,
    due_label: row.querySelector('[data-field="due_label"]').value,
    teacher_note: "",
  }));
}

function rosterFromForm() {
  const policy = activePolicy || {};
  return [...rosterList.children]
    .map(row => ({
      student_ref: row.querySelector('[data-field="student_ref"]').value,
      student_display_name:
        row.querySelector('[data-field="student_display_name"]').value ||
        row.querySelector('[data-field="student_ref"]').value,
      department_id: policy.department_id || "",
      department_name: policy.department_name || "",
      class_group: policy.class_group || "",
      class_label: policy.class_label || "",
      active: true,
    }))
    .filter(entry => entry.student_ref);
}

function renderWeightTotal() {
  const total = componentsFromForm().reduce(
    (sum, component) => sum + Number(component.weight || 0),
    0
  );
  const node = document.querySelector("#weight-total");
  node.className = Math.abs(total - 100) > 0.001 ? "error" : "status-line";
  node.textContent = `${t("weight")}: ${total.toFixed(2)}%${
    Math.abs(total - 100) > 0.001 ? ` · ${t("weightWarning")}` : ""
  }`;
}

function gradebookRowsFromTable() {
  const existing = new Map(
    (activeGradebook?.rows || []).map(row => [row.student_ref, row])
  );
  return rosterFromForm().map(entry => {
    const row = existing.get(entry.student_ref) || {};
    const scoreCells = document.querySelectorAll(
      `[data-score-student="${CSS.escape(entry.student_ref)}"]`
    );
    const component_scores = [...scoreCells].map(input => {
      const raw = input.value === "" ? null : Number(input.value);
      return {
        component_id: input.dataset.componentId,
        raw_score: raw,
        max_score: Number(input.dataset.maxScore),
        submitted: raw !== null,
        late_days: 0,
        teacher_note: "",
      };
    });
    return calculateClientRow({
      student_ref: entry.student_ref,
      component_scores: component_scores.length
        ? component_scores
        : row.component_scores || [],
      attendance: row.attendance || {
        total_classes: activePolicy?.attendance_rule?.total_classes || 0,
        absent_classes: 0,
      },
      manual_adjustment:
        Number(
          document.querySelector(
            `[data-manual-student="${CSS.escape(entry.student_ref)}"]`
          )?.value
        ) || Number(row.manual_adjustment || 0),
      current_score: 0,
      current_weight_completed: 0,
      projected_final_score_if_missing_zero: 0,
      verification_status: row.verification_status || "not_generated",
      linked_record_id: row.linked_record_id,
    });
  });
}

function calculateClientRow(row) {
  const components = componentsFromForm();
  let current = Number(row.manual_adjustment || 0);
  let completed = 0;
  const scores = new Map(
    (row.component_scores || []).map(score => [score.component_id, score])
  );
  const component_scores = components.map(component => {
    const score = scores.get(component.component_id) || {};
    const raw =
      score.raw_score === "" || score.raw_score === undefined
        ? null
        : score.raw_score;
    const submitted = raw !== null && Number.isFinite(Number(raw));
    if (submitted && Number(score.max_score || component.max_score) > 0) {
      current +=
        (Number(raw) / Number(score.max_score || component.max_score)) *
        Number(component.weight || 0);
      completed += Number(component.weight || 0);
    }
    return {
      component_id: component.component_id,
      raw_score: submitted ? Number(raw) : null,
      max_score: Number(score.max_score || component.max_score),
      submitted,
      late_days: Number(score.late_days || 0),
      teacher_note: score.teacher_note || "",
    };
  });
  return {
    ...row,
    component_scores,
    manual_adjustment: Number(row.manual_adjustment || 0),
    current_score: Number(current.toFixed(2)),
    current_weight_completed: Number(completed.toFixed(2)),
    projected_final_score_if_missing_zero: Number(current.toFixed(2)),
  };
}

function gradebookFromForm() {
  const data = new FormData(gradebookForm);
  const courseId =
    activePolicy?.course_id ||
    slug(
      [
        data.get("academic_year"),
        data.get("department_id"),
        data.get("course_name"),
      ].join("-")
    );
  const gradebookId =
    String(data.get("gradebook_id")) ||
    slug(
      [
        sessionTeacher?.teacher_id,
        data.get("academic_year"),
        data.get("class_group") || data.get("class_label"),
        courseId,
      ].join("-")
    );
  return {
    profile: {
      gradebook_id: gradebookId,
      owner_teacher_id: sessionTeacher?.teacher_id || "",
      owner_teacher_display_name: sessionTeacher?.display_name || "",
      academic_year: String(data.get("academic_year")),
      grade_year: String(data.get("grade_year")),
      department_id: String(data.get("department_id")),
      department_name: String(data.get("department_name")),
      class_group: String(data.get("class_group")),
      class_label: String(data.get("class_label")),
      course_id: courseId,
      course_name: String(data.get("course_name")),
      subject_name: String(data.get("subject_name")),
      policy_profile_id:
        String(data.get("policy_profile_id")) || activePolicy?.profile_id || "",
      created_at:
        activeGradebook?.profile?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    components: componentsFromForm(),
    roster: rosterFromForm(),
    rows: gradebookRowsFromTable(),
  };
}

function populateGradebook(gradebook) {
  activeGradebook = clone(gradebook);
  activeFinalizationStatus = null;
  componentList.innerHTML = "";
  rosterList.innerHTML = "";
  [
    "gradebook_id",
    "academic_year",
    "grade_year",
    "department_id",
    "department_name",
    "class_group",
    "class_label",
    "course_name",
    "subject_name",
    "policy_profile_id",
  ].forEach(field => setForm(gradebookForm, field, gradebook.profile[field]));
  document.querySelector("#export-gradebook").href =
    `/api/gradebooks/${encodeURIComponent(gradebook.profile.gradebook_id)}/export`;
  gradebook.components.forEach(componentRow);
  gradebook.roster.forEach(rosterRow);
  renderWeightTotal();
  renderGradebookTable();
  renderFinalizationStatus(null);
  refreshGradebookFinalizationStatus().catch(() => {});
}

async function refreshGradebookFinalizationStatus() {
  if (!activeGradebook?.profile?.gradebook_id) return null;
  const gradebookId = encodeURIComponent(activeGradebook.profile.gradebook_id);
  const checkpointHash = getExternalCheckpointHash();
  const checkpointQuery = checkpointHash
    ? `?external_checkpoint_hash=${encodeURIComponent(checkpointHash)}`
    : "";
  activeFinalizationStatus = await request(
    `/api/gradebooks/${gradebookId}/finalization-status${checkpointQuery}`
  );
  const ledgerStatus = await request(`/api/gradebooks/${gradebookId}/ledger-status`);
  renderFinalizationStatus(activeFinalizationStatus, ledgerStatus);
  return activeFinalizationStatus;
}

function getExternalCheckpointHash() {
  return (
    document.querySelector("#external-checkpoint-hash")?.value || ""
  ).trim();
}

function finalizationExplanation(status) {
  if (!status?.has_finalization) return t("finalizationMissingExplanation");
  return status.matches_finalized_snapshot
    ? t("finalizationMatchExplanation")
    : t("finalizationMismatchExplanation");
}

function renderFinalizationStatus(status, ledgerStatus = null) {
  const warning = document.querySelector("#gradebook-finalization-warning");
  const result = document.querySelector("#gradebook-finalization-result");
  if (warning) {
    warning.hidden = !status?.has_finalization;
    warning.textContent = status?.has_finalization
      ? t("finalizedEditWarning")
      : "";
  }
  if (!result || result.hidden || !status) return;
  const checkpointLine =
    status.checkpoint_matches === undefined
      ? "--"
      : status.checkpoint_matches
        ? "MATCH"
        : "MISMATCH";
  const ledgerHtml = ledgerStatus
    ? `<h3>${esc(t("ledgerChainStatus"))}</h3><div class="hash-grid"><div><span>${esc(t("ledgerChainStatus"))}</span><strong>${esc(ledgerStatus.status)}</strong></div><div><span>${esc(t("ledgerEventCount"))}</span><strong>${esc(String(ledgerStatus.event_count))}</strong></div><div><span>${esc(t("latestLedgerHash"))}</span><code>${esc(ledgerStatus.latest_entry_hash || "--")}</code></div></div><p>${esc(ledgerStatus.explanation || "")}</p>`
    : "";
  result.innerHTML = `<h3>${esc(t("verifyFinalizedState"))}</h3><div class="hash-grid"><div><span>${esc(t("finalizedHash"))}</span><code>${esc(status.finalized_hash || "--")}</code></div><div><span>${esc(t("currentHash"))}</span><code>${esc(status.current_hash || "--")}</code></div><div><span>${esc(t("finalizationResult"))}</span><strong>${esc(status.status_label)}</strong></div><div><span>${esc(t("trustStatus"))}</span><strong>${esc(status.trust_status || "local_only")}</strong></div><div><span>${esc(t("checkpointMatches"))}</span><strong>${esc(checkpointLine)}</strong></div><div><span>${esc(t("externalCheckpointHash"))}</span><code>${esc(status.external_checkpoint_hash || "--")}</code></div></div><p>${esc(finalizationExplanation(status))}</p>${status.checkpoint_warning ? `<p class="warning-line">${esc(status.checkpoint_warning)}</p>` : ""}<p class="field-help">${esc(t("checkpointSaveInstruction"))}</p><button id="copy-checkpoint-hash" class="button secondary" type="button" ${status.finalized_hash ? "" : "disabled"}>${esc(t("copyCheckpointHash"))}</button><p class="field-help">${esc(t("localVerificationRecord"))}</p>${ledgerHtml}`;
}

function seedGradebookFromPolicy() {
  if (!activePolicy) return;
  const gradebook = {
    profile: {
      gradebook_id: "",
      owner_teacher_id: sessionTeacher?.teacher_id || "",
      owner_teacher_display_name: sessionTeacher?.display_name || "",
      academic_year: activePolicy.academic_year,
      grade_year: activePolicy.grade_year,
      department_id: activePolicy.department_id,
      department_name: activePolicy.department_name,
      class_group: activePolicy.class_group,
      class_label: activePolicy.class_label,
      course_id: activePolicy.course_id,
      course_name: activePolicy.course_name,
      subject_name: activePolicy.subject_name,
      policy_profile_id: activePolicy.profile_id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    components: [
      { ...componentTemplate(1), component_id: "ATTENDANCE" },
      { ...componentTemplate(2), component_id: "PARTICIPATION" },
      {
        ...componentTemplate(3),
        component_id: "QUIZ-1",
        component_name: "Quiz 1",
      },
      {
        ...componentTemplate(3),
        component_id: "QUIZ-2",
        component_name: "Quiz 2",
      },
      { ...componentTemplate(4), component_id: "MIDTERM" },
      { ...componentTemplate(5), component_id: "FINAL" },
    ],
    roster: [],
    rows: [],
  };
  populateGradebook(gradebook);
}

function componentScore(row, componentId) {
  return (row.component_scores || []).find(
    score => score.component_id === componentId
  );
}

function remainingComponents(row) {
  const entered = new Set(
    (row.component_scores || [])
      .filter(score => score.submitted)
      .map(score => score.component_id)
  );
  return componentsFromForm()
    .filter(component => !entered.has(component.component_id))
    .map(component => component.component_name);
}

function requiredAverage(current, remaining, threshold) {
  if (remaining <= 0) return null;
  return Number((((threshold - current) / remaining) * 100).toFixed(2));
}

function rowRemainingWeight(row) {
  return Math.max(0, 100 - Number(row.current_weight_completed || 0));
}

function formatRequiredScore(value) {
  if (value === null) return "--";
  if (value > 100) return t("impossibleRequiredScore");
  if (value <= 0) return t("alreadySatisfiedRequiredScore");
  return `${value.toFixed(2)}%`;
}

function rowHasAttendanceRisk(row) {
  const total = Number(row.attendance?.total_classes || 0);
  const absent = Number(row.attendance?.absent_classes || 0);
  return (
    total > 0 &&
    activePolicy?.attendance_rule &&
    absent / total > Number(activePolicy.attendance_rule.absence_threshold_ratio)
  );
}

function renderGradebookSummaryCards(rows, components, roster) {
  const node = document.querySelector("#gradebook-summary-cards");
  if (!components.length || !roster.length) {
    node.innerHTML = "";
    return;
  }
  const componentById = new Map(
    components.map(component => [component.component_id, component])
  );
  const submittedComponentIds = new Set(
    rows.flatMap(row =>
      (row.component_scores || [])
        .filter(score => score.submitted)
        .map(score => score.component_id)
    )
  );
  const completedWeight = [...submittedComponentIds].reduce(
    (total, componentId) =>
      total + Number(componentById.get(componentId)?.weight || 0),
    0
  );
  const cards = [
    [t("classSize"), roster.length],
    [t("classCompletedWeight"), `${completedWeight.toFixed(2)}%`],
    [t("classRemainingWeight"), `${Math.max(0, 100 - completedWeight).toFixed(2)}%`],
    [t("studentsAttendanceRisk"), rows.filter(rowHasAttendanceRisk).length],
    [
      t("studentsMissingComponents"),
      rows.filter(row => remainingComponents(row).length).length,
    ],
    [
      t("receiptsGenerated"),
      rows.filter(row => row.verification_status === "receipt_generated")
        .length,
    ],
  ];
  node.innerHTML = cards
    .map(
      ([label, value]) =>
        `<article><span>${esc(label)}</span><strong>${esc(value)}</strong></article>`
    )
    .join("");
}

function renderStudentProgress(row, entry) {
  const remaining = rowRemainingWeight(row);
  const requiredA = requiredAverage(row.current_score, remaining, 80);
  const requiredB = requiredAverage(row.current_score, remaining, 70);
  const total = Number(row.attendance?.total_classes || 0);
  const absent = Number(row.attendance?.absent_classes || 0);
  const attendanceRisk = rowHasAttendanceRisk(row);
  const breakdown = componentsFromForm()
    .map(component => {
      const score = componentScore(row, component.component_id);
      return `<li><strong>${esc(component.component_name)}</strong>: ${
        score?.submitted
          ? `${esc(score.raw_score)} / ${esc(score.max_score)}`
          : esc(t("unsubmitted"))
      } · ${esc(component.weight)}%</li>`;
    })
    .join("");
  document.querySelector("#student-progress").innerHTML =
    `<h3>${esc(entry.student_display_name || entry.student_ref)}</h3><div class="progress-grid"><div><span>${esc(t("currentScore"))}</span><strong>${row.current_score.toFixed(2)}</strong></div><div><span>${esc(t("completedWeight"))}</span><strong>${row.current_weight_completed.toFixed(2)}%</strong></div><div><span>${esc(t("remainingWeight"))}</span><strong>${remaining.toFixed(2)}%</strong></div><div><span>${esc(t("linkedReceiptStatus"))}</span><strong>${esc(row.verification_status)}</strong></div><div><span>${esc(t("attendanceRisk"))}</span><strong>${attendanceRisk ? esc(t("attendanceExceeded")) : esc(t("attendanceWithin"))}</strong><small>${esc(absent)} / ${esc(total)}</small></div><div><span>${esc(t("requiredForA"))}</span><strong>${esc(formatRequiredScore(requiredA))}</strong></div><div><span>${esc(t("requiredForB"))}</span><strong>${esc(formatRequiredScore(requiredB))}</strong></div><div><span>${esc(t("remainingComponents"))}</span><strong>${esc(remainingComponents(row).join(", ") || "--")}</strong></div></div><h4>${esc(t("componentBreakdown"))}</h4><ul class="component-breakdown">${breakdown}</ul><button type="button" class="button primary compact progress-receipt">${esc(t("generateReceipt"))}</button><p class="field-help">${esc(t("requiredScoreDisclaimer"))}</p>`;
  document
    .querySelector("#student-progress .progress-receipt")
    .addEventListener("click", async () => {
      await saveGradebookFromUi(false);
      await generateGradebookReceipt(entry.student_ref);
    });
}

function renderGradebookTable() {
  const table = document.querySelector("#gradebook-table");
  const components = componentsFromForm();
  const roster = rosterFromForm();
  const rows = gradebookRowsFromTable();
  if (activeGradebook) activeGradebook.rows = rows;
  renderGradebookSummaryCards(rows, components, roster);
  if (!components.length || !roster.length) {
    table.innerHTML = "";
    document.querySelector("#student-progress").innerHTML = `<p>${esc(
      t("selectStudentProgress")
    )}</p>`;
    return;
  }
  table.innerHTML = `<thead><tr><th>${esc(t("studentRef"))}</th><th>${esc(t("studentDisplayName"))}</th>${components.map(component => `<th>${esc(component.component_name)}</th>`).join("")}<th>${esc(t("manualAdjustment"))}</th><th>${esc(t("currentScore"))}</th><th>${esc(t("completedWeight"))}</th><th>${esc(t("remainingWeight"))}</th><th>${esc(t("status"))}</th><th>${esc(t("generateReceipt"))}</th></tr></thead><tbody></tbody>`;
  const body = table.querySelector("tbody");
  roster.forEach(entry => {
    const row = rows.find(
      candidate => candidate.student_ref === entry.student_ref
    );
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${esc(entry.student_ref)}</td><td>${esc(entry.student_display_name)}</td>${components
      .map(component => {
        const score = componentScore(row, component.component_id);
        return `<td><input data-score-student="${esc(entry.student_ref)}" data-component-id="${esc(component.component_id)}" data-max-score="${esc(component.max_score)}" type="number" min="0" max="${esc(component.max_score)}" step="${scoreStep()}" value="${score?.submitted ? esc(score.raw_score) : ""}" placeholder=""></td>`;
      })
      .join(
        ""
      )}<td><input data-manual-student="${esc(entry.student_ref)}" type="number" step="1" value="${esc(row.manual_adjustment || 0)}"></td><td>${row.current_score.toFixed(2)}</td><td>${row.current_weight_completed.toFixed(2)}%</td><td>${rowRemainingWeight(row).toFixed(2)}%</td><td>${esc(row.verification_status)}</td><td><button type="button" class="button secondary gradebook-receipt" data-student-ref="${esc(entry.student_ref)}">${esc(t("generateReceipt"))}</button></td>`;
    tr.addEventListener("click", event => {
      if (event.target.matches("input,button")) return;
      renderStudentProgress(row, entry);
    });
    tr.querySelectorAll("input").forEach(input =>
      input.addEventListener("input", () => {
        if (activeGradebook) activeGradebook.rows = gradebookRowsFromTable();
        renderGradebookTable();
      })
    );
    tr.querySelector(".gradebook-receipt").addEventListener(
      "click",
      async () => {
        await saveGradebookFromUi(false);
        await generateGradebookReceipt(entry.student_ref);
      }
    );
    body.append(tr);
  });
}

async function loadGradebooks(selected) {
  const { gradebooks } = await request("/api/gradebooks"),
    select = document.querySelector("#gradebook-select"),
    list = document.querySelector("#gradebook-list");
  select.innerHTML = `<option value="">${esc(t("newGradebook"))}</option>`;
  list.innerHTML = "";
  gradebooks.forEach(gradebook => {
    const option = document.createElement("option");
    option.value = gradebook.gradebook_id;
    option.textContent = `${gradebook.academic_year} / ${gradebook.class_label} / ${gradebook.course_name}`;
    select.append(option);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "record-card";
    button.innerHTML = `<strong>${esc(gradebook.class_label || gradebook.class_group)}</strong><span>${esc(gradebook.academic_year)} / ${esc(gradebook.department_name)} / ${esc(gradebook.course_name)}</span><span>${esc(gradebook.student_refs.length)} students · ${esc(gradebook.component_names.join(", "))}</span>`;
    button.addEventListener("click", async () => {
      const { gradebook: full } = await request(
        `/api/gradebooks/${encodeURIComponent(gradebook.gradebook_id)}`
      );
      populateGradebook(full);
      select.value = full.profile.gradebook_id;
    });
    list.append(button);
  });
  if (selected) select.value = selected;
}

async function saveGradebookFromUi(showStatus = true) {
  const status = document.querySelector("#gradebook-error");
  status.textContent = "";
  if (activeFinalizationStatus?.has_finalization && showStatus) {
    document.querySelector("#gradebook-finalization-warning").hidden = false;
    document.querySelector("#gradebook-finalization-warning").textContent =
      t("finalizedEditWarning");
  }
  const { gradebook } = await request("/api/gradebooks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(gradebookFromForm()),
  });
  populateGradebook(gradebook);
  await refreshGradebookFinalizationStatus();
  await loadGradebooks(gradebook.profile.gradebook_id);
  if (showStatus) {
    status.className = "status-line";
    status.textContent = t("gradebookSaved");
  }
  return gradebook;
}

async function generateGradebookReceipt(studentRef) {
  const status = document.querySelector("#gradebook-error");
  try {
    const { record, gradebook, result } = await request(
      `/api/gradebooks/${encodeURIComponent(activeGradebook.profile.gradebook_id)}/generate-record/${encodeURIComponent(studentRef)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ language }),
      }
    );
    populateGradebook(gradebook);
    renderResult(result);
    await searchRecords();
    showRecord(record);
    status.className = "status-line";
    status.textContent = t("receiptGeneratedFromGradebook");
  } catch (reason) {
    status.className = "error";
    status.textContent = reason.message;
  }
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
document
  .querySelector("#gradebook-select")
  .addEventListener("change", async event => {
    if (!event.target.value) return;
    const { gradebook } = await request(
      `/api/gradebooks/${encodeURIComponent(event.target.value)}`
    );
    populateGradebook(gradebook);
  });
document.querySelector("#new-gradebook").addEventListener("click", () => {
  activeGradebook = null;
  seedGradebookFromPolicy();
});
document
  .querySelector("#create-demo-gradebook")
  .addEventListener("click", async () => {
    const status = document.querySelector("#gradebook-error");
    status.textContent = "";
    try {
      const { policy, gradebook } = await request("/api/gradebooks/demo", {
        method: "POST",
      });
      populatePolicy(policy);
      activatePolicy(policy);
      populateGradebook(gradebook);
      await loadPolicies(policy.profile_id);
      await loadGradebooks(gradebook.profile.gradebook_id);
      status.className = "status-line";
      status.textContent = t("demoClassCreated");
    } catch (reason) {
      status.className = "error";
      status.textContent = reason.message;
    }
  });
document.querySelector("#add-component").addEventListener("click", () => {
  componentRow();
  renderGradebookTable();
});
document.querySelector("#add-roster-row").addEventListener("click", () => {
  rosterRow({
    student_ref: `A${String(rosterList.children.length + 1).padStart(3, "0")}`,
    student_display_name: `Student ${rosterList.children.length + 1}`,
  });
  renderGradebookTable();
});
document.querySelector("#import-roster").addEventListener("click", async () => {
  const { roster } = await request("/api/gradebooks/parse-roster", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      text: document.querySelector("#roster-paste").value,
    }),
  });
  roster.forEach(rosterRow);
  renderGradebookTable();
});
document.querySelector("#import-scores").addEventListener("click", async () => {
  const status = document.querySelector("#gradebook-error");
  try {
    const saved = await saveGradebookFromUi(false);
    const { gradebook, unknown_student_refs, unknown_component_names } =
      await request(
        `/api/gradebooks/${encodeURIComponent(saved.profile.gradebook_id)}/scores`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            csv: document.querySelector("#score-paste").value,
          }),
        }
      );
    populateGradebook(gradebook);
    status.className =
      unknown_student_refs.length || unknown_component_names.length
        ? "error"
        : "status-line";
    status.textContent = `${t("scoreImportDone")}${
      unknown_student_refs.length || unknown_component_names.length
        ? ` Unknown: ${[
            ...unknown_student_refs,
            ...unknown_component_names,
          ].join(", ")}`
        : ""
    }`;
  } catch (reason) {
    status.className = "error";
    status.textContent = reason.message;
  }
});
document
  .querySelector("#finalize-gradebook")
  .addEventListener("click", async () => {
    const status = document.querySelector("#gradebook-error");
    status.textContent = "";
    try {
      const saved = await saveGradebookFromUi(false);
      const { status: finalizationStatus } = await request(
        `/api/gradebooks/${encodeURIComponent(saved.profile.gradebook_id)}/finalize`,
        { method: "POST" }
      );
      activeFinalizationStatus = finalizationStatus;
      const result = document.querySelector("#gradebook-finalization-result");
      result.hidden = false;
      await refreshGradebookFinalizationStatus();
      status.className = "status-line";
      status.textContent = t("gradebookFinalized");
    } catch (reason) {
      status.className = "error";
      status.textContent = reason.message;
    }
  });
document
  .querySelector("#verify-gradebook-finalization")
  .addEventListener("click", async () => {
    const status = document.querySelector("#gradebook-error");
    status.textContent = "";
    try {
      const result = document.querySelector("#gradebook-finalization-result");
      result.hidden = false;
      renderFinalizationStatus(await refreshGradebookFinalizationStatus());
    } catch (reason) {
      status.className = "error";
      status.textContent = reason.message;
    }
  });
document
  .querySelector("#export-evidence-pack")
  .addEventListener("click", async () => {
    const status = document.querySelector("#gradebook-error");
    status.textContent = "";
    try {
      const saved = await saveGradebookFromUi(false);
      const checkpointHash = getExternalCheckpointHash();
      const checkpointQuery = checkpointHash
        ? `?external_checkpoint_hash=${encodeURIComponent(checkpointHash)}`
        : "";
      window.location.href = `/api/gradebooks/${encodeURIComponent(saved.profile.gradebook_id)}/evidence-pack${checkpointQuery}`;
      status.className = "status-line";
      status.textContent = t("evidencePackExported");
    } catch (reason) {
      status.className = "error";
      status.textContent = reason.message;
    }
  });
document.addEventListener("click", async event => {
  if (event.target?.id !== "copy-checkpoint-hash") return;
  const hash = activeFinalizationStatus?.finalized_hash || "";
  if (!hash) return;
  await navigator.clipboard.writeText(hash);
  const status = document.querySelector("#gradebook-error");
  status.className = "status-line";
  status.textContent = t("hashCopied");
});
gradebookForm.addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.checkValidity()) return;
  try {
    await saveGradebookFromUi(true);
  } catch (reason) {
    const status = document.querySelector("#gradebook-error");
    status.className = "error";
    status.textContent = reason.message;
  }
});
document
  .querySelector("#gradebook-search-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const params = new URLSearchParams(new FormData(form)),
      { gradebooks } = await request(`/api/gradebooks?${params}`),
      list = document.querySelector("#gradebook-list");
    list.innerHTML = "";
    gradebooks.forEach(gradebook => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "record-card";
      button.innerHTML = `<strong>${esc(gradebook.class_label || gradebook.class_group)}</strong><span>${esc(gradebook.academic_year)} / ${esc(gradebook.department_name)} / ${esc(gradebook.course_name)}</span><span>${esc(gradebook.student_refs.join(", "))}</span>`;
      button.addEventListener("click", async () => {
        const { gradebook: full } = await request(
          `/api/gradebooks/${encodeURIComponent(gradebook.gradebook_id)}`
        );
        populateGradebook(full);
      });
      list.append(button);
    });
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

function renderFeedbackList(feedback) {
  const list = document.querySelector("#feedback-list");
  if (!feedback.length) {
    list.innerHTML = `<p>${esc(t("noFeedback"))}</p>`;
    return;
  }
  list.innerHTML = feedback
    .map(
      entry =>
        `<article class="record-card static-card"><strong>${esc(entry.teacher_display_name)} · ${esc(new Date(entry.created_at).toLocaleString())}</strong><span>${esc(entry.gradebook_id || "-")}</span><span>${esc(entry.answers.explain_grades || "-")}</span><span>${esc(entry.answers.still_annoying || "-")}</span></article>`
    )
    .join("");
}

async function loadFeedback() {
  const { feedback } = await request("/api/feedback");
  renderFeedbackList(feedback);
}

document.querySelector("#feedback-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#feedback-status");
  status.textContent = "";
  try {
    await request("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        gradebook_id: activeGradebook?.profile?.gradebook_id,
        answers: formObject(form),
      }),
    });
    form.reset();
    status.className = "status-line";
    status.textContent = t("feedbackSaved");
    await loadFeedback();
  } catch (reason) {
    status.className = "error";
    status.textContent = reason.message;
  }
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
  await loadGradebooks();
  applyLanguage();
  await searchRecords();
  await loadFeedback();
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
    const form = event.currentTarget;
    const error = document.querySelector("#auth-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(form)),
      });
      form.reset();
      await acceptSession(teacher);
    } catch (reason) {
      error.textContent = reason.message;
    }
  });

document
  .querySelector("#setup-form")
  .addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const error = document.querySelector("#auth-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/setup-admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(form)),
      });
      form.reset();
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
    const form = event.currentTarget;
    const error = document.querySelector("#password-error");
    error.textContent = "";
    try {
      const { teacher } = await request("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(formObject(form)),
      });
      form.reset();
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
    const form = event.currentTarget;
    const status = document.querySelector("#teacher-error");
    status.textContent = "";
    try {
      await request("/api/auth/create-teacher", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...formObject(form),
          must_change_password: true,
        }),
      });
      form.reset();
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
