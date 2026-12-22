// Turnstile ładowany dopiero przy pierwszym kontakcie z formularzem.
// const t = turnstileDla(form, pudelko, "KLUCZ_PUBLICZNY");  const token = await t.token();  ...wyślij...  t.reset();
export function turnstileDla(form, pudelko, sitekey, jezyk = "pl") {
  let id = null, tok = "", skrypt = null;
  const laduj = () => skrypt || (skrypt = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  }));
  const start = () => laduj().then(() => {
    if (id !== null || !window.turnstile) return;
    id = window.turnstile.render(pudelko, {
      sitekey, language: jezyk, appearance: "interaction-only",
      callback: (t) => { tok = t; }, "expired-callback": () => { tok = ""; }, "error-callback": () => { tok = ""; },
    });
  }).catch(() => {});
  for (const ev of ["focusin", "pointerdown"]) form.addEventListener(ev, start, { once: true });
  return {
    async token(limitMs = 9000) {              // pusty wynik = pokaż awaryjny kontakt mailowy
      start();
      for (const koniec = Date.now() + limitMs; !tok && Date.now() < koniec;) await new Promise((r) => setTimeout(r, 150));
      return tok;
    },
    reset() { tok = ""; if (window.turnstile && id !== null) window.turnstile.reset(id); }, // token jest jednorazowy
  };
}
