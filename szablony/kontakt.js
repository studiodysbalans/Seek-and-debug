// POST /api/kontakt - Cloudflare Pages Function: walidacja, Turnstile, przekazanie do Google Apps Script.
// Zmienne w panelu Pages: APPS_URL, APPS_SECRET, TURNSTILE_SECRET. Uproszczone z działającego formularza.
const MAX_BODY = 12000, MAX_FIELDS = 24, MAX_VALUE = 3000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function handle(request, env, doFetch = fetch) {
  if (!env.APPS_URL || !env.APPS_SECRET || !env.TURNSTILE_SECRET) return json({ ok: false, blad: "konfiguracja" }, 503);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ ok: false, blad: "za-duze" }, 413);

  let d;
  try { d = JSON.parse(raw); } catch { return json({ ok: false, blad: "format" }, 400); }
  if (!d || typeof d !== "object" || Array.isArray(d)) return json({ ok: false, blad: "format" }, 400);

  // honeypot: bot wypełnia ukryte pole, udajemy sukces
  if (d.website) return json({ ok: true });

  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(d.turnstile || "") });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) form.set("remoteip", ip);
  try {
    const r = await doFetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const ts = await r.json();
    if (!ts.success) return json({ ok: false, blad: "weryfikacja" }, 403);
  } catch { return json({ ok: false, blad: "weryfikacja" }, 502); }

  const src = d.pola && typeof d.pola === "object" && !Array.isArray(d.pola) ? d.pola : {};
  const pola = {};
  for (const k of Object.keys(src).slice(0, MAX_FIELDS)) {
    const v = String(src[k] ?? "").trim().slice(0, MAX_VALUE);
    if (v) pola[k.slice(0, 60)] = v;
  }
  const email = String(d.email || "").trim().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, blad: "kontakt" }, 400);
  if (!Object.keys(pola).length) return json({ ok: false, blad: "pusty" }, 400);

  try {
    const r = await doFetch(env.APPS_URL, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" }, // Apps Script czyta treść z e.postData.contents
      redirect: "follow",                                       // skrypt odpowiada przekierowaniem
      body: JSON.stringify({ sekret: env.APPS_SECRET, temat: String(d.temat || "").slice(0, 120), email, pola }),
    });
    const out = await r.json();
    if (!out.ok) return json({ ok: false, blad: "wysylka" }, 502);
  } catch { return json({ ok: false, blad: "wysylka" }, 502); }
  return json({ ok: true });
}

export const onRequestPost = ({ request, env }) => handle(request, env);
export const onRequest = () => json({ ok: false, blad: "metoda" }, 405);
