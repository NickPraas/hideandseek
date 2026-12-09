import { useState, useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { usePersisted, load, save } from "./store.js";
import { BORDER, MUTED, TEXT, SANS, SURFACE } from "./ui.js";

/* ==================== SEEKER-KAART ====================
   Twee achtergronden:
   - "osm":   echte stratenkaart (OpenStreetMap), werkt op elk schaalniveau
   - "eigen": een eigen afbeelding (screenshot) die je uploadt
   Tekeningen worden opgeslagen in kaartcoördinaten, dus ze schuiven en schalen
   mee met zoomen/pannen en blijven bewaard na herladen. */

const TOOLS = [
  { id:"move",     label:"Verplaats",   icon:"✋", color:"#60a5fa" },
  { id:"exclude",  label:"Uitgesloten", icon:"✕",  color:"#ef4444" },
  { id:"possible", label:"Mogelijk",    icon:"✓",  color:"#22c55e" },
  { id:"pin",      label:"Pin",         icon:"●",  color:"#f59e0b" },
  { id:"erase",    label:"Gum",         icon:"⌫",  color:"#94a3b8" },
];
const STYLE = {
  exclude:  { color:"#ef4444", fillColor:"#ef4444", fillOpacity:0.3,  weight:2 },
  possible: { color:"#22c55e", fillColor:"#22c55e", fillOpacity:0.22, weight:2 },
};
const NL_VIEW = { c:[52.2, 5.3], z:7 };
const uid = () => Math.random().toString(36).slice(2, 10);

/* Grootste aaneengesloten deel van een gebied, zodat bv. Nederland niet
   uitzoomt tot de Caraïbische eilanden. */
function mainBounds(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : null;
  if (!polys) return null;
  let best = null, bestA = -1;
  for (const p of polys) {
    const ring = p[0];
    let a = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
    a = Math.abs(a);
    if (a > bestA) { bestA = a; best = ring; }
  }
  const lats = best.map(c => c[1]), lngs = best.map(c => c[0]);
  return [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]];
}

async function geocode(query) {
  const url = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&polygon_geojson=1&polygon_threshold=0.002&accept-language=nl&q=" + encodeURIComponent(query);
  const res = await fetch(url, { headers: { "Accept": "application/json" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  if (!data?.[0]) return null;
  const r = data[0];
  const [s, n, w, e] = r.boundingbox.map(parseFloat);
  const outline = r.geojson && /Polygon/.test(r.geojson.type) ? r.geojson : null;
  return { query, name: r.display_name, bounds: (outline && mainBounds(outline)) || [[s, w], [n, e]], outline };
}

async function shrinkImage(file) {
  const img = await new Promise((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = fail;
    i.src = URL.createObjectURL(file);
  });
  const MAX = 2400;
  const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  cv.getContext("2d").drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(img.src);
  return { src: cv.toDataURL("image/jpeg", 0.85), w, h };
}

export default function MapPanel({ active, areaName, onAreaChange }) {
  const elRef     = useRef(null);
  const mapRef    = useRef(null);
  const shapesLyr = useRef(null);
  const areaLyr   = useRef(null);
  const gpsLyr    = useRef(null);
  const fileRef   = useRef(null);

  const [mode, setMode]     = usePersisted("seeker.mapMode", "osm");
  const [shapes, setShapes] = usePersisted("seeker.shapes", { osm: [], eigen: [] });
  const [views, setViews]   = usePersisted("seeker.views", {});
  const [area, setArea]     = usePersisted("seeker.area", null);
  const [image, setImage]   = useState(() => load("seeker.mapImage", null));
  const [tool, setTool]     = useState("move");
  const [ready, setReady]   = useState(0);
  const [msg, setMsg]       = useState("");

  const toolRef = useRef(tool);  toolRef.current = tool;
  const modeRef = useRef(mode);  modeRef.current = mode;

  const flash = useCallback((m) => { setMsg(m); setTimeout(() => setMsg(x => x === m ? "" : x), 4000); }, []);
  const addShape = useCallback((s) => setShapes(p => ({ ...p, [modeRef.current]: [...(p[modeRef.current] || []), s] })), [setShapes]);

  /* ---- Kaart opbouwen (opnieuw bij wisselen van achtergrond) ---- */
  useEffect(() => {
    const el = elRef.current;
    if (!el || (mode === "eigen" && !image)) return;
    const eigen = mode === "eigen";
    const map = L.map(el, {
      crs: eigen ? L.CRS.Simple : L.CRS.EPSG3857,
      zoomControl: false,
      minZoom: eigen ? -5 : 2,
      maxZoom: eigen ? 4 : 19,
      zoomSnap: eigen ? 0.25 : 1,
      attributionControl: !eigen,
    });
    mapRef.current = map;
    el.style.touchAction = "none";

    let imgBounds = null;
    if (eigen) {
      imgBounds = L.latLngBounds([[0, 0], [image.h, image.w]]);
      L.imageOverlay(image.src, imgBounds).addTo(map);
      map.setMaxBounds(imgBounds.pad(0.6));
    } else {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
    }
    areaLyr.current   = L.layerGroup().addTo(map);
    shapesLyr.current = L.layerGroup().addTo(map);
    gpsLyr.current    = L.layerGroup().addTo(map);

    const v = load("seeker.views", {})[mode];
    const a = load("seeker.area", null);
    if (v) map.setView(v.c, v.z);
    else if (eigen) map.fitBounds(imgBounds);
    else if (a?.bounds) map.fitBounds(a.bounds);
    else map.setView(NL_VIEW.c, NL_VIEW.z);

    map.on("moveend", () => {
      const c = map.getCenter();
      setViews(p => ({ ...p, [mode]: { c: [c.lat, c.lng], z: map.getZoom() } }));
    });
    map.on("click", (e) => {
      if (toolRef.current === "pin") addShape({ id: uid(), kind: "pin", at: [e.latlng.lat, e.latlng.lng] });
    });

    /* Uit de vrije hand tekenen. Twee vingers = knijpzoomen, dan stopt het tekenen. */
    let pts = [], live = null, drawing = false;
    const pointers = new Set();
    const stopLive = () => { drawing = false; live?.remove(); live = null; pts = []; };
    const down = (e) => {
      pointers.add(e.pointerId);
      if (pointers.size > 1) { stopLive(); return; }
      const t = toolRef.current;
      if (t !== "exclude" && t !== "possible") return;
      if (e.target.closest?.(".leaflet-control")) return;
      drawing = true;
      const ll = map.mouseEventToLatLng(e);
      pts = [ll];
      live = L.polyline(pts, { color: STYLE[t].color, weight: 2.5, dashArray: "6 5", interactive: false }).addTo(map);
    };
    const move = (e) => {
      if (!drawing) return;
      const ll = map.mouseEventToLatLng(e);
      const last = map.latLngToContainerPoint(pts[pts.length - 1]);
      if (last.distanceTo(map.latLngToContainerPoint(ll)) < 4) return;
      pts.push(ll);
      live.setLatLngs(pts);
    };
    const up = (e) => {
      pointers.delete(e.pointerId);
      if (!drawing) return;
      const done = pts;
      const t = toolRef.current;
      stopLive();
      if (done.length >= 3) addShape({ id: uid(), kind: t, pts: done.map(p => [p.lat, p.lng]) });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    setReady(r => r + 1);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      map.remove();
      mapRef.current = null;
    };
  }, [mode, image, setViews, addShape]);

  /* ---- Tool bepaalt of de kaart zelf sleept ---- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tool === "move") { map.dragging.enable(); map.doubleClickZoom.enable(); }
    else { map.dragging.disable(); map.doubleClickZoom.disable(); }
    elRef.current.style.cursor = tool === "move" ? "" : "crosshair";
  }, [tool, ready]);

  /* ---- Tekeningen tonen ---- */
  useEffect(() => {
    const lyr = shapesLyr.current;
    if (!lyr || !mapRef.current) return;
    lyr.clearLayers();
    const erase = tool === "erase";
    for (const s of shapes[mode] || []) {
      let layer;
      if (s.kind === "pin") {
        layer = L.circleMarker(s.at, { radius: 9, color: "#111", weight: 2, fillColor: "#f59e0b", fillOpacity: 1, interactive: erase });
      } else {
        layer = L.polygon(s.pts, { ...STYLE[s.kind], interactive: erase, smoothFactor: 1.5 });
      }
      if (erase) layer.on("click", (e) => {
        L.DomEvent.stop(e);
        setShapes(p => ({ ...p, [mode]: p[mode].filter(x => x.id !== s.id) }));
      });
      layer.addTo(lyr);
    }
  }, [shapes, mode, tool, ready, setShapes]);

  /* ---- Speelgebied opzoeken en omlijnen ---- */
  useEffect(() => {
    if (mode !== "osm" || !mapRef.current) return;
    const q = (areaName || "").trim();
    if (!q || area?.query === q) return;
    let stop = false;
    flash(`Zoeken naar "${q}"…`);
    geocode(q).then(r => {
      if (stop) return;
      if (!r) { flash(`"${q}" niet gevonden. Probeer een andere naam.`); setArea({ query: q, bounds: null, outline: null }); return; }
      setArea(r);
      setMsg("");
      mapRef.current?.fitBounds(r.bounds);
    }).catch(() => { if (!stop) flash("Gebied opzoeken lukt niet (geen internet?)."); });
    return () => { stop = true; };
  }, [areaName, area, mode, ready, setArea, flash]);

  useEffect(() => {
    const lyr = areaLyr.current;
    if (!lyr || !mapRef.current) return;
    lyr.clearLayers();
    if (mode === "osm" && area?.outline) {
      L.geoJSON(area.outline, { interactive: false, style: { color: "#f59e0b", weight: 2.5, fill: false, dashArray: "8 6" } }).addTo(lyr);
    }
  }, [area, mode, ready]);

  /* ---- Opnieuw meten zodra de kaart weer zichtbaar wordt ---- */
  useEffect(() => {
    if (active && mapRef.current) setTimeout(() => mapRef.current?.invalidateSize(), 0);
  }, [active, ready]);

  /* ---- Acties ---- */
  const locate = () => {
    if (!navigator.geolocation) { flash("Deze browser kan je locatie niet bepalen."); return; }
    flash("Locatie bepalen…");
    navigator.geolocation.getCurrentPosition((pos) => {
      const map = mapRef.current;
      if (!map || modeRef.current !== "osm") return;
      const ll = [pos.coords.latitude, pos.coords.longitude];
      gpsLyr.current.clearLayers();
      L.circle(ll, { radius: pos.coords.accuracy, color: "#3b82f6", weight: 1, fillOpacity: 0.12, interactive: false }).addTo(gpsLyr.current);
      L.circleMarker(ll, { radius: 7, color: "#fff", weight: 2, fillColor: "#3b82f6", fillOpacity: 1, interactive: false }).addTo(gpsLyr.current);
      map.setView(ll, Math.max(map.getZoom(), 14));
      setMsg("");
    }, (err) => {
      flash(err.code === 1 ? "Geen toestemming voor je locatie. Sta dit toe in je browser." : "Locatie bepalen lukt niet.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
  };

  const fit = () => {
    const map = mapRef.current;
    if (!map) return;
    if (mode === "eigen" && image) map.fitBounds([[0, 0], [image.h, image.w]]);
    else if (area?.bounds) map.fitBounds(area.bounds);
    else map.setView(NL_VIEW.c, NL_VIEW.z);
  };

  const changeArea = () => {
    const q = window.prompt("Welk gebied speel je? Een stad, regio of land.", areaName || "");
    if (q == null) return;
    onAreaChange(q.trim());
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (image && (shapes.eigen || []).length && !window.confirm("Nieuwe afbeelding kiezen? De tekening op je eigen kaart wordt dan gewist.")) return;
    try {
      const img = await shrinkImage(f);
      setShapes(p => ({ ...p, eigen: [] }));
      setViews(p => { const n = { ...p }; delete n.eigen; return n; });
      if (!save("seeker.mapImage", img)) flash("Afbeelding is te groot om te bewaren. Hij blijft staan tot je de pagina herlaadt.");
      setImage(img);
    } catch (err) {
      flash("Deze afbeelding kan niet geopend worden.");
    }
  };

  const undo = () => setShapes(p => ({ ...p, [mode]: (p[mode] || []).slice(0, -1) }));
  const clearAll = () => {
    if (!(shapes[mode] || []).length) return;
    if (window.confirm("Alle markeringen op deze kaart wissen?")) setShapes(p => ({ ...p, [mode]: [] }));
  };

  const pill = (on, color) => ({
    padding: "6px 10px", borderRadius: 18, border: `1px solid ${on ? color : "rgba(255,255,255,0.15)"}`,
    background: on ? color + "30" : "rgba(10,10,20,0.85)", color: on ? color : TEXT,
    fontSize: 12, fontFamily: SANS, cursor: "pointer", whiteSpace: "nowrap", backdropFilter: "blur(4px)",
  });
  const needUpload = mode === "eigen" && !image;

  return (
    <div style={{ flex: 1, display: active ? "flex" : "none", flexDirection: "column", minHeight: 0 }}>
      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        <div ref={elRef} key={mode + (image ? "i" : "")} style={{ position: "absolute", inset: 0, background: "#0b0b16" }} />

        {/* Bovenbalk over de kaart */}
        <div style={{ position: "absolute", top: 8, left: 8, right: 8, display: "flex", gap: 6, zIndex: 500, pointerEvents: "none" }}>
          <div style={{ display: "flex", gap: 4, pointerEvents: "auto" }}>
            <button style={pill(mode === "osm", "#34d399")} onClick={() => setMode("osm")}>Kaart</button>
            <button style={pill(mode === "eigen", "#34d399")} onClick={() => setMode("eigen")}>Eigen kaart</button>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", gap: 4, pointerEvents: "auto" }}>
            {mode === "osm" && <button style={pill(false)} onClick={locate} title="Mijn locatie">📍</button>}
            {mode === "osm" && <button style={pill(false)} onClick={changeArea} title="Speelgebied kiezen">Gebied</button>}
            {mode === "eigen" && image && <button style={pill(false)} onClick={() => fileRef.current.click()}>Andere</button>}
            {!needUpload && <button style={pill(false)} onClick={fit} title="Hele gebied in beeld">⤢</button>}
          </div>
        </div>

        {msg && (
          <div style={{ position: "absolute", top: 50, left: "50%", transform: "translateX(-50%)", zIndex: 500, padding: "6px 12px", borderRadius: 8, background: "rgba(10,10,20,0.9)", color: TEXT, fontSize: 12, fontFamily: SANS, maxWidth: "85%", textAlign: "center" }}>
            {msg}
          </div>
        )}

        {needUpload && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, zIndex: 400 }}>
            <div style={{ textAlign: "center", maxWidth: 300, fontFamily: SANS }}>
              <div style={{ fontSize: 15, color: TEXT, fontWeight: 600, marginBottom: 6 }}>Eigen kaart gebruiken</div>
              <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.6, marginBottom: 16 }}>
                Maak een screenshot van het speelgebied in je kaart-app, op elk zoomniveau, en upload die hier. Je tekeningen worden bewaard.
              </div>
              <button onClick={() => fileRef.current.click()} style={{ padding: "11px 18px", borderRadius: 10, border: "none", background: "#34d399", color: "#000", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: SANS }}>
                Afbeelding kiezen
              </button>
            </div>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
      </div>

      {/* Gereedschap onderin */}
      <div style={{ display: "flex", gap: 4, padding: "8px 8px calc(8px + env(safe-area-inset-bottom))", borderTop: `1px solid ${BORDER}`, background: SURFACE, overflowX: "auto" }}>
        {TOOLS.map(t => (
          <button key={t.id} disabled={needUpload} onClick={() => setTool(t.id)} style={{
            flex: "1 0 auto", padding: "7px 6px", borderRadius: 10, border: `1px solid ${tool === t.id ? t.color : BORDER}`,
            background: tool === t.id ? t.color + "25" : "transparent", color: tool === t.id ? t.color : MUTED,
            fontSize: 11, fontFamily: SANS, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 54,
          }}>
            <span style={{ fontSize: 15, lineHeight: 1 }}>{t.icon}</span>{t.label}
          </button>
        ))}
        <button onClick={undo} style={{ flex: "0 0 auto", padding: "7px 8px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, fontSize: 11, fontFamily: SANS, cursor: "pointer", minWidth: 44 }}>
          <div style={{ fontSize: 15, lineHeight: 1 }}>↩</div>Terug
        </button>
        <button onClick={clearAll} style={{ flex: "0 0 auto", padding: "7px 8px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, fontSize: 11, fontFamily: SANS, cursor: "pointer", minWidth: 44 }}>
          <div style={{ fontSize: 15, lineHeight: 1 }}>🗑</div>Wis
        </button>
      </div>
    </div>
  );
}
