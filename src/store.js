import { useState, useEffect, useCallback, useRef } from "react";

/* ==================== OPSLAG ====================
   Alles wat de speler doet staat in localStorage, zodat herladen, een
   vergrendeld scherm of een opgeruimd tabblad het spel niet meer wist. */

const PFX = "jlhs.";

export function load(key, fallback) {
  try {
    const s = localStorage.getItem(PFX + key);
    if (s != null) return JSON.parse(s);
  } catch (e) { /* kapotte of ontbrekende data: val terug op standaard */ }
  return typeof fallback === "function" ? fallback() : fallback;
}

export function save(key, value) {
  try { localStorage.setItem(PFX + key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}

export function clearGame() {
  Object.keys(localStorage).filter(k => k.startsWith(PFX)).forEach(k => localStorage.removeItem(k));
}

export function usePersisted(key, fallback) {
  const [value, setValue] = useState(() => load(key, fallback));
  useEffect(() => { save(key, value); }, [key, value]);
  return [value, setValue];
}

/* Timer op basis van tijdstempels: loopt gewoon door als de pagina herlaadt. */
export function useTimer(key) {
  const [t, setT] = usePersisted(key, { acc: 0, startedAt: null });
  const [, tick] = useState(0);
  useEffect(() => {
    if (!t.startedAt) return;
    const id = setInterval(() => tick(x => x + 1), 500);
    return () => clearInterval(id);
  }, [t.startedAt]);
  const running = !!t.startedAt;
  const elapsed = Math.floor((t.acc + (running ? Date.now() - t.startedAt : 0)) / 1000);
  const toggle = useCallback(() => setT(p => p.startedAt
    ? { acc: p.acc + (Date.now() - p.startedAt), startedAt: null }
    : { acc: p.acc, startedAt: Date.now() }), [setT]);
  const reset = useCallback(() => setT({ acc: 0, startedAt: null }), [setT]);
  return { elapsed, running, toggle, reset };
}

/* Houdt het scherm aan zolang het spel open staat (waar de browser dat ondersteunt). */
export function useWakeLock(active) {
  const lock = useRef(null);
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let cancelled = false;
    const request = async () => {
      try {
        if (document.visibilityState !== "visible") return;
        lock.current = await navigator.wakeLock.request("screen");
        if (cancelled) lock.current.release();
      } catch (e) { /* bv. batterijbesparing: niet erg */ }
    };
    request();
    const onVis = () => { if (document.visibilityState === "visible") request(); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      lock.current?.release().catch(() => {});
      lock.current = null;
    };
  }, [active]);
}

export function fmt(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
