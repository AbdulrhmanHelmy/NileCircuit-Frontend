import { createConnection } from "mysql2/promise";
import {
  createHash,
  createDecipheriv,
  createCipheriv,
  randomBytes,
} from "node:crypto";
import assert from "node:assert/strict";
export async function exerciseRotation(context, api) {
  const config = new URL(process.env.NC_SESSION_DB);
  assert.equal(config.hostname, "127.0.0.1");
  assert.equal(config.pathname, "/nc_sessions");
  assert.equal(process.env.NC_LAB, "1");
  const key = Buffer.from(process.env.NC_SESSION_KEY, "base64");
  const handle = (await context.cookies()).find((c) => c.httpOnly).value;
  const id = createHash("sha256").update(handle).digest("hex");
  const connection = await createConnection(process.env.NC_SESSION_DB);
  try {
    async function read() {
      const [rows] = await connection.execute(
        "SELECT sealed FROM nc_sessions WHERE id=?",
        [id],
      );
      const bytes = Buffer.from(rows[0].sealed, "base64");
      const cipher = createDecipheriv(
        "aes-256-gcm",
        key,
        bytes.subarray(0, 12),
      );
      cipher.setAAD(Buffer.from(id));
      cipher.setAuthTag(bytes.subarray(12, 28));
      return JSON.parse(
        Buffer.concat([
          cipher.update(bytes.subarray(28)),
          cipher.final(),
        ]).toString(),
      );
    }
    async function write(session) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(id));
      const body = Buffer.concat([
        cipher.update(JSON.stringify(session)),
        cipher.final(),
      ]);
      const sealed = Buffer.concat([iv, cipher.getAuthTag(), body]).toString(
        "base64",
      );
      await connection.execute("UPDATE nc_sessions SET sealed=? WHERE id=?", [
        sealed,
        id,
      ]);
    }
    const before = await read();
    before.credentials.until = 0;
    await write(before);
    const replies = await Promise.all([
      api(context, "profile"),
      api(context, "profile"),
      api(context, "profile"),
    ]);
    assert.ok(replies.every((p) => p.id === replies[0].id));
    const after = await read();
    assert.ok(
      after.credentials.until > Date.now() &&
        after.credentials.refreshToken !== before.credentials.refreshToken,
    );
    const root = process.env.VITE_API_BASE_URL;
    assert.match(root, /^http:\/\/127\.0\.0\.1:\d+\/api$/);
    const replay = await fetch(root + "/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: before.credentials.refreshToken }),
    });
    assert.equal(replay.status, 401);
    after.credentials.until = 0;
    await write(after);
    await api(context, "profile", {}, 401);
    await api(context, "summary", {}, 401);
  } finally {
    await connection.end();
  }
}
