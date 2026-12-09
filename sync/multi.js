const SYNC = window.HSSync;
function joinUrl(code) {
  return location.origin + location.pathname + "?join=" + code;
}
function CodeBadge({ code, connected }) {
  const [open, setOpen] = useState(false);
  if (!code) return null;
  const url = joinUrl(code);
  const share = async () => {
    const text = `Doe mee met mijn Hide & Seek-spel! Code: ${SYNC.prettyCode(code)}`;
    try {
      if (navigator.share) await navigator.share({ title: "Hide & Seek", text, url });
      else {
        await navigator.clipboard.writeText(text + "\n" + url);
        alert("Link gekopieerd.");
      }
    } catch (e) {
    }
  };
  return React.createElement(
    React.Fragment,
    null,
    /* @__PURE__ */ React.createElement("button", { onClick: () => setOpen(true), title: "Spelcode", style: {
      padding: "6px 8px",
      borderRadius: 8,
      border: `1px solid ${connected ? "#34d39960" : "#ef444460"}`,
      background: "transparent",
      color: connected ? "#34d399" : "#f87171",
      fontSize: 13,
      cursor: "pointer",
      fontFamily: SANS,
      flexShrink: 0
    } }, connected ? "\u25CF Live" : "\u25CB Offline"),
    open && /* @__PURE__ */ React.createElement("div", { style: modal_s, onClick: () => setOpen(false) }, /* @__PURE__ */ React.createElement("div", { style: panel, onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, letterSpacing: 2, color: MUTED, marginBottom: 6 } }, "SPELCODE"), /* @__PURE__ */ React.createElement("div", { style: { fontFamily: MONO, fontSize: 30, fontWeight: 700, color: "#fff", letterSpacing: 2, marginBottom: 8 } }, SYNC.prettyCode(code)), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: MUTED, lineHeight: 1.6, marginBottom: 16 } }, connected ? "Verbonden: vragen, antwoorden en de positie van de seeker gaan live heen en weer." : "Geen verbinding. Zodra er weer internet is, wordt alles alsnog verstuurd.", " ", "De ander opent de app en kiest ", /* @__PURE__ */ React.createElement("b", null, "Meedoen met code"), ", of opent de link."), /* @__PURE__ */ React.createElement("button", { onClick: share, style: { width: "100%", padding: 13, borderRadius: 10, border: "none", background: "#34d399", color: "#000", fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: SANS, marginBottom: 8 } }, "Link delen"), /* @__PURE__ */ React.createElement("button", { onClick: () => setOpen(false), style: { width: "100%", padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: "none", color: MUTED, fontSize: 14, cursor: "pointer", fontFamily: SANS } }, "Sluiten")))
  );
}
function useConnected(code) {
  const [c, setC] = useState(false);
  useEffect(() => code ? SYNC.onConnection(setC) : void 0, [code]);
  return c;
}
function useQuestions(code) {
  const [qs, setQs] = useState([]);
  useEffect(() => code ? SYNC.onQuestions(code, setQs) : void 0, [code]);
  return qs;
}
function useShareLocation(code) {
  const [status, setStatus] = useState(code ? "starting" : "off");
  useEffect(() => {
    if (!code) return;
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    let last = null;
    const id = navigator.geolocation.watchPosition((p) => {
      const pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) };
      const now = Date.now();
      const moved = last ? distanceKm([last.lat, last.lng], [pos.lat, pos.lng]) * 1e3 : Infinity;
      if (!last || now - last.at > 15e3 || moved > 30) {
        last = { ...pos, at: now };
        SYNC.pushLocation(code, pos).catch(() => {
        });
      }
      setStatus("on");
    }, (err) => setStatus(err.code === 1 ? "denied" : "error"), { enableHighAccuracy: true, maximumAge: 5e3, timeout: 3e4 });
    return () => navigator.geolocation.clearWatch(id);
  }, [code]);
  return status;
}
const LOC_LABEL = { on: "\u{1F4CD} gedeeld", starting: "\u{1F4CD} zoeken\u2026", denied: "\u{1F4CD} geweigerd", error: "\u{1F4CD} geen GPS", unsupported: "\u{1F4CD} geen GPS" };
function answerLimit(cat) {
  const size = (store.get("game", null) || {}).size;
  return cat === "photo" ? (size === "L" ? 20 : 10) * 60 : 5 * 60;
}
function useServerNow() {
  const [offset, setOffset] = React.useState(0);
  const [, tick] = React.useState(0);
  React.useEffect(() => SYNC && SYNC.onServerOffset ? SYNC.onServerOffset(setOffset) : void 0, []);
  React.useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 1e3);
    return () => clearInterval(id);
  }, []);
  return Date.now() + offset;
}
function AnswerTimer({ q, now, big }) {
  if (!q.askedAt) return null;
  const left = answerLimit(q.cat) - Math.floor((now - q.askedAt) / 1e3);
  const late = left < 0;
  const warn = !late && left <= 60;
  const color = late ? "#ef4444" : warn ? "#f59e0b" : "#94a3b8";
  return /* @__PURE__ */ React.createElement("span", { style: { fontFamily: MONO, fontSize: big ? 15 : 12, fontWeight: 700, color, whiteSpace: "nowrap" } }, late ? "te laat +" + fmt(-left) : "nog " + fmt(left));
}
function SeekerPending({ questions }) {
  const open = questions.filter((q) => !q.answer);
  const now = useServerNow();
  if (!open.length) return null;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "8px 16px", borderBottom: `1px solid ${BORDER}`, background: "#3b82f60d" } }, open.map((q) => /* @__PURE__ */ React.createElement("div", { key: q.key, style: { fontSize: 13, color: "#93c5fd", padding: "3px 0", display: "flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { className: "hs-pulse", style: { width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", flexShrink: 0 } }), /* @__PURE__ */ React.createElement("span", { style: { flex: 1 } }, "Wacht op antwoord: ", /* @__PURE__ */ React.createElement("b", null, CAT_META[q.cat]?.label, " \xB7 ", q.label)), /* @__PURE__ */ React.createElement(AnswerTimer, { q, now }))));
}
function HiderInbox({ questions, onAnswer, code }) {
  const open = questions.filter((q) => !q.answer);
  const now = useServerNow();
  if (!open.length) return null;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: "#f59e0b0d" } }, open.map((q) => {
    const meta = CAT_META[q.cat] || { color: "#94a3b8", ans: [] };
    return /* @__PURE__ */ React.createElement("div", { key: q.key, style: { ...card, borderColor: meta.color + "80", marginBottom: 8 } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, letterSpacing: 2, color: meta.color } }, "NIEUWE VRAAG \xB7 ", meta.label?.toUpperCase()), /* @__PURE__ */ React.createElement(AnswerTimer, { q, now, big: true })), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17, fontWeight: 700, color: "#fff" } }, q.label, q.mi ? /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: MUTED, fontWeight: 400 } }, " \xB7 ", fmtKm(miToKm(q.mi))) : null), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#64748b", fontStyle: "italic", margin: "4px 0 10px" } }, meta.fmt?.replace("___", q.label)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } }, [...meta.ans, VETO_ANS].map((a) => q.cat === "photo" && a === meta.ans[0] && code ? /* @__PURE__ */ React.createElement(PhotoButton, { key: a, label: "\u{1F4F7} Foto sturen", color: meta.color, onPhoto: async (data) => {
      const id = await SYNC.savePhoto(code, data);
      await SYNC.updateQuestion(code, q.key, { photoId: id });
      onAnswer(q, a);
    } }) : /* @__PURE__ */ React.createElement("button", { key: a, onClick: () => onAnswer(q, a), style: {
      padding: "10px 14px",
      borderRadius: 8,
      cursor: "pointer",
      fontFamily: SANS,
      fontSize: 14,
      border: `1px solid ${a === VETO_ANS ? BORDER : meta.color}`,
      background: a === VETO_ANS ? "transparent" : meta.color + "18",
      color: a === VETO_ANS ? MUTED : meta.color,
      fontWeight: a === VETO_ANS ? 400 : 600
    } }, a))), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#475569", marginTop: 8 } }, "Na je antwoord trek je automatisch ", meta.draw, " kaart", meta.draw > 1 ? "en" : "", " (houd ", meta.keep, ")."));
  }));
}
function ago(t) {
  if (!t) return "";
  const s = Math.max(0, Math.round((Date.now() - t) / 1e3));
  if (s < 60) return `${s} s geleden`;
  if (s < 3600) return `${Math.round(s / 60)} min geleden`;
  return `${Math.round(s / 3600)} uur geleden`;
}
function SeekerTracker({ code, onClose, embedded }) {
  const divRef = useRef(null), mapRef = useRef(null), lyr = useRef({});
  const [loc, setLoc] = useState(null);
  const [me, setMe] = useState(null);
  const [, tick] = useState(0);
  const followRef = useRef(true);
  useEffect(() => SYNC.onLocation(code, setLoc), [code]);
  useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 5e3);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition((p) => setMe({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), () => {
    }, { enableHighAccuracy: true, maximumAge: 1e4 });
    return () => navigator.geolocation.clearWatch(id);
  }, []);
  useEffect(() => {
    const map = L.map(divRef.current, { zoomControl: false });
    map.attributionControl.setPrefix(false);
    L.tileLayer(TILE_LAYERS.osm.url, TILE_LAYERS.osm.opts).addTo(map);
    map.fitBounds([[50.7, 3.3], [53.6, 7.3]]);
    map.on("dragstart", () => {
      followRef.current = false;
    });
    lyr.current.seeker = L.layerGroup().addTo(map);
    lyr.current.me = L.layerGroup().addTo(map);
    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 50);
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const s = lyr.current.seeker;
    s.clearLayers();
    if (loc) {
      if (loc.acc) L.circle([loc.lat, loc.lng], { radius: loc.acc, color: "#3b82f6", weight: 1, fillOpacity: 0.1, interactive: false }).addTo(s);
      L.circleMarker([loc.lat, loc.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#3b82f6", fillOpacity: 1 }).bindTooltip("Seeker", { permanent: true, direction: "top", offset: [0, -10] }).addTo(s);
      if (followRef.current) map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 13));
    }
  }, [loc]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const m = lyr.current.me;
    m.clearLayers();
    if (me) L.circleMarker([me.lat, me.lng], { radius: 7, color: "#000", weight: 2, fillColor: "#f59e0b", fillOpacity: 1 }).bindTooltip("Jij", { direction: "top" }).addTo(m);
  }, [me]);
  const dist = loc && me ? distanceKm([loc.lat, loc.lng], [me.lat, me.lng]) : null;
  const stale = loc?.t && Date.now() - loc.t > 12e4;
  const showBoth = () => {
    const map = mapRef.current;
    if (!map) return;
    followRef.current = false;
    const pts = [loc, me].filter(Boolean).map((p) => [p.lat, p.lng]);
    if (pts.length === 2) map.fitBounds(pts, { padding: [60, 60] });
    else if (pts.length === 1) map.setView(pts[0], 14);
  };
  const follow = () => {
    followRef.current = true;
    if (loc) mapRef.current?.setView([loc.lat, loc.lng], Math.max(mapRef.current.getZoom(), 13));
  };
  return /* @__PURE__ */ React.createElement("div", { style: embedded ? { flex: 1, minHeight: 0, background: APP_BG, display: "flex", flexDirection: "column", fontFamily: SANS } : { position: "fixed", inset: 0, zIndex: 1300, background: APP_BG, display: "flex", flexDirection: "column", fontFamily: SANS } }, /* @__PURE__ */ React.createElement("div", { style: { padding: "10px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 10 } }, !embedded && /* @__PURE__ */ React.createElement("button", { onClick: onClose, style: { background: "none", border: "none", color: MUTED, fontSize: 22, cursor: "pointer", padding: "0 4px" } }, "\u2190"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, color: "#fff", fontWeight: 600 } }, "Waar is de seeker?"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: stale ? "#f87171" : "#64748b" } }, loc ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Bijgewerkt ", ago(loc.t), dist != null ? ` \xB7 ${fmtKm(dist)} van jou` : "", stale ? " \xB7 seeker heeft de app misschien dicht" : "") : "Nog geen positie ontvangen"))), /* @__PURE__ */ React.createElement("div", { style: { position: "relative", flex: 1 } }, /* @__PURE__ */ React.createElement("div", { ref: divRef, style: { position: "absolute", inset: 0 } }), /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", right: 10, bottom: "calc(16px + env(safe-area-inset-bottom))", zIndex: 500, display: "flex", flexDirection: "column", gap: 6 } }, /* @__PURE__ */ React.createElement("button", { onClick: follow, style: { ...chip(false, "#3b82f6"), background: "rgba(10,10,20,0.9)", color: "#93c5fd" } }, "Volg seeker"), /* @__PURE__ */ React.createElement("button", { onClick: showBoth, style: { ...chip(false, "#f59e0b"), background: "rgba(10,10,20,0.9)", color: "#fbbf24" } }, "Toon ons allebei"))));
}
function JoinBox({ onJoin }) {
  const [code, setCode] = useState(() => {
    try {
      return SYNC.normalizeCode(new URLSearchParams(location.search).get("join"));
    } catch (e) {
      return "";
    }
  });
  const [busy, setBusy] = useState(false);
  const clean = SYNC.normalizeCode(code);
  const go = async () => {
    if (clean.length !== 10) {
      alert("Een spelcode heeft 10 tekens, bijvoorbeeld ABCDE-23456.");
      return;
    }
    setBusy(true);
    try {
      await onJoin(clean);
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ React.createElement("div", { style: { marginTop: 28, ...card, padding: 16 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, letterSpacing: 2, color: MUTED, textTransform: "uppercase", marginBottom: 8 } }, "Meedoen met code"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginBottom: 10, lineHeight: 1.5 } }, "Heeft de seeker een spel gestart? Vul zijn code in, dan ben jij de hider in hetzelfde spel."), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React.createElement(
    "input",
    {
      value: code,
      onChange: (e) => setCode(e.target.value.toUpperCase()),
      placeholder: "ABCDE-23456",
      autoCapitalize: "characters",
      autoCorrect: "off",
      style: { flex: 1, minWidth: 0, padding: "11px 12px", borderRadius: 10, background: APP_BG, border: `1px solid ${BORDER}`, color: TEXT, fontSize: 16, fontFamily: MONO, letterSpacing: 1, outline: "none" }
    }
  ), /* @__PURE__ */ React.createElement("button", { onClick: go, disabled: busy, style: { padding: "0 16px", borderRadius: 10, border: "none", background: clean.length === 10 ? "#f59e0b" : BORDER, color: clean.length === 10 ? "#000" : DIMMER, fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: SANS } }, busy ? "\u2026" : "Doe mee")));
}
function MultiToggle({ on, setOn }) {
  return /* @__PURE__ */ React.createElement("button", { onClick: () => setOn(!on), style: { marginTop: 12, width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, border: `1px solid ${on ? "#34d39960" : BORDER}`, background: on ? "#34d39910" : "transparent", color: TEXT, cursor: "pointer", fontFamily: SANS, textAlign: "left" } }, /* @__PURE__ */ React.createElement("span", { style: { width: 20, height: 20, borderRadius: 5, border: `2px solid ${on ? "#34d399" : DIMMER}`, background: on ? "#34d399" : "transparent", color: "#000", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, on ? "\u2713" : ""), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14, fontWeight: 600 } }, "Samen spelen"), /* @__PURE__ */ React.createElement("span", { style: { display: "block", fontSize: 11, color: "#64748b", marginTop: 1 } }, "Als seeker krijg je een spelcode; de hider ziet je positie en jullie vragen gaan live heen en weer.")));
}
function TabBar({ tabs, active, onChange }) {
  return /* @__PURE__ */ React.createElement("div", { style: { position: "sticky", bottom: 0, zIndex: 1250, display: "flex", background: "#0d0d17f2", borderTop: `1px solid ${BORDER}`, paddingBottom: "env(safe-area-inset-bottom)", backdropFilter: "blur(8px)", flexShrink: 0 } }, tabs.map((t) => {
    const on = t.id === active;
    return /* @__PURE__ */ React.createElement("button", { key: t.id, onClick: () => onChange(t.id), style: {
      flex: 1,
      padding: "8px 4px 9px",
      background: "none",
      border: "none",
      cursor: "pointer",
      fontFamily: SANS,
      color: on ? t.color : "#64748b",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 3,
      position: "relative"
    } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 19, lineHeight: 1, filter: on ? "none" : "grayscale(1) opacity(.7)" } }, t.icon), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 11, fontWeight: on ? 700 : 500 } }, t.label), on && /* @__PURE__ */ React.createElement("span", { style: { position: "absolute", top: 0, left: "30%", right: "30%", height: 2, borderRadius: 2, background: t.color } }), t.badge > 0 && /* @__PURE__ */ React.createElement("span", { style: { position: "absolute", top: 4, left: "calc(50% + 8px)", minWidth: 17, height: 17, borderRadius: 9, background: "#ef4444", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" } }, t.badge));
  }));
}
function fmtClock(t) {
  if (!t) return "";
  const d = new Date(t);
  return d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
}
function LogView({ entries, empty }) {
  const list = [...entries || []].sort((a, b) => (b.t || 0) - (a.t || 0));
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "12px 16px 24px" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, letterSpacing: 2, color: MUTED, textTransform: "uppercase", marginBottom: 10 } }, "Logboek \xB7 ", list.length, " ", list.length === 1 ? "vraag" : "vragen"), !list.length && /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", padding: "36px 0", color: DIMMER, fontSize: 14 } }, empty || "Nog geen vragen gesteld."), list.map((e, i) => {
    const meta = CAT_META[e.cat] || { color: "#94a3b8", label: e.cat };
    return /* @__PURE__ */ React.createElement("div", { key: i, style: { display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${BORDER}` } }, /* @__PURE__ */ React.createElement("div", { style: { fontFamily: MONO, fontSize: 12, color: "#475569", width: 40, flexShrink: 0, paddingTop: 2 } }, fmtClock(e.t)), /* @__PURE__ */ React.createElement("div", { style: { width: 3, borderRadius: 2, background: meta.color, flexShrink: 0 } }), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: meta.color, letterSpacing: 1 } }, meta.label?.toUpperCase()), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 15, color: TEXT } }, e.label, e.mi ? /* @__PURE__ */ React.createElement("span", { style: { color: "#475569", fontSize: 12 } }, " \xB7 ", fmtKm(miToKm(e.mi))) : null), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: e.answer ? "#cbd5e1" : "#93c5fd", marginTop: 2 } }, e.answer ? /* @__PURE__ */ React.createElement(React.Fragment, null, "\u2192 ", /* @__PURE__ */ React.createElement("b", null, e.answer)) : "wacht op antwoord\u2026"), e.photoId && e.photoCode ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: 6 } }, /* @__PURE__ */ React.createElement(PhotoThumb, { code: e.photoCode, id: e.photoId })) : null));
  }));
}
function StartChooser({ step, setStep, hasGame }) {
  const opt = (id, title, sub, color) => /* @__PURE__ */ React.createElement("button", { onClick: () => setStep(step === id ? null : id), style: {
    flex: 1,
    padding: "16px 12px",
    borderRadius: 14,
    cursor: "pointer",
    fontFamily: SANS,
    textAlign: "left",
    border: `1px solid ${step === id ? color : BORDER}`,
    background: step === id ? color + "14" : SURFACE,
    color: TEXT
  } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 16, fontWeight: 700, color: step === id ? color : "#fff" } }, title), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#64748b", marginTop: 4, lineHeight: 1.4 } }, sub));
  return /* @__PURE__ */ React.createElement("div", { style: { marginBottom: 22 } }, hasGame && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, letterSpacing: 2, color: DIMMER, textTransform: "uppercase", marginBottom: 10 } }, "Of begin opnieuw"), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 10 } }, opt("new", "Nieuw spel", "Kies grootte, gebied en je rol", "#f59e0b"), opt("join", "Meedoen", "Met de code van de seeker", "#34d399")));
}
function ThemePicker() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem("jlhs-theme") || "system";
    } catch (e) {
      return "system";
    }
  });
  const pick = (m) => {
    setMode(m);
    try {
      localStorage.setItem("jlhs-theme", m);
    } catch (e) {
    }
    window.hsApplyTheme && window.hsApplyTheme(m);
  };
  const opts = [["system", "Systeem"], ["light", "Licht"], ["dark", "Donker"]];
  return /* @__PURE__ */ React.createElement("div", { style: { marginTop: 32, textAlign: "center" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, letterSpacing: 2, color: MUTED, textTransform: "uppercase", marginBottom: 8 } }, "Weergave"), /* @__PURE__ */ React.createElement("div", { style: { display: "inline-flex", border: `1px solid ${BORDER}`, borderRadius: 10, overflow: "hidden", background: SURFACE } }, opts.map(([id, label]) => /* @__PURE__ */ React.createElement("button", { key: id, onClick: () => pick(id), style: {
    padding: "8px 14px",
    border: "none",
    cursor: "pointer",
    fontFamily: SANS,
    fontSize: 13,
    background: mode === id ? "var(--accent-soft)" : "transparent",
    color: mode === id ? "var(--amber-t)" : MUTED,
    fontWeight: mode === id ? 700 : 400
  } }, label))));
}
const HIDE_SECS = { S: 30 * 60, M: 60 * 60, L: 3 * 60 * 60 };
function clockView(c, now) {
  if (!c) return { phase: "ready" };
  if (c.phase === "hiding") {
    const left = c.hideSecs - Math.floor((now - c.hideStart) / 1e3);
    if (left > 0) return { phase: "hiding", left };
    c = { ...c, phase: "seeking", seekStart: c.hideStart + c.hideSecs * 1e3, pauseAcc: 0, pausedAt: null };
  }
  const until = c.phase === "found" ? c.foundAt : c.pausedAt || now;
  const secs = Math.max(0, Math.floor((until - c.seekStart - (c.pauseAcc || 0)) / 1e3));
  return { phase: c.phase, secs, paused: !!c.pausedAt && c.phase === "seeking", endgame: !!c.endgame, solid: c };
}
function useGameClock(code, size) {
  const [local, setLocal] = usePersisted("game:clock", null);
  const [remote, setRemote] = React.useState(null);
  const [offset, setOffset] = React.useState(0);
  const [, tick] = React.useState(0);
  React.useEffect(() => {
    if (!code || !SYNC) return;
    const a = SYNC.onClock(code, setRemote);
    const b = SYNC.onServerOffset ? SYNC.onServerOffset(setOffset) : () => {
    };
    return () => {
      a();
      b();
    };
  }, [code]);
  React.useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 500);
    return () => clearInterval(id);
  }, []);
  const clock = code ? remote : local;
  const now = Date.now() + offset;
  const view = clockView(clock, now);
  const write = (c) => {
    if (code) SYNC.setClock(code, c).catch(() => alert("Klok bijwerken lukt niet. Controleer je verbinding."));
    else setLocal(c);
  };
  const prevPhase = React.useRef(view.phase);
  React.useEffect(() => {
    if (prevPhase.current === "hiding" && view.phase === "seeking" && navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
    prevPhase.current = view.phase;
  }, [view.phase]);
  const t = () => Date.now() + offset;
  const actions = {
    startHiding: () => write({ phase: "hiding", hideStart: t(), hideSecs: HIDE_SECS[size] || HIDE_SECS.M }),
    startSeeking: () => write({ ...clock || {}, phase: "seeking", seekStart: t(), pauseAcc: 0, pausedAt: null, endgame: false }),
    togglePause: () => {
      const c = view.solid;
      if (c.pausedAt) write({ ...c, pauseAcc: (c.pauseAcc || 0) + (t() - c.pausedAt), pausedAt: null });
      else write({ ...c, pausedAt: t() });
    },
    toggleEndgame: () => write({ ...view.solid, endgame: !view.solid.endgame }),
    found: () => {
      const c = view.solid;
      const end = t();
      write({ ...c, phase: "found", foundAt: end, pauseAcc: (c.pauseAcc || 0) + (c.pausedAt ? end - c.pausedAt : 0), pausedAt: null });
    },
    undoFound: () => write({ ...view.solid, phase: "seeking", foundAt: null }),
    reset: () => write(null)
  };
  useWakeLock(view.phase === "hiding" || view.phase === "seeking" && !view.paused);
  return { view, actions, hideSecs: HIDE_SECS[size] || HIDE_SECS.M };
}
const PHASE_INFO = {
  ready: { label: "Nog niet begonnen", color: "#94a3b8" },
  hiding: { label: "Verstoptijd", color: "#f59e0b" },
  seeking: { label: "Zoeken", color: "#34d399" },
  found: { label: "Gevonden na", color: "#60a5fa" }
};
function ClockStrip({ clock, role }) {
  const { view, actions, hideSecs } = clock;
  const info = PHASE_INFO[view.phase];
  const btn = (label, onClick, color, strong) => React.createElement("button", {
    key: label,
    onClick,
    style: {
      fontSize: 12,
      padding: "6px 10px",
      borderRadius: 8,
      cursor: "pointer",
      fontFamily: SANS,
      whiteSpace: "nowrap",
      border: `1px solid ${color}`,
      background: strong ? color : "none",
      color: strong ? "#0b0b12" : color,
      fontWeight: strong ? 700 : 500
    }
  }, label);
  let time, hint, buttons = [];
  if (view.phase === "ready") {
    time = fmt(hideSecs);
    hint = role === "hider" ? "Start als je vertrekt om je te verstoppen" : "Start als de hider vertrekt";
    buttons = [btn("Start verstoppen", actions.startHiding, "#f59e0b", true)];
  } else if (view.phase === "hiding") {
    time = fmt(view.left);
    hint = "Daarna start het zoeken vanzelf";
    buttons = [btn("Nu zoeken", () => confirm("Verstoptijd nu stoppen en het zoeken starten?") && actions.startSeeking(), "#34d399")];
  } else if (view.phase === "seeking") {
    time = fmt(view.secs);
    hint = view.paused ? "Gepauzeerd (bijv. Move)" : view.endgame ? "Eindspel: seekers in de verstopzone" : "Verstoptijd van de hider loopt";
    buttons = [
      btn(view.paused ? "Verder" : "Pauze", actions.togglePause, view.paused ? "#34d399" : "#94a3b8"),
      btn(view.endgame ? "Eindspel \u2713" : "Eindspel", actions.toggleEndgame, "#f472b6", view.endgame),
      btn("Gevonden", () => confirm("Is de hider gevonden? De klok stopt.") && actions.found(), "#60a5fa", true)
    ];
  } else {
    time = fmt(view.secs);
    hint = "Dit is de score van de hider";
    buttons = [
      btn("Toch niet", actions.undoFound, "#94a3b8"),
      btn("Nieuwe ronde", () => confirm("Klok terugzetten voor een nieuwe ronde?") && actions.reset(), "#f59e0b")
    ];
  }
  return React.createElement(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
        padding: "8px 16px",
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
        flexShrink: 0
      }
    },
    React.createElement(
      "div",
      { style: { flex: "1 1 auto", minWidth: 0 } },
      React.createElement(
        "div",
        { style: { fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: info.color, fontWeight: 700 } },
        info.label,
        view.paused ? " \xB7 pauze" : ""
      ),
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "baseline", gap: 8 } },
        React.createElement("span", { style: { fontFamily: MONO, fontSize: 22, fontWeight: 700, color: view.paused ? "var(--muted)" : "var(--strong)" } }, time),
        React.createElement("span", { style: { fontSize: 11, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" } }, hint)
      )
    ),
    React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } }, buttons)
  );
}
function usePlays(code) {
  const [plays, setPlays] = React.useState([]);
  React.useEffect(() => code && SYNC && SYNC.onPlays ? SYNC.onPlays(code, setPlays) : void 0, [code]);
  return plays;
}
const PLAY_COLOR = { curse: "#f87171", powerup: "#60a5fa" };
function SeekerPlays({ code }) {
  const plays = usePlays(code);
  const now = useServerNow();
  const seenCount = React.useRef(null);
  const unseen = plays.filter((p) => !p.seen);
  React.useEffect(() => {
    if (seenCount.current !== null && unseen.length > seenCount.current && navigator.vibrate) navigator.vibrate([200, 100, 200]);
    seenCount.current = unseen.length;
  }, [unseen.length]);
  const active = plays.filter((p) => p.seen && !p.done && p.type === "curse");
  if (!code || !unseen.length && !active.length) return null;
  const mins = (p) => p.playedAt ? Math.max(0, Math.floor((now - p.playedAt) / 6e4)) : 0;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "8px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 } }, unseen.map((p) => {
    const col = PLAY_COLOR[p.type] || "#94a3b8";
    return /* @__PURE__ */ React.createElement("div", { key: p.key, style: { border: `1px solid ${col}`, background: col + "14", borderRadius: 12, padding: 12, marginBottom: 8 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, letterSpacing: 2, color: col, fontWeight: 700 } }, p.type === "curse" ? "CURSE GESPEELD" : "POWERUP GESPEELD", " DOOR DE HIDER"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17, fontWeight: 700, color: "var(--strong)", margin: "3px 0" } }, p.name), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "var(--soft)", lineHeight: 1.4 } }, p.desc), /* @__PURE__ */ React.createElement("button", { onClick: () => SYNC.updatePlay(code, p.key, { seen: true }), style: {
      marginTop: 10,
      padding: "8px 14px",
      borderRadius: 8,
      border: `1px solid ${col}`,
      background: col,
      color: "#0b0b12",
      fontWeight: 700,
      fontSize: 13,
      cursor: "pointer",
      fontFamily: SANS
    } }, "Gezien"));
  }), active.map((p) => /* @__PURE__ */ React.createElement("div", { key: p.key, style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, padding: "3px 0", color: "#f87171" } }, /* @__PURE__ */ React.createElement("span", { style: { flex: 1 } }, "Curse actief: ", /* @__PURE__ */ React.createElement("b", null, p.name), " ", /* @__PURE__ */ React.createElement("span", { style: { color: "var(--muted)" } }, "\xB7 ", mins(p), " min geleden")), /* @__PURE__ */ React.createElement(PhotoButton, { small: true, label: "\u{1F4F7} Bewijs", color: "#f87171", onPhoto: async (data) => {
    const id = await SYNC.savePhoto(code, data);
    await SYNC.updatePlay(code, p.key, { done: true, proofId: id, doneAt: Date.now() });
  } }), /* @__PURE__ */ React.createElement("button", { onClick: () => confirm("Curse afronden zonder foto?") && SYNC.updatePlay(code, p.key, { done: true, doneAt: Date.now() }), style: {
    padding: "4px 10px",
    borderRadius: 6,
    border: "1px solid var(--border)",
    background: "none",
    color: "var(--muted)",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: SANS
  } }, "Klaar"))));
}
function HiderPlayStatus({ code }) {
  const plays = usePlays(code);
  if (!code || !plays.length) return null;
  const recent = plays.slice(-3).reverse();
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "6px 16px 8px", borderBottom: "1px solid var(--border)", flexShrink: 0 } }, recent.map((p) => /* @__PURE__ */ React.createElement("div", { key: p.key, style: { fontSize: 12, color: "var(--muted)", padding: "3px 0" } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", { style: { color: PLAY_COLOR[p.type] || "var(--text)" } }, p.name), " \xB7 ", p.type === "curse" ? p.done ? p.proofId ? "\u2713 uitgevoerd, met bewijs:" : "\u2713 uitgevoerd (zonder foto)" : p.seen ? "seeker is bezig\u2026" : "nog niet gezien door seeker" : p.seen ? "\u2713 gezien door seeker" : "nog niet gezien door seeker"), p.proofId ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: 4 } }, /* @__PURE__ */ React.createElement(PhotoThumb, { code, id: p.proofId, size: 90 })) : null)));
}
function compressImage(file, max = 1024, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Foto kan niet gelezen worden"));
    };
    img.src = url;
  });
}
function PhotoButton({ label, color, onPhoto, small }) {
  const [busy, setBusy] = React.useState(false);
  const input = React.useRef(null);
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try {
      await onPhoto(await compressImage(f));
    } catch (err) {
      alert("Foto versturen lukt niet. Probeer het opnieuw.");
    }
    setBusy(false);
  };
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("input", { ref: input, type: "file", accept: "image/*", capture: "environment", onChange: pick, style: { display: "none" } }), /* @__PURE__ */ React.createElement("button", { disabled: busy, onClick: () => input.current && input.current.click(), style: {
    padding: small ? "4px 10px" : "10px 14px",
    borderRadius: small ? 6 : 8,
    cursor: "pointer",
    fontFamily: SANS,
    fontSize: small ? 12 : 14,
    border: `1px solid ${color}`,
    background: color + "18",
    color,
    fontWeight: 600,
    opacity: busy ? 0.6 : 1
  } }, busy ? "Versturen\u2026" : label));
}
const photoCache = {};
function PhotoThumb({ code, id, size = 120 }) {
  const [src, setSrc] = React.useState(photoCache[id] || null);
  const [open, setOpen] = React.useState(false);
  const [err, setErr] = React.useState(false);
  React.useEffect(() => {
    if (src || !code || !id) return;
    let off = false;
    SYNC.getPhoto(code, id).then((d) => {
      if (!off && d) {
        photoCache[id] = d;
        setSrc(d);
      }
    }).catch(() => !off && setErr(true));
    return () => {
      off = true;
    };
  }, [code, id]);
  if (err) return /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12, color: "var(--muted)" } }, "Foto laden lukt niet");
  if (!src) return /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12, color: "var(--muted)" } }, "Foto laden\u2026");
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("img", { src, alt: "", onClick: () => setOpen(true), style: { ...size > 150 ? { width: "100%", maxWidth: 360, height: "auto" } : { width: size, height: size, objectFit: "cover" }, borderRadius: 8, cursor: "zoom-in", display: "block", border: "1px solid var(--border)" } }), open && /* @__PURE__ */ React.createElement("div", { onClick: () => setOpen(false), style: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 3e3, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 } }, /* @__PURE__ */ React.createElement("img", { src, alt: "", style: { maxWidth: "100%", maxHeight: "100%", borderRadius: 8 } })));
}
function SeekerPhotoInbox({ code, questions }) {
  const [seen, setSeen] = usePersisted("seeker:photoSeen", {});
  const fresh = (questions || []).filter((q) => q.photoId && q.answer && !seen[q.key]);
  if (!code || !fresh.length) return null;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "8px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 } }, fresh.map((q) => /* @__PURE__ */ React.createElement("div", { key: q.key, style: { border: "1px solid #f472b6", background: "#f472b614", borderRadius: 12, padding: 12, marginBottom: 8 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, letterSpacing: 2, color: "#f472b6", fontWeight: 700 } }, "FOTO VAN DE HIDER"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: "var(--strong)", margin: "3px 0 8px" } }, q.label), /* @__PURE__ */ React.createElement(PhotoThumb, { code, id: q.photoId, size: 220 }), /* @__PURE__ */ React.createElement("button", { onClick: () => setSeen((s) => ({ ...s, [q.key]: true })), style: {
    display: "block",
    marginTop: 10,
    padding: "8px 14px",
    borderRadius: 8,
    border: "1px solid #f472b6",
    background: "#f472b6",
    color: "#0b0b12",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
    fontFamily: SANS
  } }, "Gezien (staat ook in het logboek)"))));
}
