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
      padding: "7px 9px",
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
function SeekerPending({ questions }) {
  const open = questions.filter((q) => !q.answer);
  if (!open.length) return null;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "8px 16px", borderBottom: `1px solid ${BORDER}`, background: "#3b82f60d" } }, open.map((q) => /* @__PURE__ */ React.createElement("div", { key: q.key, style: { fontSize: 13, color: "#93c5fd", padding: "3px 0", display: "flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { className: "hs-pulse", style: { width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", flexShrink: 0 } }), /* @__PURE__ */ React.createElement("span", null, "Wacht op antwoord: ", /* @__PURE__ */ React.createElement("b", null, CAT_META[q.cat]?.label, " \xB7 ", q.label)))));
}
function HiderInbox({ questions, onAnswer }) {
  const open = questions.filter((q) => !q.answer);
  if (!open.length) return null;
  return /* @__PURE__ */ React.createElement("div", { style: { padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, background: "#f59e0b0d" } }, open.map((q) => {
    const meta = CAT_META[q.cat] || { color: "#94a3b8", ans: [] };
    return /* @__PURE__ */ React.createElement("div", { key: q.key, style: { ...card, borderColor: meta.color + "80", marginBottom: 8 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, letterSpacing: 2, color: meta.color, marginBottom: 4 } }, "NIEUWE VRAAG \xB7 ", meta.label?.toUpperCase()), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17, fontWeight: 700, color: "#fff" } }, q.label, q.mi ? /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: MUTED, fontWeight: 400 } }, " \xB7 ", fmtKm(miToKm(q.mi))) : null), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#64748b", fontStyle: "italic", margin: "4px 0 10px" } }, meta.fmt?.replace("___", q.label)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } }, [...meta.ans, VETO_ANS].map((a) => /* @__PURE__ */ React.createElement("button", { key: a, onClick: () => onAnswer(q, a), style: {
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
function SeekerTracker({ code, onClose }) {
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
  return /* @__PURE__ */ React.createElement("div", { style: { position: "fixed", inset: 0, zIndex: 1300, background: APP_BG, display: "flex", flexDirection: "column", fontFamily: SANS } }, /* @__PURE__ */ React.createElement("div", { style: { padding: "12px 16px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ React.createElement("button", { onClick: onClose, style: { background: "none", border: "none", color: MUTED, fontSize: 22, cursor: "pointer", padding: "0 4px" } }, "\u2190"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, color: "#fff", fontWeight: 600 } }, "Waar is de seeker?"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: stale ? "#f87171" : "#64748b" } }, loc ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Bijgewerkt ", ago(loc.t), dist != null ? ` \xB7 ${fmtKm(dist)} van jou` : "", stale ? " \xB7 seeker heeft de app misschien dicht" : "") : "Nog geen positie ontvangen"))), /* @__PURE__ */ React.createElement("div", { style: { position: "relative", flex: 1 } }, /* @__PURE__ */ React.createElement("div", { ref: divRef, style: { position: "absolute", inset: 0 } }), /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", right: 10, bottom: "calc(16px + env(safe-area-inset-bottom))", zIndex: 500, display: "flex", flexDirection: "column", gap: 6 } }, /* @__PURE__ */ React.createElement("button", { onClick: follow, style: { ...chip(false, "#3b82f6"), background: "rgba(10,10,20,0.9)", color: "#93c5fd" } }, "Volg seeker"), /* @__PURE__ */ React.createElement("button", { onClick: showBoth, style: { ...chip(false, "#f59e0b"), background: "rgba(10,10,20,0.9)", color: "#fbbf24" } }, "Toon ons allebei"))));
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
