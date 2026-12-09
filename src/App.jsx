import { useState } from "react";
import { CAT_META, QUESTIONS, SIZE_LABEL, TYPE_LABEL, buildDeck, shuffle } from "./data.js";
import { usePersisted, useTimer, useWakeLock, clearGame, fmt } from "./store.js";
import { APP_BG, SURFACE, BORDER, TEXT, MUTED, DIMMER, MONO, SANS, card, modal as modalS, panel, label, typeTag } from "./ui.js";
import MapPanel from "./MapPanel.jsx";

/* ==================== STARTSCHERM ==================== */

const SIZES = [
  ["S", "Klein",  "Dorp of deel van een stad · 4–8 uur · 30 min verstoppen"],
  ["M", "Middel", "Stad of regio rond een stad · ~1 dag · 60 min verstoppen"],
  ["L", "Groot",  "Regio of land · 2–4 dagen · 3 uur verstoppen"],
];

function SetupScreen({ game, onStart, onContinue, onNew }) {
  const [size, setSize] = useState("M");
  const [area, setArea] = useState("");

  return (
    <div style={{ minHeight:"100dvh", background:APP_BG, color:TEXT, fontFamily:SANS }}>
      <div style={{ maxWidth:480, margin:"0 auto", padding:"40px 20px" }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ fontFamily:MONO, fontSize:10, letterSpacing:4, color:"#f59e0b", marginBottom:10 }}>JETLAG: THE GAME</div>
          <div style={{ fontSize:32, fontWeight:700, color:"#fff", lineHeight:1.1 }}>Hide & Seek</div>
          <div style={{ fontSize:13, color:MUTED, marginTop:6 }}>Hulpapp voor tijdens het spel</div>
        </div>

        {game ? (
          <>
            <div style={{ ...card, padding:"16px", borderColor:"#f59e0b60", marginBottom:12 }}>
              <div style={{ fontSize:11, letterSpacing:2, color:"#f59e0b", textTransform:"uppercase", marginBottom:6 }}>Lopend spel</div>
              <div style={{ fontSize:16, fontWeight:600 }}>{game.role === "seeker" ? "Seeker" : "Hider"} · {SIZE_LABEL[game.size]}</div>
              {game.area && <div style={{ fontSize:13, color:MUTED, marginTop:2 }}>{game.area}</div>}
              <button onClick={onContinue} style={{ width:"100%", marginTop:14, padding:14, borderRadius:10, border:"none", background:"#f59e0b", color:"#000", fontWeight:700, fontSize:15, cursor:"pointer", fontFamily:SANS }}>
                Doorgaan
              </button>
            </div>
            <button onClick={() => { if (window.confirm("Nieuw spel starten? Alles van het huidige spel wordt gewist: vragen, hand, timer en kaart.")) onNew(); }}
              style={{ width:"100%", padding:12, borderRadius:10, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, fontSize:14, cursor:"pointer", fontFamily:SANS }}>
              Nieuw spel starten
            </button>
          </>
        ) : (
          <>
            <label style={label}>Spelgrootte</label>
            {SIZES.map(([k, lbl, sub]) => (
              <button key={k} onClick={() => setSize(k)} style={{
                width:"100%", textAlign:"left", padding:"12px 14px", marginBottom:6, borderRadius:10, cursor:"pointer", fontFamily:SANS,
                border:`1px solid ${size===k ? "#f59e0b" : BORDER}`, background: size===k ? "#f59e0b10" : SURFACE, color:TEXT,
                display:"flex", alignItems:"center", gap:12,
              }}>
                <div style={{ width:28, height:28, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:14, background: size===k ? "#f59e0b25" : "#1e1e30", color: size===k ? "#f59e0b" : MUTED }}>{k}</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:14, color: size===k ? "#f59e0b" : TEXT }}>{lbl}</div>
                  <div style={{ fontSize:11, color:"#475569", marginTop:1 }}>{sub}</div>
                </div>
              </button>
            ))}

            <div style={{ marginTop:24, marginBottom:8 }}>
              <label style={{ ...label, marginBottom:8 }}>Speelgebied (optioneel)</label>
              <input value={area} onChange={e => setArea(e.target.value)} placeholder="bijv. Utrecht of Nederland"
                style={{ width:"100%", padding:"11px 14px", borderRadius:10, background:SURFACE, border:`1px solid ${BORDER}`, color:TEXT, fontSize:16, outline:"none", boxSizing:"border-box", fontFamily:SANS }} />
              <div style={{ fontSize:11, color:"#475569", marginTop:6 }}>De seeker-kaart zoomt hier automatisch op in.</div>
            </div>

            <div style={{ marginTop:28 }}>
              <label style={label}>Ik ben de...</label>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => onStart("seeker", size, area.trim())} style={{ flex:1, padding:16, borderRadius:12, border:"1px solid #3b82f6", background:"#3b82f610", color:"#93c5fd", cursor:"pointer", fontWeight:700, fontSize:16, fontFamily:SANS }}>
                  Seeker
                </button>
                <button onClick={() => onStart("hider", size, area.trim())} style={{ flex:1, padding:16, borderRadius:12, border:"1px solid #f59e0b", background:"#f59e0b10", color:"#fbbf24", cursor:"pointer", fontWeight:700, fontSize:16, fontFamily:SANS }}>
                  Hider
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ==================== TIMER ==================== */

function TimerBar({ timer, color }) {
  return (
    <div style={{ textAlign:"right", flexShrink:0 }}>
      <div style={{ fontFamily:MONO, fontSize:22, fontWeight:700, color: timer.running ? color : "#475569" }}>{fmt(timer.elapsed)}</div>
      <div style={{ display:"flex", gap:5, justifyContent:"flex-end", marginTop:3 }}>
        <button onClick={timer.toggle} style={{ fontSize:11, padding:"3px 8px", borderRadius:5, border:`1px solid ${timer.running ? "#ef4444" : color}`, background:"none", color: timer.running ? "#ef4444" : color, cursor:"pointer", fontFamily:SANS }}>
          {timer.running ? "Pauze" : "Start"}
        </button>
        <button onClick={() => { if (timer.elapsed === 0 || window.confirm("Timer op nul zetten?")) timer.reset(); }} style={{ fontSize:11, padding:"3px 8px", borderRadius:5, border:`1px solid ${DIMMER}`, background:"none", color:MUTED, cursor:"pointer", fontFamily:SANS }}>Reset</button>
      </div>
    </div>
  );
}

function Header({ onBack, title, sub, children }) {
  return (
    <div style={{ padding:"12px 16px", paddingTop:"calc(12px + env(safe-area-inset-top))", borderBottom:`1px solid ${BORDER}`, display:"flex", alignItems:"center", gap:10, position:"sticky", top:0, background:APP_BG, zIndex:600, flexShrink:0 }}>
      <button onClick={onBack} aria-label="Naar startscherm" style={{ background:"none", border:"none", color:MUTED, cursor:"pointer", fontSize:22, padding:"0 4px 0 0", lineHeight:1 }}>←</button>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:12, color:MUTED, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{title}</div>
        <div style={{ fontSize:11, color:DIMMER }}>{sub}</div>
      </div>
      {children}
    </div>
  );
}

/* ==================== SEEKER ==================== */

function SeekerScreen({ game, setGame, onBack }) {
  const { size, area } = game;
  const timer = useTimer("seeker.timer");
  const [view, setView]           = usePersisted("seeker.screen", "questions");
  const [activeTab, setActiveTab] = usePersisted("seeker.tab", "matching");
  const [asked, setAsked]         = usePersisted("seeker.asked", {});
  const [lastCat, setLastCat]     = usePersisted("seeker.lastCat", null);
  const [modal, setModal]         = useState(null);
  const [pendingAns, setPending]  = useState("");

  const cats       = Object.entries(CAT_META).filter(([k]) => !(k === "tentacle" && size === "S"));
  const visibleQs  = QUESTIONS.filter(q => q.cat === activeTab && q.sizes.includes(size));
  const totalAsked = Object.values(asked).reduce((s, v) => s + v.count, 0);
  const catAskedCount = (cat) => QUESTIONS.filter(q => q.cat === cat && asked[q.id]).length;
  const catTotal      = (cat) => QUESTIONS.filter(q => q.cat === cat && q.sizes.includes(size)).length;

  const confirmAsk = () => {
    if (!modal) return;
    setAsked(p => ({ ...p, [modal.id]: { answer: pendingAns, count: (p[modal.id]?.count || 0) + 1 } }));
    setLastCat(modal.cat);
    setModal(null);
  };

  const isMap = view === "map";

  return (
    <div style={{ background:APP_BG, color:TEXT, fontFamily:SANS, ...(isMap ? { height:"100dvh", overflow:"hidden" } : { minHeight:"100dvh" }) }}>
      <div style={{ maxWidth: isMap ? "none" : 480, margin:"0 auto", display:"flex", flexDirection:"column", ...(isMap ? { height:"100%" } : { minHeight:"100dvh" }) }}>

        <Header onBack={onBack} title={`Seeker · ${area || SIZE_LABEL[size]}`} sub={`${totalAsked} vragen gesteld`}>
          <button onClick={() => setView(isMap ? "questions" : "map")} style={{ padding:"7px 11px", borderRadius:8, border:`1px solid ${isMap ? "#34d399" : BORDER}`, background: isMap ? "#34d39920" : "transparent", color: isMap ? "#34d399" : TEXT, fontSize:12, cursor:"pointer", fontFamily:SANS, whiteSpace:"nowrap", flexShrink:0 }}>
            {isMap ? "↩ Vragen" : "🗺 Kaart"}
          </button>
          <TimerBar timer={timer} color="#34d399" />
        </Header>

        {/* De kaart blijft altijd gemonteerd, zodat schakelen niets weggooit */}
        <MapPanel active={isMap} areaName={area} onAreaChange={(a) => setGame(g => ({ ...g, area: a }))} />

        <div style={{ display: isMap ? "none" : "flex", flexDirection:"column", flex:1 }}>
          {lastCat && (
            <div style={{ padding:"7px 18px", background:"#f59e0b08", borderBottom:`1px solid ${BORDER}`, fontSize:11, color:"#f59e0b" }}>
              Volgende vraag mag niet uit <b>{CAT_META[lastCat]?.label}</b> komen (niet twee keer achter elkaar)
            </div>
          )}

          <div style={{ display:"flex", overflowX:"auto", padding:"8px 18px", gap:6, borderBottom:`1px solid ${BORDER}` }}>
            {cats.map(([key, meta]) => {
              const n = catAskedCount(key), total = catTotal(key), locked = key === lastCat;
              return (
                <button key={key} onClick={() => setActiveTab(key)} style={{
                  flexShrink:0, padding:"6px 12px", borderRadius:20, border:"1px solid", cursor:"pointer", fontFamily:SANS,
                  borderColor: activeTab === key ? meta.color : BORDER,
                  background:  activeTab === key ? meta.color + "20" : "transparent",
                  color:       locked ? DIMMER : (activeTab === key ? meta.color : MUTED),
                  fontSize:12,
                }}>
                  {meta.label} {n > 0 && <span style={{ fontSize:10, opacity:0.7 }}>{n}/{total}</span>}
                  {locked && " 🔒"}
                </button>
              );
            })}
          </div>

          <div style={{ padding:"6px 18px", fontSize:11, color:DIMMER, borderBottom:`1px solid ${BORDER}` }}>
            {CAT_META[activeTab]?.fmt} · Hider trekt {CAT_META[activeTab]?.draw}, houdt {CAT_META[activeTab]?.keep}
          </div>

          <div style={{ flex:1, padding:"10px 18px 80px" }}>
            {visibleQs.map(q => {
              const a = asked[q.id], locked = q.cat === lastCat, meta = CAT_META[q.cat];
              return (
                <div key={q.id} style={{ ...card, opacity: locked ? 0.35 : 1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, color: a ? "#475569" : TEXT, display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
                        {q.label}
                        {a?.count > 1 && <span style={{ fontSize:10, color:"#f59e0b", padding:"1px 5px", borderRadius:4, background:"#f59e0b15" }}>×{a.count}</span>}
                        {a && <span style={{ fontSize:10, color:"#22c55e" }}>✓</span>}
                      </div>
                      {q.note && <div style={{ fontSize:11, color:"#475569", marginTop:1 }}>{q.note}</div>}
                      {a?.answer && <div style={{ fontSize:12, color:meta.color, marginTop:2 }}>→ {a.answer}</div>}
                    </div>
                    <button disabled={locked} onClick={() => { setModal(q); setPending(""); }} style={{
                      padding:"7px 12px", borderRadius:7, border:"1px solid",
                      borderColor: locked ? BORDER : meta.color, background: locked ? "transparent" : meta.color + "15",
                      color: locked ? DIMMER : meta.color, cursor: locked ? "default" : "pointer", fontSize:12, fontFamily:SANS, fontWeight:500, flexShrink:0,
                    }}>
                      {a ? "Opnieuw" : "Vraag"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {modal && (
          <div style={modalS} onClick={() => setModal(null)}>
            <div style={panel} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:4 }}>{CAT_META[modal.cat]?.label.toUpperCase()}</div>
              <div style={{ fontSize:20, fontWeight:700, color:"#fff", marginBottom:4 }}>{modal.label}</div>
              <div style={{ fontSize:12, color:"#475569", fontStyle:"italic", marginBottom:16 }}>{CAT_META[modal.cat]?.fmt?.replace("___", modal.label)}</div>
              <div style={{ fontSize:12, color:MUTED, marginBottom:8 }}>Antwoord van de hider:</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                {[...CAT_META[modal.cat].ans, "Geen antwoord"].map(ans => (
                  <button key={ans} onClick={() => setPending(ans)} style={{
                    padding:"9px 14px", borderRadius:8, border:"1px solid", cursor:"pointer", fontFamily:SANS, fontSize:14,
                    borderColor: pendingAns === ans ? CAT_META[modal.cat].color : BORDER,
                    background:  pendingAns === ans ? CAT_META[modal.cat].color + "20" : APP_BG,
                    color:       pendingAns === ans ? CAT_META[modal.cat].color : "#94a3b8",
                  }}>{ans}</button>
                ))}
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={() => setModal(null)} style={{ flex:1, padding:12, borderRadius:9, border:`1px solid ${BORDER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:14, fontFamily:SANS }}>Annuleer</button>
                <button onClick={confirmAsk} style={{ flex:2, padding:12, borderRadius:9, border:"none", background: CAT_META[modal.cat].color, color:"#000", cursor:"pointer", fontSize:14, fontWeight:700, fontFamily:SANS }}>
                  Vraag vastleggen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== HIDER ==================== */

const tColorOf = (c) => c.type === "bonus" ? "#fbbf24" : c.type === "curse" ? "#f87171" : "#60a5fa";

function HiderScreen({ game, onBack }) {
  const { size, area } = game;
  const timer = useTimer("hider.timer");
  const [deck,         setDeck]         = usePersisted("hider.deck", () => buildDeck(size));
  const [hand,         setHand]         = usePersisted("hider.hand", []);
  const [discard,      setDiscard]      = usePersisted("hider.discard", []);
  const [maxHand,      setMaxHand]      = usePersisted("hider.maxHand", 6);
  const [drawModal,    setDrawModal]    = usePersisted("hider.drawModal", null);
  const [playedCurses, setPlayedCurses] = usePersisted("hider.curses", []);
  const [selIdx,       setSelIdx]       = useState([]);
  const [expanded,     setExpanded]     = useState(null);

  const drawForCat = (cat) => {
    const { draw, keep } = CAT_META[cat];
    const n = Math.min(draw, deck.length);
    if (n === 0) { alert("De stapel is leeg. Schud eerst de aflegstapel."); return; }
    setDeck(d => d.slice(n));
    setDrawModal({ drawn: deck.slice(0, n), keep: Math.min(keep, n), cat });
    setSelIdx([]);
  };

  // Annuleren legt de getrokken kaarten terug bovenop de stapel, zodat er niets verdwijnt.
  const cancelDraw = () => {
    if (drawModal) setDeck(d => [...drawModal.drawn, ...d]);
    setDrawModal(null);
  };

  const confirmDraw = () => {
    if (!drawModal || selIdx.length === 0) return;
    const kept = selIdx.map(i => drawModal.drawn[i]);
    const rest = drawModal.drawn.filter((_, i) => !selIdx.includes(i));
    setHand(h => [...h, ...kept]);
    setDiscard(d => [...d, ...rest]);
    setDrawModal(null);
  };

  const discardCard = (uid) => {
    const c = hand.find(x => x.uid === uid);
    if (!c) return;
    setHand(h => h.filter(x => x.uid !== uid));
    setDiscard(d => [...d, c]);
    setExpanded(null);
  };

  const playCard = (uid) => {
    const c = hand.find(x => x.uid === uid);
    if (!c) return;
    const drawN = c.action === "expand" ? 1 : c.action === "d1d2" ? 2 : c.action === "d2d3" ? 3 : 0;
    if (drawN) {
      const n = Math.min(drawN, deck.length);
      setDeck(d => d.slice(n));
      setHand(h => [...h, ...deck.slice(0, n)]);
    }
    if (c.action === "expand") setMaxHand(m => Math.min(m + 1, 8));
    if (c.type === "curse") setPlayedCurses(pc => [...pc, c]);
    setHand(h => h.filter(x => x.uid !== uid));
    setDiscard(d => [...d, c]);
    setExpanded(null);
  };

  const reshuffleDeck = () => { setDeck(shuffle(discard)); setDiscard([]); };

  const bonusInHand = hand.filter(c => c.type === "bonus").reduce((s, c) => s + c.value, 0);
  const overMax     = hand.length > maxHand;

  return (
    <div style={{ minHeight:"100dvh", background:APP_BG, color:TEXT, fontFamily:SANS }}>
      <div style={{ maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column", minHeight:"100dvh" }}>
        <Header onBack={onBack} title={`Hider · ${area || SIZE_LABEL[size]}`} sub={`${deck.length} op stapel · ${discard.length} afgelegd · hand ${hand.length}/${maxHand}`}>
          <TimerBar timer={timer} color="#f59e0b" />
        </Header>

        {overMax && (
          <div style={{ padding:"7px 18px", background:"#ef444408", borderBottom:`1px solid ${BORDER}`, fontSize:11, color:"#ef4444" }}>
            Hand te groot! Leg kaarten af tot je er {maxHand} hebt.
          </div>
        )}

        <div style={{ padding:"12px 18px", borderBottom:`1px solid ${BORDER}` }}>
          <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:8, textTransform:"uppercase" }}>Vraag beantwoord? Trek kaarten</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {Object.entries(CAT_META).filter(([k]) => !(k === "tentacle" && size === "S")).map(([key, meta]) => (
              <button key={key} onClick={() => drawForCat(key)} style={{
                padding:"6px 12px", borderRadius:20, border:`1px solid ${meta.color}`, background: meta.color + "15",
                color: meta.color, fontSize:12, cursor:"pointer", fontFamily:SANS,
              }}>
                {meta.label} ({meta.draw}→{meta.keep})
              </button>
            ))}
          </div>
          {deck.length === 0 && discard.length > 0 && (
            <button onClick={reshuffleDeck} style={{ marginTop:8, padding:"7px 14px", borderRadius:8, border:"1px solid #f59e0b", background:"transparent", color:"#f59e0b", cursor:"pointer", fontSize:12, fontFamily:SANS }}>
              Aflegstapel schudden ({discard.length}) →
            </button>
          )}
        </div>

        <div style={{ flex:1, padding:"12px 18px 80px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <div style={{ fontSize:10, letterSpacing:2, color:MUTED, textTransform:"uppercase" }}>Hand ({hand.length}/{maxHand})</div>
            {bonusInHand > 0 && <div style={{ fontFamily:MONO, fontSize:13, color:"#f59e0b", fontWeight:700 }}>+{bonusInHand} min bonus</div>}
          </div>

          {hand.length === 0 && (
            <div style={{ textAlign:"center", padding:"36px 0", color:DIMMER, fontSize:14, lineHeight:1.8 }}>
              Nog geen kaarten in je hand.<br />Beantwoord een vraag om te trekken.
            </div>
          )}

          {hand.map(c => {
            const isExp = expanded === c.uid, tColor = tColorOf(c);
            return (
              <div key={c.uid} style={{ ...card, borderColor: isExp ? tColor + "50" : BORDER, cursor:"pointer" }} onClick={() => setExpanded(isExp ? null : c.uid)}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background: c.color || tColor, flexShrink:0 }} />
                  <div style={{ flex:1, fontSize:14, color:TEXT, fontWeight:500 }}>{c.name}</div>
                  <span style={typeTag(c.type)}>{TYPE_LABEL[c.type]}</span>
                  <span style={{ fontSize:11, color:MUTED }}>{isExp ? "▲" : "▼"}</span>
                </div>
                {isExp && (
                  <div style={{ marginTop:10 }}>
                    <div style={{ fontSize:12, color:"#94a3b8", marginBottom:4, lineHeight:1.5 }}>{c.desc}</div>
                    {c.cost && <div style={{ fontSize:11, color:"#f87171", marginBottom:8 }}>Kosten: {c.cost}</div>}
                    <div style={{ display:"flex", gap:7, marginTop:10 }}>
                      <button onClick={e => { e.stopPropagation(); discardCard(c.uid); }} style={{ flex:1, padding:9, borderRadius:8, border:`1px solid ${DIMMER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:12, fontFamily:SANS }}>
                        Afleggen
                      </button>
                      {c.type !== "bonus" && (
                        <button onClick={e => { e.stopPropagation(); playCard(c.uid); }} style={{ flex:1, padding:9, borderRadius:8, border:`1px solid ${tColor}`, background: tColor + "15", color:tColor, cursor:"pointer", fontSize:12, fontFamily:SANS, fontWeight:600 }}>
                          Speel kaart
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {playedCurses.length > 0 && (
            <div style={{ marginTop:20 }}>
              <div style={{ fontSize:10, letterSpacing:2, color:"#f87171", textTransform:"uppercase", marginBottom:8 }}>Gespeelde curses</div>
              {playedCurses.map((c, i) => (
                <div key={i} style={{ ...card, borderColor:"#f8717130", background:"#f8717108" }}>
                  <div style={{ fontSize:13, color:"#f87171", fontWeight:600 }}>{c.name}</div>
                  <div style={{ fontSize:11, color:MUTED, marginTop:2, lineHeight:1.5 }}>{c.desc}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {drawModal && (
          <div style={modalS} onClick={cancelDraw}>
            <div style={panel} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:4 }}>
                {CAT_META[drawModal.cat]?.label.toUpperCase()} · TREK {drawModal.drawn.length}, HOUD {drawModal.keep}
              </div>
              <div style={{ fontSize:18, fontWeight:700, color:"#fff", marginBottom:2 }}>
                Kies {drawModal.keep} kaart{drawModal.keep > 1 ? "en" : ""} om te houden
              </div>
              <div style={{ fontSize:12, color:MUTED, marginBottom:14 }}>{selIdx.length}/{drawModal.keep} gekozen</div>

              {drawModal.drawn.map((c, i) => {
                const sel = selIdx.includes(i), tColor = tColorOf(c);
                const blocked = !sel && selIdx.length >= drawModal.keep;
                return (
                  <button key={i} onClick={() => {
                    if (sel) setSelIdx(s => s.filter(x => x !== i));
                    else if (!blocked) setSelIdx(s => [...s, i]);
                  }} style={{
                    width:"100%", textAlign:"left", padding:"12px 14px", marginBottom:7, borderRadius:10, cursor: blocked ? "not-allowed" : "pointer", fontFamily:SANS,
                    border:`2px solid ${sel ? tColor : BORDER}`, background: sel ? tColor + "15" : APP_BG, opacity: blocked ? 0.4 : 1,
                  }}>
                    <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                      <div style={{ width:8, height:8, borderRadius:"50%", background: c.color || tColor, flexShrink:0, marginTop:4 }} />
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:14, color:TEXT, fontWeight:600, display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                          {c.name} <span style={typeTag(c.type)}>{TYPE_LABEL[c.type]}</span>
                        </div>
                        <div style={{ fontSize:11, color:MUTED, marginTop:2, lineHeight:1.5 }}>{c.desc}</div>
                      </div>
                    </div>
                  </button>
                );
              })}

              <div style={{ display:"flex", gap:8, marginTop:16 }}>
                <button onClick={cancelDraw} style={{ flex:1, padding:12, borderRadius:9, border:`1px solid ${BORDER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:14, fontFamily:SANS }}>
                  Annuleer
                </button>
                <button onClick={confirmDraw} disabled={selIdx.length === 0} style={{
                  flex:2, padding:12, borderRadius:9, border:"none",
                  background: selIdx.length > 0 ? "#f59e0b" : BORDER, color: selIdx.length > 0 ? "#000" : DIMMER,
                  cursor: selIdx.length > 0 ? "pointer" : "default", fontSize:14, fontWeight:700, fontFamily:SANS,
                }}>
                  {selIdx.length > 0 ? `Houd ${selIdx.length} kaart${selIdx.length > 1 ? "en" : ""}` : "Kies kaarten"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== ROOT ==================== */

export default function App() {
  const [game, setGame]     = usePersisted("game", null);           // { size, area, role }
  const [screen, setScreen] = usePersisted("screen", "setup");
  const [gen, setGen]       = useState(0);                          // forceert verse state na "nieuw spel"

  const inGame = !!game && screen !== "setup";
  useWakeLock(inGame);

  const start = (role, size, area) => { clearGame(); setGen(g => g + 1); setGame({ role, size, area }); setScreen(role); };
  const newGame = () => { clearGame(); setGen(g => g + 1); setGame(null); setScreen("setup"); };
  const back = () => setScreen("setup");

  if (inGame && game.role === "seeker") return <SeekerScreen key={gen} game={game} setGame={setGame} onBack={back} />;
  if (inGame && game.role === "hider")  return <HiderScreen  key={gen} game={game} onBack={back} />;
  return <SetupScreen game={game} onStart={start} onContinue={() => setScreen(game.role)} onNew={newGame} />;
}
