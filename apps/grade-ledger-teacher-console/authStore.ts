import { mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { join } from "path";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { STORE_ROOT, safeId } from "./localStore";

export type TeacherRole = "teacher" | "admin";

export type TeacherAccount = {
  teacher_id: string;
  display_name: string;
  department_id: string;
  department_name: string;
  role: TeacherRole;
  password_hash: string;
  password_salt: string;
  must_change_password: boolean;
  created_at: string;
  last_login_at: string | null;
};

export type PublicTeacherAccount = Omit<
  TeacherAccount,
  "password_hash" | "password_salt"
>;

type LocalSession = {
  token_hash: string;
  teacher_id: string;
  created_at: string;
  expires_at: string;
};

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function paths(root = STORE_ROOT) {
  const auth = join(root, "auth");
  return {
    auth,
    teachers: join(auth, "teachers.json"),
    sessions: join(auth, "sessions.json"),
  };
}

function writeJson(path: string, value: unknown): void {
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function readJson<T>(path: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function ensureAuthStore(root = STORE_ROOT): void {
  const value = paths(root);
  mkdirSync(value.auth, { recursive: true });
  try {
    readFileSync(value.teachers, "utf8");
  } catch {
    writeJson(value.teachers, []);
  }
  try {
    readFileSync(value.sessions, "utf8");
  } catch {
    writeJson(value.sessions, []);
  }
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${field} is required.`);
  return value.trim();
}

function validatePassword(password: unknown): string {
  const value = requireText(password, "password");
  if (value.length < 10)
    throw new Error("password must be at least 10 characters.");
  return value;
}

function tokenHash(token: string): string {
  return scryptSync(token, "novara-local-session", 32).toString("hex");
}

export function hashPassword(
  password: string,
  salt = randomBytes(16).toString("hex")
) {
  return {
    password_salt: salt,
    password_hash: scryptSync(validatePassword(password), salt, 64).toString(
      "hex"
    ),
  };
}

export function verifyPassword(
  password: string,
  account: Pick<TeacherAccount, "password_hash" | "password_salt">
): boolean {
  try {
    const candidate = scryptSync(password, account.password_salt, 64);
    const stored = Buffer.from(account.password_hash, "hex");
    return (
      stored.length === candidate.length && timingSafeEqual(stored, candidate)
    );
  } catch {
    return false;
  }
}

export function publicTeacher(account: TeacherAccount): PublicTeacherAccount {
  const { password_hash: _hash, password_salt: _salt, ...safe } = account;
  return safe;
}

export function listTeacherAccounts(root = STORE_ROOT): TeacherAccount[] {
  ensureAuthStore(root);
  return readJson<TeacherAccount[]>(paths(root).teachers, []).sort((a, b) =>
    a.display_name.localeCompare(b.display_name)
  );
}

export function listPublicTeachers(root = STORE_ROOT): PublicTeacherAccount[] {
  return listTeacherAccounts(root).map(publicTeacher);
}

export function teacherCount(root = STORE_ROOT): number {
  return listTeacherAccounts(root).length;
}

export function getTeacherAccount(
  teacherId: string,
  root = STORE_ROOT
): TeacherAccount | null {
  const id = safeId(teacherId);
  return (
    listTeacherAccounts(root).find(account => account.teacher_id === id) || null
  );
}

export function createTeacherAccount(
  input: {
    teacher_id: string;
    display_name: string;
    department_id: string;
    department_name: string;
    role: TeacherRole;
    password: string;
    must_change_password?: boolean;
  },
  root = STORE_ROOT
): TeacherAccount {
  ensureAuthStore(root);
  const accounts = listTeacherAccounts(root);
  const teacherId = safeId(requireText(input.teacher_id, "teacher_id"));
  if (accounts.some(account => account.teacher_id === teacherId))
    throw new Error("teacher_id already exists.");
  if (input.role !== "teacher" && input.role !== "admin")
    throw new Error("role must be teacher or admin.");
  const password = hashPassword(input.password);
  const account: TeacherAccount = {
    teacher_id: teacherId,
    display_name: requireText(input.display_name, "display_name"),
    department_id: requireText(input.department_id, "department_id"),
    department_name: requireText(input.department_name, "department_name"),
    role: input.role,
    password_hash: password.password_hash,
    password_salt: password.password_salt,
    must_change_password: Boolean(input.must_change_password),
    created_at: new Date().toISOString(),
    last_login_at: null,
  };
  accounts.push(account);
  writeJson(paths(root).teachers, accounts);
  return account;
}

export function setupAdmin(
  input: Omit<Parameters<typeof createTeacherAccount>[0], "role">,
  root = STORE_ROOT
): TeacherAccount {
  if (teacherCount(root) !== 0)
    throw new Error("Initial admin setup is no longer available.");
  return createTeacherAccount({ ...input, role: "admin" }, root);
}

export function authenticateTeacher(
  teacherId: string,
  password: string,
  root = STORE_ROOT
): TeacherAccount | null {
  const account = getTeacherAccount(teacherId, root);
  if (!account || !verifyPassword(password, account)) return null;
  const accounts = listTeacherAccounts(root);
  const updated = { ...account, last_login_at: new Date().toISOString() };
  writeJson(
    paths(root).teachers,
    accounts.map(candidate =>
      candidate.teacher_id === updated.teacher_id ? updated : candidate
    )
  );
  return updated;
}

export function changeTeacherPassword(
  teacherId: string,
  currentPassword: string,
  newPassword: string,
  root = STORE_ROOT
): TeacherAccount {
  const account = getTeacherAccount(teacherId, root);
  if (!account || !verifyPassword(currentPassword, account))
    throw new Error("Current password is incorrect.");
  const password = hashPassword(newPassword);
  const updated: TeacherAccount = {
    ...account,
    ...password,
    must_change_password: false,
  };
  writeJson(
    paths(root).teachers,
    listTeacherAccounts(root).map(candidate =>
      candidate.teacher_id === teacherId ? updated : candidate
    )
  );
  return updated;
}

export function createSession(
  teacherId: string,
  root = STORE_ROOT
): { token: string; expires_at: string } {
  ensureAuthStore(root);
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();
  const sessions = readJson<LocalSession[]>(paths(root).sessions, []).filter(
    session =>
      Date.parse(session.expires_at) > now && session.teacher_id !== teacherId
  );
  sessions.push({
    token_hash: tokenHash(token),
    teacher_id: teacherId,
    created_at: new Date(now).toISOString(),
    expires_at: expiresAt,
  });
  writeJson(paths(root).sessions, sessions);
  return { token, expires_at: expiresAt };
}

export function getSessionTeacher(
  token: string | undefined,
  root = STORE_ROOT
): TeacherAccount | null {
  if (!token) return null;
  ensureAuthStore(root);
  const now = Date.now();
  const sessions = readJson<LocalSession[]>(paths(root).sessions, []);
  const active = sessions.filter(
    session => Date.parse(session.expires_at) > now
  );
  if (active.length !== sessions.length)
    writeJson(paths(root).sessions, active);
  const hash = tokenHash(token);
  const session = active.find(candidate => candidate.token_hash === hash);
  return session ? getTeacherAccount(session.teacher_id, root) : null;
}

export function deleteSession(
  token: string | undefined,
  root = STORE_ROOT
): void {
  if (!token) return;
  ensureAuthStore(root);
  const hash = tokenHash(token);
  writeJson(
    paths(root).sessions,
    readJson<LocalSession[]>(paths(root).sessions, []).filter(
      session => session.token_hash !== hash
    )
  );
}
