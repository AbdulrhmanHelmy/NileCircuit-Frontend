import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";
import { createPool, type Pool, type RowDataPacket } from "mysql2/promise";
import { z } from "zod";
const pair = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().length(43),
  expiresIn: z.number().positive(),
});
export function tokens(input: unknown) {
  const data = pair.parse(input);
  return { ...data, until: Date.now() + data.expiresIn * 1000 };
}
type Credentials = ReturnType<typeof tokens>;
export type Session = {
  credentials: Credentials;
  revision: string;
  cartDigest?: string;
  lastOrder: number | null;
  pending?: { key: string; fingerprint: string };
};
export class Failure extends Error {
  constructor(
    public status: number,
    public retry?: string,
  ) {
    super("Request failed");
  }
}
let pool: Pool | undefined;
function database() {
  const uri = process.env.NC_SESSION_DB;
  if (!uri) throw new Failure(503);
  const url = new URL(uri);
  const local = ["127.0.0.1", "localhost"].includes(url.hostname);
  if (
    url.protocol !== "mysql:" ||
    !url.pathname.slice(1) ||
    url.search ||
    (!local && !process.env.NC_DB_CA)
  )
    throw new Failure(503);
  pool ??= createPool({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    serverPublicKey:
      local && process.env.NC_LAB === "1"
        ? process.env.NC_LOCAL_DB_PUBLIC_KEY?.replaceAll("\\n", "\n")
        : undefined,
    connectionLimit: 5,
    queueLimit: 32,
    connectTimeout: 5000,
    ssl: local
      ? undefined
      : {
          ca: process.env.NC_DB_CA!.replaceAll("\\n", "\n"),
          rejectUnauthorized: true,
          verifyIdentity: true,
        },
  });
  return pool;
}
export function digest(text: string) {
  return createHash("sha256").update(text).digest("hex");
}
function key() {
  const value = Buffer.from(process.env.NC_SESSION_KEY || "", "base64");
  if (value.length !== 32) throw new Failure(503);
  return value;
}
function seal(id: string, state: Session) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(id));
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(state)),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString(
    "base64",
  );
}
function unseal(id: string, sealed: string): Session {
  const payload = Buffer.from(sealed, "base64");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    key(),
    payload.subarray(0, 12),
  );
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(payload.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([
      cipher.update(payload.subarray(28)),
      cipher.final(),
    ]).toString(),
  );
}
const name = "__Host-nc";
const flags = "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=";
export const clear = name + "=" + flags + "0";
function sessionId(request: Request) {
  const value = request.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((v) => v.startsWith(name + "="))
    ?.slice(name.length + 1);
  return value && /^[a-zA-Z0-9_-]{43}$/.test(value) ? digest(value) : null;
}
export async function exists(request: Request) {
  const id = sessionId(request);
  if (!id) return false;
  const [rows] = await database().execute<RowDataPacket[]>(
    "SELECT 1 FROM nc_sessions WHERE id=? AND expires>UTC_TIMESTAMP()",
    [id],
  );
  return rows.length > 0;
}
export async function establish(input: unknown) {
  const handle = randomBytes(32).toString("base64url");
  const id = digest(handle);
  const payload = seal(id, {
    credentials: tokens(input),
    revision: randomUUID(),
    lastOrder: null,
  });
  const db = database();
  await db.execute(
    "DELETE FROM nc_sessions WHERE expires<=UTC_TIMESTAMP() LIMIT 50",
  );
  await db.execute(
    "INSERT INTO nc_sessions(id,sealed,expires) VALUES(?,?,UTC_TIMESTAMP()+INTERVAL 7 DAY)",
    [id, payload],
  );
  return name + "=" + handle + flags + "604800";
}
export async function exclusive<T>(
  request: Request,
  run: (
    state: Session,
    save: () => Promise<void>,
    invalidate: () => Promise<void>,
  ) => Promise<T>,
) {
  const id = sessionId(request) ?? "";
  if (!id) throw new Failure(401);
  const db = await database().getConnection();
  let release = false;
  try {
    const [lock] = await db.execute<RowDataPacket[]>(
      "SELECT GET_LOCK(?,12) AS locked",
      [id],
    );
    if (lock[0].locked !== 1) throw new Failure(503);
    release = true;
    const [rows] = await db.execute<RowDataPacket[]>(
      "SELECT sealed FROM nc_sessions WHERE id=? AND expires>UTC_TIMESTAMP()",
      [id],
    );
    if (!rows[0]?.sealed) throw new Failure(401);
    const session = unseal(id, rows[0].sealed);
    async function invalidate() {
      await db.execute("DELETE FROM nc_sessions WHERE id=?", [id]);
    }
    async function save() {
      const [result] = await db.execute<import("mysql2").ResultSetHeader>(
        "UPDATE nc_sessions SET sealed=? WHERE id=? AND expires>UTC_TIMESTAMP()",
        [seal(id, session), id],
      );
      if (!result.affectedRows) throw new Failure(401);
    }
    return await run(session, save, invalidate);
  } finally {
    if (release) {
      try {
        await db.execute("SELECT RELEASE_LOCK(?)", [id]);
        db.release();
      } catch {
        db.destroy();
      }
    } else db.destroy();
  }
}
