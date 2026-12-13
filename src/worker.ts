interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  DB: D1Database;
  SESSION_SECRET?: string;
}

interface UserRow {
  id: string;
  name: string;
  role_key: string;
  company: string;
  salt: string;
  password_hash: string;
  active: number;
  created_at?: string;
  updated_at?: string;
}

const ROLES_META: Record<string, { level: number; name: string; canViewAll: boolean }> = {
  CEO:      { level: 1, name: "Chủ tịch / CEO", canViewAll: true },
  CSO:      { level: 2, name: "Phó Chủ tịch / CSO", canViewAll: true },
  DIRECTOR: { level: 3, name: "Giám đốc", canViewAll: false },
  MANAGER:  { level: 4, name: "Trưởng phòng", canViewAll: false },
  LEADER:   { level: 5, name: "Tổ trưởng", canViewAll: false },
  STAFF:    { level: 6, name: "Nhân viên", canViewAll: false },
};

const SESSION_COOKIE = "vps_session";
const SESSION_TTL_SEC = 8 * 60 * 60; // 8 hours
const MAX_FAILS = 5;
const LOCKOUT_MS = 60 * 1000;
const PBKDF2_ITERATIONS = 100000;

const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com data:; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https://docs.google.com https://*.googleusercontent.com; " +
    "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self';",
};

const BLOCKED_PATH_RE =
  /^\/(\.git|\.env|history_snapshots|server\.py|all_scanned_google_sheets_data\.json|parsed_dashboard_data\.json|.*\.py$|.*\.log$)/i;

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function generateSaltHex(len = 16): string {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function hashPasswordPBKDF2(password: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMat = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMat,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSign(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return bytesToHex(new Uint8Array(sig));
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64: string): string {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function getCookie(request: Request, name: string): string | null {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      if (k === name) return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function getSigningSecret(env: Env): string {
  if (!env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is not configured");
  }
  return env.SESSION_SECRET;
}

async function createSessionToken(userId: string, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload = toBase64Url(JSON.stringify({ id: userId, iat: now, exp: now + SESSION_TTL_SEC }));
  const sig = await hmacSign(payload, secret);
  return `${payload}.${sig}`;
}

function formatPublicUser(row: UserRow) {
  const roleKey = ROLES_META[row.role_key] ? row.role_key : "STAFF";
  return {
    id: row.id,
    name: row.name,
    role_key: roleKey,
    role: ROLES_META[roleKey],
    company: row.company,
    active: row.active === 1,
    updated_at: row.updated_at || "",
  };
}

async function getAuthenticatedUser(request: Request, env: Env): Promise<UserRow | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = await hmacSign(payload, getSigningSecret(env));
  if (!timingSafeEqualHex(sig, expectedSig)) return null;

  let parsed: { id?: string; exp?: number };
  try {
    parsed = JSON.parse(fromBase64Url(payload));
  } catch {
    return null;
  }
  if (!parsed.id || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;

  const row = await env.DB.prepare(
    "SELECT id, name, role_key, company, salt, password_hash, active, updated_at FROM users WHERE id = ? AND active = 1"
  )
    .bind(parsed.id)
    .first<UserRow>();
  return row || null;
}

function isAdminUser(user: UserRow | null): boolean {
  if (!user) return false;
  return user.id.toUpperCase() === "ADMIN" || (user.role_key === "CEO" && user.company === "all");
}

function makeSessionCookieHeader(token: string, maxAge = SESSION_TTL_SEC): string {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

async function checkRateLimit(db: D1Database, key: string): Promise<number> {
  const row = await db
    .prepare("SELECT fails, locked_until FROM login_attempts WHERE key = ?")
    .bind(key)
    .first<{ fails: number; locked_until: number }>();
  if (row && row.locked_until > Date.now()) {
    return Math.ceil((row.locked_until - Date.now()) / 1000);
  }
  return 0;
}

async function recordFailedLogin(db: D1Database, key: string): Promise<number> {
  const now = Date.now();
  const row = await db
    .prepare("SELECT fails, locked_until FROM login_attempts WHERE key = ?")
    .bind(key)
    .first<{ fails: number; locked_until: number }>();
  let fails = (row?.fails || 0) + 1;
  let lockedUntil = 0;
  if (fails >= MAX_FAILS) {
    lockedUntil = now + LOCKOUT_MS;
    fails = 0;
  }
  await db
    .prepare(
      "INSERT INTO login_attempts (key, fails, locked_until, updated_at) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT(key) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until, updated_at = excluded.updated_at"
    )
    .bind(key, fails, lockedUntil, now)
    .run();
  return lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0;
}

async function clearFailedLogin(db: D1Database, key: string): Promise<void> {
  await db.prepare("DELETE FROM login_attempts WHERE key = ?").bind(key).run();
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  // 1. POST /api/auth/login
  if (path === "/api/auth/login" && method === "POST") {
    let body: { username?: string; password?: string };
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "Dữ liệu đăng nhập không hợp lệ." }, 400);
    }
    const username = String(body.username || "").trim();
    const password = String(body.password || "").trim();
    if (!username || !password) {
      return jsonResponse({ ok: false, error: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu." }, 400);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const userKey = `user:${username.toUpperCase()}`;
    const ipKey = `ip:${ip}`;
    const rem = Math.max(await checkRateLimit(env.DB, userKey), await checkRateLimit(env.DB, ipKey));
    if (rem > 0) {
      return jsonResponse(
        { ok: false, error: `Tài khoản tạm khóa ${rem} giây do nhập sai nhiều lần.`, retryAfter: rem },
        429
      );
    }

    const row = await env.DB.prepare(
      "SELECT id, name, role_key, company, salt, password_hash, active, updated_at FROM users WHERE LOWER(id) = LOWER(?)"
    )
      .bind(username)
      .first<UserRow>();

    if (!row) {
      const lockSec = Math.max(await recordFailedLogin(env.DB, userKey), await recordFailedLogin(env.DB, ipKey));
      return jsonResponse(
        {
          ok: false,
          error: lockSec > 0
            ? `Tài khoản tạm khóa ${lockSec} giây do nhập sai nhiều lần.`
            : "Sai tên đăng nhập hoặc mật khẩu.",
          retryAfter: lockSec,
        },
        lockSec > 0 ? 429 : 401
      );
    }

    if (row.active !== 1) {
      return jsonResponse({ ok: false, error: "Tài khoản này đã bị quản trị viên tạm khóa." }, 403);
    }

    const computedHash = await hashPasswordPBKDF2(password, row.salt);
    if (!timingSafeEqualHex(computedHash, row.password_hash)) {
      const lockSec = Math.max(await recordFailedLogin(env.DB, userKey), await recordFailedLogin(env.DB, ipKey));
      return jsonResponse(
        {
          ok: false,
          error: lockSec > 0
            ? `Tài khoản tạm khóa ${lockSec} giây do nhập sai nhiều lần.`
            : "Sai tên đăng nhập hoặc mật khẩu.",
          retryAfter: lockSec,
        },
        lockSec > 0 ? 429 : 401
      );
    }

    await clearFailedLogin(env.DB, userKey);
    await clearFailedLogin(env.DB, ipKey);

    const token = await createSessionToken(row.id, getSigningSecret(env));
    return jsonResponse(
      { ok: true, user: formatPublicUser(row) },
      200,
      { "Set-Cookie": makeSessionCookieHeader(token) }
    );
  }

  // 2. GET /api/auth/me
  if (path === "/api/auth/me" && method === "GET") {
    const user = await getAuthenticatedUser(request, env);
    if (!user) {
      return jsonResponse({ authenticated: false }, 401);
    }
    return jsonResponse({ authenticated: true, user: formatPublicUser(user) });
  }

  // 3. POST /api/auth/logout
  if (path === "/api/auth/logout" && method === "POST") {
    return jsonResponse({ ok: true }, 200, { "Set-Cookie": makeSessionCookieHeader("", 0) });
  }

  // 4. POST /api/auth/change-password (Self-service for all 200 employees)
  if (path === "/api/auth/change-password" && method === "POST") {
    const user = await getAuthenticatedUser(request, env);
    if (!user) return jsonResponse({ ok: false, error: "Chưa đăng nhập." }, 401);

    let body: { currentPassword?: string; newPassword?: string };
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "Dữ liệu không hợp lệ." }, 400);
    }
    const curPw = String(body.currentPassword || "").trim();
    const newPw = String(body.newPassword || "").trim();
    if (!curPw || newPw.length < 6) {
      return jsonResponse({ ok: false, error: "Mật khẩu mới phải có ít nhất 6 ký tự." }, 400);
    }

    const curHash = await hashPasswordPBKDF2(curPw, user.salt);
    if (!timingSafeEqualHex(curHash, user.password_hash)) {
      return jsonResponse({ ok: false, error: "Mật khẩu hiện tại không đúng." }, 403);
    }

    const newSalt = generateSaltHex(16);
    const newHash = await hashPasswordPBKDF2(newPw, newSalt);
    await env.DB.prepare(
      "UPDATE users SET salt = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?"
    )
      .bind(newSalt, newHash, user.id)
      .run();

    return jsonResponse({ ok: true, message: "Đổi mật khẩu thành công!" });
  }

  // 5. Admin User Management APIs (ADMIN / CEO only)
  if (path.startsWith("/api/admin/users")) {
    const actor = await getAuthenticatedUser(request, env);
    if (!isAdminUser(actor)) {
      return jsonResponse({ ok: false, error: "Không có quyền quản trị hệ thống." }, 403);
    }

    // GET /api/admin/users
    if (path === "/api/admin/users" && method === "GET") {
      const res = await env.DB.prepare(
        "SELECT id, name, role_key, company, active, created_at, updated_at FROM users ORDER BY CASE WHEN id='ADMIN' THEN 0 WHEN role_key='CEO' THEN 1 ELSE 2 END, company ASC, id ASC"
      ).all<UserRow>();
      return jsonResponse({
        ok: true,
        users: (res.results || []).map((r) => formatPublicUser(r)),
      });
    }

    // POST /api/admin/users (Create or Update single user)
    if (path === "/api/admin/users" && method === "POST") {
      let body: { id?: string; name?: string; role_key?: string; company?: string; password?: string; active?: boolean };
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: "JSON không hợp lệ." }, 400);
      }

      const id = String(body.id || "").trim().toUpperCase();
      const name = String(body.name || "").trim();
      const roleKey = ROLES_META[String(body.role_key || "").toUpperCase()]
        ? String(body.role_key).toUpperCase()
        : "STAFF";
      const company = String(body.company || "Tân Hồng Hà").trim();
      const password = String(body.password || "").trim();
      const active = body.active === false ? 0 : 1;

      if (!id || !/^[A-Z0-9._-]{2,40}$/.test(id)) {
        return jsonResponse({ ok: false, error: "Mã đăng nhập chỉ gồm chữ, số, '.', '_', '-' (2–40 ký tự)." }, 400);
      }
      if (!name) {
        return jsonResponse({ ok: false, error: "Vui lòng nhập tên hiển thị." }, 400);
      }

      const existing = await env.DB.prepare("SELECT id, salt, password_hash FROM users WHERE id = ?")
        .bind(id)
        .first<UserRow>();

      if (!existing && password.length < 6) {
        return jsonResponse({ ok: false, error: "Tài khoản mới cần mật khẩu tối thiểu 6 ký tự." }, 400);
      }
      if (password && password.length < 6) {
        return jsonResponse({ ok: false, error: "Mật khẩu mới phải có ít nhất 6 ký tự." }, 400);
      }

      const safeRoleKey = id === "ADMIN" ? "CEO" : roleKey;
      const safeCompany = id === "ADMIN" ? "all" : company;
      const safeActive = id === "ADMIN" ? 1 : active;

      if (existing) {
        if (password) {
          const salt = generateSaltHex(16);
          const hash = await hashPasswordPBKDF2(password, salt);
          await env.DB.prepare(
            "UPDATE users SET name = ?, role_key = ?, company = ?, active = ?, salt = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(name, safeRoleKey, safeCompany, safeActive, salt, hash, id)
            .run();
        } else {
          await env.DB.prepare(
            "UPDATE users SET name = ?, role_key = ?, company = ?, active = ?, updated_at = datetime('now') WHERE id = ?"
          )
            .bind(name, safeRoleKey, safeCompany, safeActive, id)
            .run();
        }
        return jsonResponse({ ok: true, mode: "updated", id });
      } else {
        const salt = generateSaltHex(16);
        const hash = await hashPasswordPBKDF2(password, salt);
        await env.DB.prepare(
          "INSERT INTO users (id, name, role_key, company, salt, password_hash, active) VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
          .bind(id, name, safeRoleKey, safeCompany, salt, hash, safeActive)
          .run();
        return jsonResponse({ ok: true, mode: "created", id }, 201);
      }
    }

    // POST /api/admin/users/bulk (Bulk import up to 300 employees from CSV/Excel)
    if (path === "/api/admin/users/bulk" && method === "POST") {
      let body: { rows?: Array<{ id?: string; password?: string; name?: string; role_key?: string; company?: string }> };
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: "Dữ liệu import không hợp lệ." }, 400);
      }
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, 300) : [];
      if (!rows.length) {
        return jsonResponse({ ok: false, error: "Không có dòng tài khoản nào để nhập." }, 400);
      }

      const stmts: D1PreparedStatement[] = [];
      const errors: string[] = [];
      let validCount = 0;

      for (let i = 0; i < rows.length; i++) {
        const r = rows[i] || {};
        const id = String(r.id || "").trim().toUpperCase();
        const pw = String(r.password || "").trim();
        const name = String(r.name || "").trim() || id;
        const rk = ROLES_META[String(r.role_key || "STAFF").trim().toUpperCase()]
          ? String(r.role_key || "STAFF").trim().toUpperCase()
          : "STAFF";
        const comp = String(r.company || "Tân Hồng Hà").trim();

        if (!id || !/^[A-Z0-9._-]{2,40}$/.test(id) || id === "ADMIN") {
          errors.push(`Dòng ${i + 1}: Mã '${id}' không hợp lệ.`);
          continue;
        }
        if (pw.length < 6) {
          errors.push(`Dòng ${i + 1} (${id}): Mật khẩu phải >= 6 ký tự.`);
          continue;
        }
        const salt = generateSaltHex(16);
        const hash = await hashPasswordPBKDF2(pw, salt);
        stmts.push(
          env.DB.prepare(
            "INSERT INTO users (id, name, role_key, company, salt, password_hash, active) VALUES (?, ?, ?, ?, ?, ?, 1) " +
              "ON CONFLICT(id) DO UPDATE SET name=excluded.name, role_key=excluded.role_key, company=excluded.company, salt=excluded.salt, password_hash=excluded.password_hash, active=1, updated_at=datetime('now')"
          ).bind(id, name, rk, comp, salt, hash)
        );
        validCount++;
      }

      // Execute D1 batch in chunks of 50 statements
      for (let i = 0; i < stmts.length; i += 50) {
        await env.DB.batch(stmts.slice(i, i + 50));
      }

      return jsonResponse({ ok: true, imported: validCount, errors });
    }

    // DELETE /api/admin/users/:id
    const delMatch = path.match(/^\/api\/admin\/users\/([^/]+)$/);
    if (delMatch && method === "DELETE") {
      const targetId = decodeURIComponent(delMatch[1]).trim().toUpperCase();
      if (!targetId || targetId === "ADMIN") {
        return jsonResponse({ ok: false, error: "Không thể xóa tài khoản quản trị tối cao ADMIN." }, 400);
      }
      await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(targetId).run();
      return jsonResponse({ ok: true, deleted: targetId });
    }
  }

  return jsonResponse({ ok: false, error: "API endpoint not found" }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (BLOCKED_PATH_RE.test(url.pathname)) {
      return new Response("Forbidden", { status: 403, headers: SECURITY_HEADERS });
    }

    if (url.pathname.startsWith("/api/auth/") || url.pathname.startsWith("/api/admin/")) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        console.error("Worker API error:", err);
        return jsonResponse({ ok: false, error: "Lỗi máy chủ nội bộ." }, 500);
      }
    }

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      headers.set(k, v);
    }
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
