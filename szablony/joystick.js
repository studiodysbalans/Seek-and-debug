// Pływający joystick: środek powstaje pod kciukiem na lewej połowie, prawa połowa to rozglądanie.
// Matematyka z działającej gry 2D. Ta wersja modułowa była testowana tylko w Node, sprawdź na telefonie.
// Element musi mieć w CSS touch-action: none. Co klatkę czytaj ruch(): x w prawo, y w dół, długość 0..1.
export function wychylenie(j, R = 46, martwa = 0.3) {
  let dx = j.x - j.ox, dy = j.y - j.oy, l = Math.hypot(dx, dy);
  const max = R * 1.5, dz = R * martwa;
  if (l > max) { j.ox += dx / l * (l - max); j.oy += dy / l * (l - max); dx = j.x - j.ox; dy = j.y - j.oy; l = max; } // podstawa idzie za kciukiem
  if (l <= dz) return { x: 0, y: 0 };
  const m = Math.min(1, (l - dz) / (R - dz));
  return { x: dx / l * m, y: dy / l * m };
}

export function joystick(el, { R = 46, naRozgladanie = () => {}, naStukniecie = () => {} } = {}) {
  let joy = null, look = null;
  const start = new Map();
  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const r = el.getBoundingClientRect();
    if (e.clientX - r.left < r.width / 2) { if (!joy) joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; }
    else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    start.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    try { el.setPointerCapture(e.pointerId); } catch { /* palec już puścił */ }
  });
  el.addEventListener("pointermove", (e) => {
    if (joy?.id === e.pointerId) { joy.x = e.clientX; joy.y = e.clientY; }
    if (look?.id === e.pointerId) { naRozgladanie(e.clientX - look.x, e.clientY - look.y); look.x = e.clientX; look.y = e.clientY; }
  });
  const pusc = (e) => {
    const s = start.get(e.pointerId);
    start.delete(e.pointerId);
    if (e.type === "pointerup" && s && e.timeStamp - s.t < 250 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 10) naStukniecie(e);
    if (joy?.id === e.pointerId) joy = null;
    if (look?.id === e.pointerId) look = null;
  };
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, pusc); // inaczej zostaje "wciśnięty"
  return { ruch: () => (joy ? wychylenie(joy, R) : { x: 0, y: 0 }), stan: () => joy, zwolnij() { joy = look = null; start.clear(); } };
}
