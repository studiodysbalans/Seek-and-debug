// Limit zapytań na adres IP jednym, atomowym zapytaniem D1.
// Tabela: CREATE TABLE IF NOT EXISTS api_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, resetAt INTEGER NOT NULL)
// if (!await wLimicie(env.DB, request, "kontakt", 10, 3600000)) return new Response("Za dużo prób", { status: 429 });
export async function wLimicie(db, request, akcja, limit, oknoMs) {
  const ip = request.headers.get("cf-connecting-ip")?.trim() || "local";
  const now = Date.now(), resetAt = now + oknoMs;
  const r = await db.prepare(`
    INSERT INTO api_limits (bucket, count, resetAt) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET
      count = CASE WHEN resetAt <= ? THEN 1 ELSE count + 1 END,
      resetAt = CASE WHEN resetAt <= ? THEN ? ELSE resetAt END
    WHERE resetAt <= ? OR count < ?
  `).bind(`${akcja}:${ip}`, resetAt, now, now, resetAt, now, limit).run();
  return Boolean(r.meta.changes);
}
