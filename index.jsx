import { useState, useEffect, useRef, useCallback } from "react";

/* ==================== DATA ==================== */

const CAT_META = {
  matching:    { label:"Matching",    color:"#60a5fa", draw:3, keep:1, ans:["Yes","No"],                   fmt:"Is your nearest ___ the same as my ___?" },
  measuring:   { label:"Measuring",   color:"#a78bfa", draw:3, keep:1, ans:["Closer","Further"],           fmt:"Compared to me, are you closer to or further from ___?" },
  radar:       { label:"Radar",       color:"#34d399", draw:2, keep:1, ans:["Yes","No"],                   fmt:"Are you within ___ of me?" },
  thermometer: { label:"Thermometer", color:"#fbbf24", draw:2, keep:1, ans:["Hotter","Colder"],           fmt:"After traveling ___, am I hotter or colder?" },
  photo:       { label:"Photo",       color:"#f472b6", draw:1, keep:1, ans:["Answered","Cannot answer"],  fmt:"Send me a photo of ___." },
  tentacle:    { label:"Tentacle",    color:"#fb923c", draw:4, keep:2, ans:["Named location","Out of reach"], fmt:"Within ___ of me, which ___ are you nearest to?" },
};

const QUESTIONS = [
  {id:"m01",cat:"matching",   label:"Commercial Airport",            sizes:["S","M","L"]},
  {id:"m02",cat:"matching",   label:"Transit Line",                  sizes:["S","M","L"],note:"Must be riding transit to ask"},
  {id:"m03",cat:"matching",   label:"Station Name Length",           sizes:["S","M","L"]},
  {id:"m04",cat:"matching",   label:"Street or Path",                sizes:["S","M","L"]},
  {id:"m05",cat:"matching",   label:"1st Admin Division",            sizes:["S","M","L"]},
  {id:"m06",cat:"matching",   label:"2nd Admin Division",            sizes:["S","M","L"]},
  {id:"m07",cat:"matching",   label:"3rd Admin Division",            sizes:["S","M","L"]},
  {id:"m08",cat:"matching",   label:"4th Admin Division",            sizes:["M","L"]},
  {id:"m09",cat:"matching",   label:"Mountain",                      sizes:["S","M","L"]},
  {id:"m10",cat:"matching",   label:"Landmass",                      sizes:["S","M","L"]},
  {id:"m11",cat:"matching",   label:"Park",                          sizes:["S","M","L"]},
  {id:"m12",cat:"matching",   label:"Amusement Park",                sizes:["S","M","L"]},
  {id:"m13",cat:"matching",   label:"Zoo",                           sizes:["S","M","L"]},
  {id:"m14",cat:"matching",   label:"Aquarium",                      sizes:["S","M","L"]},
  {id:"m15",cat:"matching",   label:"Golf Course",                   sizes:["S","M","L"]},
  {id:"m16",cat:"matching",   label:"Museum",                        sizes:["S","M","L"]},
  {id:"m17",cat:"matching",   label:"Movie Theater",                 sizes:["S","M","L"]},
  {id:"m18",cat:"matching",   label:"Hospital",                      sizes:["S","M","L"]},
  {id:"m19",cat:"matching",   label:"Library",                       sizes:["S","M","L"]},
  {id:"m20",cat:"matching",   label:"Foreign Consulate",             sizes:["S","M","L"]},
  {id:"e01",cat:"measuring",  label:"Commercial Airport",            sizes:["S","M","L"]},
  {id:"e02",cat:"measuring",  label:"High-Speed Train Line",         sizes:["S","M","L"]},
  {id:"e03",cat:"measuring",  label:"Rail Station",                  sizes:["S","M","L"]},
  {id:"e04",cat:"measuring",  label:"International Border",          sizes:["S","M","L"]},
  {id:"e05",cat:"measuring",  label:"1st Admin Division Border",     sizes:["S","M","L"]},
  {id:"e06",cat:"measuring",  label:"2nd Admin Division Border",     sizes:["S","M","L"]},
  {id:"e07",cat:"measuring",  label:"Sea Level (altitude)",          sizes:["S","M","L"]},
  {id:"e08",cat:"measuring",  label:"Body of Water",                 sizes:["S","M","L"]},
  {id:"e09",cat:"measuring",  label:"Coastline",                     sizes:["S","M","L"]},
  {id:"e10",cat:"measuring",  label:"Mountain",                      sizes:["S","M","L"]},
  {id:"e11",cat:"measuring",  label:"Park",                          sizes:["S","M","L"]},
  {id:"e12",cat:"measuring",  label:"Amusement Park",                sizes:["S","M","L"]},
  {id:"e13",cat:"measuring",  label:"Zoo",                           sizes:["S","M","L"]},
  {id:"e14",cat:"measuring",  label:"Aquarium",                      sizes:["S","M","L"]},
  {id:"e15",cat:"measuring",  label:"Golf Course",                   sizes:["S","M","L"]},
  {id:"e16",cat:"measuring",  label:"Museum",                        sizes:["S","M","L"]},
  {id:"e17",cat:"measuring",  label:"Movie Theater",                 sizes:["S","M","L"]},
  {id:"e18",cat:"measuring",  label:"Hospital",                      sizes:["S","M","L"]},
  {id:"e19",cat:"measuring",  label:"Library",                       sizes:["S","M","L"]},
  {id:"e20",cat:"measuring",  label:"Foreign Consulate",             sizes:["S","M","L"]},
  {id:"r01",cat:"radar",      label:"¼ Mile",                        sizes:["S","M","L"]},
  {id:"r02",cat:"radar",      label:"½ Mile",                        sizes:["S","M","L"]},
  {id:"r03",cat:"radar",      label:"1 Mile",                        sizes:["S","M","L"]},
  {id:"r04",cat:"radar",      label:"3 Miles",                       sizes:["S","M","L"]},
  {id:"r05",cat:"radar",      label:"5 Miles",                       sizes:["S","M","L"]},
  {id:"r06",cat:"radar",      label:"10 Miles",                      sizes:["S","M","L"]},
  {id:"r07",cat:"radar",      label:"25 Miles",                      sizes:["M","L"]},
  {id:"r08",cat:"radar",      label:"50 Miles",                      sizes:["M","L"]},
  {id:"r09",cat:"radar",      label:"100 Miles",                     sizes:["L"]},
  {id:"r10",cat:"radar",      label:"Custom Distance",               sizes:["S","M","L"]},
  {id:"t01",cat:"thermometer",label:"½ Mile",                        sizes:["S","M","L"]},
  {id:"t02",cat:"thermometer",label:"3 Miles",                       sizes:["S","M","L"]},
  {id:"t03",cat:"thermometer",label:"10 Miles",                      sizes:["M","L"]},
  {id:"t04",cat:"thermometer",label:"50 Miles",                      sizes:["L"]},
  {id:"p01",cat:"photo",      label:"Building from Station",         sizes:["S","M","L"]},
  {id:"p02",cat:"photo",      label:"Widest Street",                 sizes:["S","M","L"]},
  {id:"p03",cat:"photo",      label:"Tree",                          sizes:["S","M","L"]},
  {id:"p04",cat:"photo",      label:"Tallest Structure in Sightline",sizes:["S","M","L"]},
  {id:"p05",cat:"photo",      label:"Selfie",                        sizes:["S","M","L"]},
  {id:"p06",cat:"photo",      label:"The Sky (straight up)",         sizes:["S","M","L"]},
  {id:"p07",cat:"photo",      label:"Tallest Building from Station", sizes:["M","L"]},
  {id:"p08",cat:"photo",      label:"Trace Nearest Street/Path",     sizes:["M","L"]},
  {id:"p09",cat:"photo",      label:"2 Buildings",                   sizes:["M","L"]},
  {id:"p10",cat:"photo",      label:"Restaurant Interior",           sizes:["M","L"]},
  {id:"p11",cat:"photo",      label:"Park",                          sizes:["M","L"]},
  {id:"p12",cat:"photo",      label:"Grocery Store Aisle",           sizes:["M","L"]},
  {id:"p13",cat:"photo",      label:"Place of Worship",              sizes:["M","L"]},
  {id:"p14",cat:"photo",      label:"Train Platform",                sizes:["M","L"]},
  {id:"p15",cat:"photo",      label:"½ Mile of Streets Traced",      sizes:["L"]},
  {id:"p16",cat:"photo",      label:"Tallest Mountain from Station", sizes:["L"]},
  {id:"p17",cat:"photo",      label:"Biggest Water Body in Zone",    sizes:["L"]},
  {id:"p18",cat:"photo",      label:"5 Buildings",                   sizes:["L"]},
  {id:"x01",cat:"tentacle",   label:"Museums (within 1 mi)",         sizes:["M","L"]},
  {id:"x02",cat:"tentacle",   label:"Libraries (within 1 mi)",       sizes:["M","L"]},
  {id:"x03",cat:"tentacle",   label:"Movie Theaters (within 1 mi)", sizes:["M","L"]},
  {id:"x04",cat:"tentacle",   label:"Hospitals (within 1 mi)",       sizes:["M","L"]},
  {id:"x05",cat:"tentacle",   label:"Metro Lines (within 15 mi)",    sizes:["L"]},
  {id:"x06",cat:"tentacle",   label:"Zoos (within 15 mi)",           sizes:["L"]},
  {id:"x07",cat:"tentacle",   label:"Aquariums (within 15 mi)",      sizes:["L"]},
  {id:"x08",cat:"tentacle",   label:"Amusement Parks (within 15 mi)",sizes:["L"]},
];

const POWERUP_DEFS = [
  {id:"pu1", name:"Veto",               color:"#60a5fa", desc:"Play instead of answering. Seekers get no answer. Question still counts as asked, no cards drawn."},
  {id:"pu2", name:"Veto",               color:"#60a5fa", desc:"Play instead of answering. Seekers get no answer. Question still counts as asked, no cards drawn."},
  {id:"pu3", name:"Veto",               color:"#60a5fa", desc:"Play instead of answering. Seekers get no answer. Question still counts as asked, no cards drawn."},
  {id:"pu4", name:"Randomize",          color:"#a78bfa", desc:"Play instead of answering. Seekers pick a different unasked question in the same category. Original not counted."},
  {id:"pu5", name:"Randomize",          color:"#a78bfa", desc:"Play instead of answering. Seekers pick a different unasked question in the same category. Original not counted."},
  {id:"pu6", name:"Discard 1 → Draw 2", color:"#34d399", desc:"Discard 1 card from hand, draw 2 new ones. Play anytime.", action:"d1d2"},
  {id:"pu7", name:"Discard 1 → Draw 2", color:"#34d399", desc:"Discard 1 card from hand, draw 2 new ones. Play anytime.", action:"d1d2"},
  {id:"pu8", name:"Discard 2 → Draw 3", color:"#34d399", desc:"Discard 2 cards from hand, draw 3 new ones. Play anytime.", action:"d2d3"},
  {id:"pu9", name:"Draw 1 + Expand Hand",color:"#10b981",desc:"Draw 1 extra card and permanently increase max hand size by 1 (max 8). Play anytime.", action:"expand"},
  {id:"pu10",name:"Duplicate",          color:"#fbbf24", desc:"Acts as a copy of any card in hand. If held at round end, it can double one time bonus."},
  {id:"pu11",name:"Duplicate",          color:"#fbbf24", desc:"Acts as a copy of any card in hand. If held at round end, it can double one time bonus."},
  {id:"pu12",name:"Move",               color:"#f472b6", desc:"Travel to a new hiding zone — timers pause, seekers freeze. After arriving, disclose your original station. Cannot be played during end game.", action:"move"},
];

const CURSE_DEFS = [
  {id:"c01",name:"The Luxury Car",           cost:"Photo of a car",                           desc:"Seekers must find a more expensive car than the one you photograph before asking next."},
  {id:"c02",name:"The Bridge Troll",         cost:"Seekers must be far enough away",           desc:"Seekers must ask their next question from under a bridge."},
  {id:"c03",name:"The Drained Brain",        cost:"Discard your entire hand",                  desc:"Choose 3 questions in different categories — banned for the rest of the run."},
  {id:"c04",name:"Water Weight",             cost:"Seekers within 300m of water",              desc:"Seekers must carry 2L of liquid each. Dropping it earns you +30/30/60 min bonus."},
  {id:"c05",name:"The Zoologist",            cost:"Photo of a wild animal",                    desc:"Seekers must photograph a wild animal in the same category as yours before asking."},
  {id:"c06",name:"The Egg Partner",          cost:"Discard 2 cards",                           desc:"Seekers must carry an egg as a team member. Cracking it = +30/45/60 min bonus."},
  {id:"c07",name:"The Jammed Door",          cost:"Discard 2 cards",                           desc:"Seekers roll 2d6, need 7+ to enter any doorway for 0.5/1/3 hours."},
  {id:"c08",name:"Spotty Memory",            cost:"Discard a time bonus card",                 desc:"A random question category is disabled at all times for the rest of your run."},
  {id:"c09",name:"The Bird Guide",           cost:"Film a bird",                               desc:"Seekers must film a bird for as long as you did without it leaving frame."},
  {id:"c10",name:"The Unguided Tourist",     cost:"Seekers must be outside",                   desc:"Seekers find a Street View location in real life before they can move or ask again."},
  {id:"c11",name:"The Ransom Note",          cost:"Spell 'Ransom Note' as a ransom note",      desc:"Seekers' next question must be assembled from letters cut out of printed materials."},
  {id:"c12",name:"The Mediocre Travel Agent",cost:"Destination must be further from you",      desc:"Seekers must visit a place you choose nearby, enjoy it, and bring you a souvenir."},
  {id:"c13",name:"The Impressionable Consumer",cost:"Their next question is free",             desc:"Seekers must buy or enter something advertised on a sign they find before asking."},
  {id:"c14",name:"The U-Turn",               cost:"Seekers heading wrong direction",           desc:"Seekers must disembark at the next station and wait for another connection."},
  {id:"c15",name:"The Cairn",                cost:"Build a rock tower yourself first",         desc:"Seekers must build a freestanding rock tower as tall as yours before asking."},
  {id:"c16",name:"The Distant Cuisine",      cost:"You must be at the restaurant",             desc:"Seekers must eat at a restaurant from a country at least as far away as yours."},
  {id:"c17",name:"The Lemon Phylactery",     cost:"Discard a powerup card",                   desc:"Seekers each affix a lemon to their outermost clothing. Dropping it = +30/45/60 min."},
  {id:"c18",name:"The Gambler's Feet",       cost:"Roll a die — if even, no effect",           desc:"Seekers must roll a die before every group of steps for 20/40/60 minutes."},
  {id:"c19",name:"The Hidden Hangman",       cost:"Discard 2 cards",                           desc:"Seekers must play hangman with you and win before asking or boarding transit."},
  {id:"c20",name:"The Endless Tumble",       cost:"Roll a die — if 5/6, no effect",            desc:"Seekers must roll a die 30m away and land a 5 or 6 before asking."},
  {id:"c21",name:"The Right Turn",           cost:"Discard a card",                            desc:"Seekers can only turn right at street intersections for 20/40/60 minutes."},
  {id:"c22",name:"The Urban Explorer",       cost:"Discard 2 cards",                           desc:"Seekers cannot ask questions when on transit or inside a station for the rest of the run."},
  {id:"c23",name:"The Overflowing Chalice",  cost:"Discard a card (benefits YOU)",             desc:"For your next 3 questions, draw +1 extra card (not keep). Matching/Measuring draw 4, Radar/Thermo draw 3, Photo draw 2, Tentacle draw 5."},
  {id:"c24",name:"The Labyrinth",            cost:"Spend time drawing a maze",                 desc:"Seekers must solve a solvable maze you draw before they can ask their next question."},
];

/* ==================== UTILITIES ==================== */

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(size) {
  const vals = { S:[5,5,5,10,10,10,15,15,20,20,25,30], M:[10,10,15,15,20,20,30,30,40,45,60,60], L:[20,20,30,30,40,40,60,60,90,90,120,120] }[size];
  const bonusCards = vals.map((v, i) => ({ uid:`b${i}`, id:`b${i}`, type:"bonus",   name:`+${v} min`, value:v,  color:"#fbbf24", desc:`Add ${v} min to your final hiding time. Only counts if in hand at round end.` }));
  const powerups   = POWERUP_DEFS.map(p => ({ ...p, uid:p.id, type:"powerup" }));
  const curses     = CURSE_DEFS.map(c   => ({ ...c, uid:c.id, type:"curse",   color:"#f87171" }));
  return shuffle([...bonusCards, ...powerups, ...curses]);
}

function fmt(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
  return `${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

/* ==================== TIMER HOOK ==================== */

function useTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef(null);
  const accRef   = useRef(0);
  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now();
    const id = setInterval(() => setElapsed(accRef.current + Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [running]);
  const toggle = useCallback(() => {
    if (running) { accRef.current += Math.floor((Date.now() - startRef.current) / 1000); setRunning(false); }
    else setRunning(true);
  }, [running]);
  const reset = useCallback(() => { accRef.current = 0; setElapsed(0); setRunning(false); }, []);
  return { elapsed, running, toggle, reset };
}

/* ==================== SHARED STYLES ==================== */

const APP_BG   = "#09090f";
const SURFACE  = "#12121e";
const BORDER   = "#1e1e30";
const TEXT     = "#e2e8f0";
const MUTED    = "#64748b";
const DIMMER   = "#334155";
const MONO     = "'Menlo','Monaco','Courier New',monospace";
const SANS     = "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";

const card  = { background:SURFACE, border:`1px solid ${BORDER}`, borderRadius:10, padding:"12px 14px", marginBottom:6 };
const modal = { position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"flex-end", zIndex:100 };
const panel = { width:"100%", maxWidth:480, margin:"0 auto", background:"#1a1a2e", borderRadius:"18px 18px 0 0", padding:"20px 18px 32px", maxHeight:"85vh", overflowY:"auto" };

function typeTag(type) {
  const map = { bonus:["#fbbf24","#78350f"], powerup:["#60a5fa","#1e3a5f"], curse:["#f87171","#7f1d1d"] };
  const [fg, bg] = map[type] || ["#94a3b8","#1e293b"];
  return { fontSize:10, padding:"2px 7px", borderRadius:4, background:bg+"60", color:fg };
}

/* ==================== SETUP SCREEN ==================== */

function SetupScreen({ onStart }) {
  const [size, setSize] = useState("M");
  const [area, setArea] = useState("");

  const sizes = [
    ["S","Small",  "Town or part of city · 4–8h · 30 min hide"],
    ["M","Medium", "City or metro area · ~1 day · 60 min hide"],
    ["L","Large",  "Region or country · 2–4 days · 3h hide"],
  ];

  return (
    <div style={{ minHeight:"100vh", background:APP_BG, color:TEXT, fontFamily:SANS }}>
      <div style={{ maxWidth:480, margin:"0 auto", padding:"40px 20px" }}>

        <div style={{ textAlign:"center", marginBottom:48 }}>
          <div style={{ fontFamily:MONO, fontSize:10, letterSpacing:4, color:"#f59e0b", marginBottom:10 }}>JETLAG: THE GAME</div>
          <div style={{ fontSize:32, fontWeight:700, color:"#fff", lineHeight:1.1 }}>Hide & Seek</div>
          <div style={{ fontSize:13, color:MUTED, marginTop:6 }}>Game companion app</div>
        </div>

        <label style={{ fontSize:11, letterSpacing:2, color:MUTED, textTransform:"uppercase", display:"block", marginBottom:10 }}>Game size</label>
        {sizes.map(([k, lbl, sub]) => (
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
          <label style={{ fontSize:11, letterSpacing:2, color:MUTED, textTransform:"uppercase", display:"block", marginBottom:8 }}>Play area (optional)</label>
          <input value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. Greater London"
            style={{ width:"100%", padding:"11px 14px", borderRadius:10, background:SURFACE, border:`1px solid ${BORDER}`, color:TEXT, fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:SANS }} />
        </div>

        <div style={{ marginTop:28 }}>
          <label style={{ fontSize:11, letterSpacing:2, color:MUTED, textTransform:"uppercase", display:"block", marginBottom:10 }}>I am the...</label>
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={() => onStart("seeker", size, area)} style={{ flex:1, padding:16, borderRadius:12, border:"1px solid #3b82f6", background:"#3b82f610", color:"#93c5fd", cursor:"pointer", fontWeight:700, fontSize:16, fontFamily:SANS }}>
              Seeker
            </button>
            <button onClick={() => onStart("hider", size, area)} style={{ flex:1, padding:16, borderRadius:12, border:"1px solid #f59e0b", background:"#f59e0b10", color:"#fbbf24", cursor:"pointer", fontWeight:700, fontSize:16, fontFamily:SANS }}>
              Hider
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== TIMER BAR ==================== */

function TimerBar({ timer, color }) {
  return (
    <div style={{ textAlign:"right" }}>
      <div style={{ fontFamily:MONO, fontSize:22, fontWeight:700, color: timer.running ? color : "#475569" }}>{fmt(timer.elapsed)}</div>
      <div style={{ display:"flex", gap:5, justifyContent:"flex-end", marginTop:3 }}>
        <button onClick={timer.toggle} style={{ fontSize:10, padding:"2px 7px", borderRadius:5, border:`1px solid ${timer.running ? "#ef4444" : color}`, background:"none", color: timer.running ? "#ef4444" : color, cursor:"pointer", fontFamily:SANS }}>
          {timer.running ? "Pause" : "Start"}
        </button>
        <button onClick={timer.reset} style={{ fontSize:10, padding:"2px 7px", borderRadius:5, border:`1px solid ${DIMMER}`, background:"none", color:MUTED, cursor:"pointer", fontFamily:SANS }}>Reset</button>
      </div>
    </div>
  );
}

/* ==================== MAP ANNOTATOR ==================== */

const DRAW_TOOLS = [
  { id:"pan",      label:"Pan / Zoom", color:"#60a5fa", fill:"",                     stroke:"" },
  { id:"exclude",  label:"Uitgesloten",color:"#ef4444", fill:"rgba(239,68,68,0.25)", stroke:"#ef4444" },
  { id:"possible", label:"Mogelijk",   color:"#22c55e", fill:"rgba(34,197,94,0.25)", stroke:"#22c55e" },
  { id:"pin",      label:"Pin",        color:"#f59e0b", fill:"",                     stroke:"" },
  { id:"erase",    label:"Gum",        color:"#94a3b8", fill:"",                     stroke:"" },
];
const MAP_H = 460;

function simplify(pts, step=3) {
  return pts.filter((_,i) => i % step === 0 || i === pts.length - 1);
}

function drawShapes(ctx, W, H, shapesArr, livePts, activeTool) {
  ctx.clearRect(0, 0, W, H);
  shapesArr.forEach(shape => {
    const t = DRAW_TOOLS.find(x => x.id === shape.tool);
    if (!t) return;
    if (shape.type === "path" && shape.points.length > 2) {
      const pts = shape.points;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i+1].x) / 2, my = (pts[i].y + pts[i+1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[pts.length-1].x, pts[pts.length-1].y);
      ctx.closePath();
      ctx.fillStyle = t.fill; ctx.fill();
      ctx.strokeStyle = t.stroke; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (shape.type === "pin") {
      ctx.beginPath(); ctx.arc(shape.x, shape.y, 9, 0, Math.PI*2);
      ctx.fillStyle = t.color; ctx.fill();
      ctx.strokeStyle = "#000822"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(shape.x, shape.y, 3, 0, Math.PI*2);
      ctx.fillStyle = "#000822"; ctx.fill();
    }
  });
  if (livePts.length > 1) {
    const t = DRAW_TOOLS.find(x => x.id === activeTool);
    if (t?.stroke) {
      ctx.strokeStyle = t.stroke; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.setLineDash([6,4]);
      ctx.beginPath(); ctx.moveTo(livePts[0].x, livePts[0].y);
      livePts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
}

function MapAnnotator({ areaName }) {
  const containerRef = useRef(null);
  const canvasRef    = useRef(null);
  const [tool, setTool]         = useState("pan");
  const [shapes, setShapes]     = useState([]);
  const [live, setLive]         = useState([]);
  const [isDrawing, setDrawing] = useState(false);
  const [mapUrl, setMapUrl]     = useState(null);
  const [status, setStatus]     = useState("loading"); // loading | ok | fallback

  // Geocode area name → OSM embed URL
  useEffect(() => {
    const q = areaName?.trim();
    if (!q) {
      setMapUrl("https://www.openstreetmap.org/export/embed.html?bbox=-20,35,40,65&layer=mapnik");
      setStatus("ok");
      return;
    }
    setStatus("loading");
    fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`)
      .then(r => r.json())
      .then(data => {
        if (data?.[0]) {
          const [s,n,w,e] = data[0].boundingbox.map(parseFloat);
          const pad_lat = (n-s)*0.2, pad_lon = (e-w)*0.2;
          setMapUrl(`https://www.openstreetmap.org/export/embed.html?bbox=${w-pad_lon},${s-pad_lat},${e+pad_lon},${n+pad_lat}&layer=mapnik`);
          setStatus("ok");
        } else { setStatus("fallback"); }
      })
      .catch(() => setStatus("fallback"));
  }, [areaName]);

  // Redraw annotation canvas
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    drawShapes(ctx, cv.width, cv.height, shapes, live, tool);
  }, [shapes, live, tool]);

  // Sync canvas size to container width
  useEffect(() => {
    const resize = () => {
      const cv = canvasRef.current;
      if (!cv || !containerRef.current) return;
      const w = containerRef.current.getBoundingClientRect().width;
      if (cv.width !== w) { cv.width = w; cv.height = MAP_H; }
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const getPos = (e) => {
    const cv = canvasRef.current;
    const r  = cv.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: cx - r.left, y: cy - r.top };
  };

  const onStart = (e) => {
    if (tool === "pan") return;
    e.preventDefault();
    const pos = getPos(e);
    if (tool === "pin")   { setShapes(s => [...s, { type:"pin",  tool, x:pos.x, y:pos.y }]); return; }
    if (tool === "erase") { setShapes(s => s.slice(0,-1)); return; }
    setDrawing(true); setLive([pos]);
  };
  const onMove = (e) => {
    if (!isDrawing) return; e.preventDefault();
    setLive(p => [...p, getPos(e)]);
  };
  const onEnd = () => {
    if (!isDrawing) return;
    setDrawing(false);
    if (live.length > 4) setShapes(s => [...s, { type:"path", tool, points:simplify(live) }]);
    setLive([]);
  };

  const isPan = tool === "pan";

  return (
    <div style={{ padding:"10px 18px 80px" }}>
      {/* Status / hint */}
      {status === "loading" && areaName && (
        <div style={{ fontSize:12, color:MUTED, marginBottom:8, padding:"6px 10px", background:SURFACE, borderRadius:7 }}>
          Zoeken naar "{areaName}"…
        </div>
      )}
      {status === "fallback" && (
        <div style={{ fontSize:12, color:"#f59e0b", marginBottom:8, padding:"6px 10px", background:"#f59e0b10", borderRadius:7, border:`1px solid #f59e0b30` }}>
          Locatie niet gevonden of netwerk niet beschikbaar — gebruik het tekencanvas hieronder.
        </div>
      )}

      {/* Toolbar */}
      <div style={{ display:"flex", gap:6, marginBottom:10, flexWrap:"wrap" }}>
        {DRAW_TOOLS.map(t => (
          <button key={t.id} onClick={() => setTool(t.id)} style={{
            padding:"5px 11px", borderRadius:20, border:"1px solid", cursor:"pointer", fontFamily:SANS, fontSize:12,
            borderColor: tool===t.id ? t.color : BORDER,
            background:  tool===t.id ? t.color+"25" : "transparent",
            color:       tool===t.id ? t.color : MUTED,
          }}>{t.label}</button>
        ))}
        <button onClick={() => setShapes(s => s.slice(0,-1))} style={{ padding:"5px 11px", borderRadius:20, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontFamily:SANS }}>↩ Undo</button>
        <button onClick={() => setShapes([])} style={{ padding:"5px 11px", borderRadius:20, border:`1px solid ${BORDER}`, background:"transparent", color:MUTED, cursor:"pointer", fontSize:12, fontFamily:SANS }}>Wis alles</button>
      </div>

      {/* Map container: iframe + canvas overlay */}
      <div ref={containerRef} style={{ position:"relative", width:"100%", height:MAP_H, borderRadius:10, overflow:"hidden", background:"#0b0b16" }}>

        {/* OSM embed iframe */}
        {(status === "ok" && mapUrl) && (
          <iframe
            src={mapUrl}
            style={{ position:"absolute", inset:0, width:"100%", height:"100%", border:"none" }}
            title="Speelgebied kaart"
          />
        )}

        {/* Fallback grid when no map available */}
        {status === "fallback" && (
          <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0.4 }}>
            {Array.from({length:14}, (_,i) => <line key={`v${i}`} x1={`${(i+1)*7}%`} y1="0" x2={`${(i+1)*7}%`} y2="100%" stroke="#1e2030" strokeWidth="1"/>)}
            {Array.from({length:11}, (_,i) => <line key={`h${i}`} x1="0" y1={`${(i+1)*8.3}%`} x2="100%" y2={`${(i+1)*8.3}%`} stroke="#1e2030" strokeWidth="1"/>)}
          </svg>
        )}

        {/* Annotation canvas overlay */}
        <canvas
          ref={canvasRef}
          style={{
            position:"absolute", inset:0, width:"100%", height:"100%",
            pointerEvents: isPan ? "none" : "all",
            cursor: isPan ? "default" : "crosshair",
            touchAction: isPan ? "auto" : "none",
          }}
          onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd} onMouseLeave={onEnd}
          onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
        />

        {/* Mode badge */}
        {!isPan && (
          <div style={{ position:"absolute", bottom:8, left:8, fontSize:11, padding:"3px 8px", borderRadius:5, background:"rgba(0,0,0,0.65)", color: DRAW_TOOLS.find(t=>t.id===tool)?.color || TEXT, pointerEvents:"none" }}>
            {DRAW_TOOLS.find(t=>t.id===tool)?.label} modus
          </div>
        )}
        {isPan && (
          <div style={{ position:"absolute", bottom:8, left:8, fontSize:11, padding:"3px 8px", borderRadius:5, background:"rgba(0,0,0,0.65)", color:"#60a5fa", pointerEvents:"none" }}>
            Pan / Zoom actief
          </div>
        )}
      </div>

      <div style={{ marginTop:8, fontSize:11, color:DIMMER }}>
        Selecteer Pan/Zoom om de kaart te bewegen · kies een teken-tool om zones te markeren
      </div>
    </div>
  );
}

/* ==================== SEEKER SCREEN ==================== */

function SeekerScreen({ config, onBack }) {
  const { size, area } = config;
  const timer = useTimer();
  const [view, setView]           = useState("questions"); // "questions" | "map"
  const [activeTab, setActiveTab] = useState("matching");
  const [asked, setAsked]         = useState({});
  const [lastCat, setLastCat]     = useState(null);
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

  return (
    <div style={{ minHeight:"100vh", background:APP_BG, color:TEXT, fontFamily:SANS }}>
      <div style={{ maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column", minHeight:"100vh" }}>

        {/* Header */}
        <div style={{ padding:"14px 18px", borderBottom:`1px solid ${BORDER}`, display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, background:APP_BG, zIndex:10 }}>
          <button onClick={onBack} style={{ background:"none", border:"none", color:MUTED, cursor:"pointer", fontSize:20, padding:0, lineHeight:1 }}>←</button>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11, color:MUTED }}>Seeker · {area || ({S:"Small",M:"Medium",L:"Large"}[size])}</div>
            <div style={{ fontSize:12, color:DIMMER }}>{totalAsked} vragen gesteld</div>
          </div>
          <button onClick={() => setView(v => v==="questions" ? "map" : "questions")} style={{ padding:"5px 10px", borderRadius:8, border:`1px solid ${view==="map" ? "#34d399" : BORDER}`, background: view==="map" ? "#34d39920" : "transparent", color: view==="map" ? "#34d399" : MUTED, fontSize:11, cursor:"pointer", fontFamily:SANS, marginRight:6, whiteSpace:"nowrap", flexShrink:0 }}>
            {view==="map" ? "↩ Vragen" : "Kaart"}
          </button>
          <TimerBar timer={timer} color="#34d399" />
        </div>

        {/* Map or Questions */}
        {view === "map" ? <MapAnnotator areaName={area} /> : (<>

        {lastCat && (
          <div style={{ padding:"7px 18px", background:"#f59e0b08", borderBottom:`1px solid ${BORDER}`, fontSize:11, color:"#f59e0b" }}>
            Volgende vraag mag niet uit <b>{CAT_META[lastCat]?.label}</b> zijn (back-to-back verboden)
          </div>
        )}

        {/* Category tabs */}
        <div style={{ display:"flex", overflowX:"auto", padding:"8px 18px", gap:6, borderBottom:`1px solid ${BORDER}` }}>
          {cats.map(([key, meta]) => {
            const asked_n = catAskedCount(key);
            const total_n = catTotal(key);
            const locked  = key === lastCat;
            return (
              <button key={key} onClick={() => setActiveTab(key)} style={{
                flexShrink:0, padding:"5px 11px", borderRadius:20, border:"1px solid", cursor:"pointer", fontFamily:SANS,
                borderColor: activeTab === key ? meta.color : BORDER,
                background:  activeTab === key ? meta.color + "20" : "transparent",
                color:       locked ? DIMMER : (activeTab === key ? meta.color : MUTED),
                fontSize:12,
              }}>
                {meta.label} {asked_n > 0 && <span style={{ fontSize:10, opacity:0.7 }}>{asked_n}/{total_n}</span>}
                {locked && " 🔒"}
              </button>
            );
          })}
        </div>

        {/* Format hint */}
        <div style={{ padding:"6px 18px", fontSize:11, color:DIMMER, borderBottom:`1px solid ${BORDER}` }}>
          {CAT_META[activeTab]?.fmt} &mdash; Hider trekt {CAT_META[activeTab]?.draw}, behoudt {CAT_META[activeTab]?.keep}
        </div>

        {/* Question list */}
        <div style={{ flex:1, overflowY:"auto", padding:"10px 18px 80px" }}>
          {visibleQs.map(q => {
            const a      = asked[q.id];
            const locked = q.cat === lastCat;
            const meta   = CAT_META[q.cat];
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
                    padding:"6px 11px", borderRadius:7, border:"1px solid",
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

        </>)}

        {/* Ask modal */}
        {modal && (
          <div style={modal_s} onClick={() => setModal(null)}>
            <div style={{ ...panel }} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:4 }}>{CAT_META[modal.cat]?.label.toUpperCase()}</div>
              <div style={{ fontSize:20, fontWeight:700, color:"#fff", marginBottom:4 }}>{modal.label}</div>
              <div style={{ fontSize:12, color:"#475569", fontStyle:"italic", marginBottom:16 }}>{CAT_META[modal.cat]?.fmt?.replace("___", modal.label)}</div>
              <div style={{ fontSize:12, color:MUTED, marginBottom:8 }}>Antwoord van de hider:</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                {[...CAT_META[modal.cat].ans, "Null"].map(ans => (
                  <button key={ans} onClick={() => setPending(ans)} style={{
                    padding:"8px 14px", borderRadius:8, border:"1px solid", cursor:"pointer", fontFamily:SANS, fontSize:14,
                    borderColor: pendingAns === ans ? CAT_META[modal.cat].color : BORDER,
                    background:  pendingAns === ans ? CAT_META[modal.cat].color + "20" : APP_BG,
                    color:       pendingAns === ans ? CAT_META[modal.cat].color : "#94a3b8",
                  }}>{ans}</button>
                ))}
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={() => setModal(null)} style={{ flex:1, padding:12, borderRadius:9, border:`1px solid ${BORDER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:14, fontFamily:SANS }}>Annuleer</button>
                <button onClick={confirmAsk} style={{ flex:2, padding:12, borderRadius:9, border:"none", background: CAT_META[modal.cat].color, color:"#000", cursor:"pointer", fontSize:14, fontWeight:700, fontFamily:SANS }}>
                  Registreer vraag
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const modal_s = { position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"flex-end", zIndex:100 };

/* ==================== HIDER SCREEN ==================== */

function HiderScreen({ config, onBack }) {
  const { size, area } = config;
  const timer   = useTimer();
  const [deck,         setDeck]         = useState(() => buildDeck(size));
  const [hand,         setHand]         = useState([]);
  const [discard,      setDiscard]      = useState([]);
  const [maxHand,      setMaxHand]      = useState(6);
  const [drawModal,    setDrawModal]    = useState(null);
  const [selIdx,       setSelIdx]       = useState([]);
  const [expanded,     setExpanded]     = useState(null);
  const [playedCurses, setPlayedCurses] = useState([]);

  const drawForCat = (cat) => {
    const { draw, keep } = CAT_META[cat];
    const n = Math.min(draw, deck.length);
    if (n === 0) { alert("Deck is leeg — reshuffle de discard pile."); return; }
    setDeck(d => d.slice(n));
    setDrawModal({ drawn: deck.slice(0, n), keep: Math.min(keep, n), cat });
    setSelIdx([]);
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
    if (c.action === "expand") {
      const n = Math.min(1, deck.length);
      setDeck(d => d.slice(n));
      setHand(h => [...h, ...deck.slice(0, n)]);
      setMaxHand(m => Math.min(m + 1, 8));
    }
    if (c.action === "d1d2") { const n = Math.min(2, deck.length); setDeck(d => d.slice(n)); setHand(h => [...h, ...deck.slice(0, n)]); }
    if (c.action === "d2d3") { const n = Math.min(3, deck.length); setDeck(d => d.slice(n)); setHand(h => [...h, ...deck.slice(0, n)]); }
    if (c.type === "curse") setPlayedCurses(pc => [...pc, c]);
    setHand(h => h.filter(x => x.uid !== uid));
    setDiscard(d => [...d, c]);
    setExpanded(null);
  };

  const reshuffleDeck = () => { setDeck(shuffle(discard)); setDiscard([]); };

  const bonusInHand = hand.filter(c => c.type === "bonus").reduce((s, c) => s + c.value, 0);
  const overMax     = hand.length > maxHand;

  return (
    <div style={{ minHeight:"100vh", background:APP_BG, color:TEXT, fontFamily:SANS }}>
      <div style={{ maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column", minHeight:"100vh" }}>

        {/* Header */}
        <div style={{ padding:"14px 18px", borderBottom:`1px solid ${BORDER}`, display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, background:APP_BG, zIndex:10 }}>
          <button onClick={onBack} style={{ background:"none", border:"none", color:MUTED, cursor:"pointer", fontSize:20, padding:0, lineHeight:1 }}>←</button>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11, color:MUTED }}>Hider · {area || ({S:"Small",M:"Medium",L:"Large"}[size])}</div>
            <div style={{ fontSize:11, color:DIMMER }}>{deck.length} in deck · {discard.length} discard · hand {hand.length}/{maxHand}</div>
          </div>
          <TimerBar timer={timer} color="#f59e0b" />
        </div>

        {overMax && (
          <div style={{ padding:"7px 18px", background:"#ef444408", borderBottom:`1px solid ${BORDER}`, fontSize:11, color:"#ef4444" }}>
            Hand te groot! Discard kaarten tot je op {maxHand} zit.
          </div>
        )}

        {/* Draw buttons */}
        <div style={{ padding:"12px 18px", borderBottom:`1px solid ${BORDER}` }}>
          <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:8, textTransform:"uppercase" }}>Vraag beantwoord — trek kaarten</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {Object.entries(CAT_META).filter(([k]) => !(k === "tentacle" && size === "S")).map(([key, meta]) => (
              <button key={key} onClick={() => drawForCat(key)} style={{
                padding:"5px 11px", borderRadius:20, border:`1px solid ${meta.color}`, background: meta.color + "15",
                color: meta.color, fontSize:11, cursor:"pointer", fontFamily:SANS,
              }}>
                {meta.label} ({meta.draw}→{meta.keep})
              </button>
            ))}
          </div>
          {deck.length === 0 && discard.length > 0 && (
            <button onClick={reshuffleDeck} style={{ marginTop:8, padding:"6px 14px", borderRadius:8, border:"1px solid #f59e0b", background:"transparent", color:"#f59e0b", cursor:"pointer", fontSize:12, fontFamily:SANS }}>
              Reshuffle discard ({discard.length}) →
            </button>
          )}
        </div>

        {/* Hand */}
        <div style={{ flex:1, overflowY:"auto", padding:"12px 18px 80px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <div style={{ fontSize:10, letterSpacing:2, color:MUTED, textTransform:"uppercase" }}>Hand ({hand.length}/{maxHand})</div>
            {bonusInHand > 0 && <div style={{ fontFamily:MONO, fontSize:13, color:"#f59e0b", fontWeight:700 }}>+{bonusInHand} min bonus</div>}
          </div>

          {hand.length === 0 && (
            <div style={{ textAlign:"center", padding:"36px 0", color:DIMMER, fontSize:14, lineHeight:1.8 }}>
              Geen kaarten in hand.<br />Beantwoord een vraag om te trekken.
            </div>
          )}

          {hand.map(c => {
            const isExp   = expanded === c.uid;
            const tColor  = c.type === "bonus" ? "#fbbf24" : c.type === "curse" ? "#f87171" : "#60a5fa";
            return (
              <div key={c.uid} style={{ ...card, borderColor: isExp ? tColor + "50" : BORDER, cursor:"pointer" }} onClick={() => setExpanded(isExp ? null : c.uid)}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background: c.color || tColor, flexShrink:0 }} />
                  <div style={{ flex:1, fontSize:14, color:TEXT, fontWeight:500 }}>{c.name}</div>
                  <span style={typeTag(c.type)}>{c.type}</span>
                  <span style={{ fontSize:11, color:MUTED }}>{isExp ? "▲" : "▼"}</span>
                </div>
                {isExp && (
                  <div style={{ marginTop:10 }}>
                    <div style={{ fontSize:12, color:"#94a3b8", marginBottom:4, lineHeight:1.5 }}>{c.desc}</div>
                    {c.cost && <div style={{ fontSize:11, color:"#f87171", marginBottom:8 }}>Casting cost: {c.cost}</div>}
                    <div style={{ display:"flex", gap:7, marginTop:10 }}>
                      <button onClick={e => { e.stopPropagation(); discardCard(c.uid); }} style={{ flex:1, padding:"8px", borderRadius:8, border:`1px solid ${DIMMER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:12, fontFamily:SANS }}>
                        Discard
                      </button>
                      {c.type !== "bonus" && (
                        <button onClick={e => { e.stopPropagation(); playCard(c.uid); }} style={{ flex:1, padding:"8px", borderRadius:8, border:`1px solid ${tColor}`, background: tColor + "15", color:tColor, cursor:"pointer", fontSize:12, fontFamily:SANS, fontWeight:600 }}>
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

        {/* Draw modal */}
        {drawModal && (
          <div style={modal_s} onClick={() => setDrawModal(null)}>
            <div style={{ ...panel }} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize:10, letterSpacing:2, color:MUTED, marginBottom:4 }}>
                {CAT_META[drawModal.cat]?.label.toUpperCase()} — TREK {drawModal.drawn.length}, BEWAAR {drawModal.keep}
              </div>
              <div style={{ fontSize:18, fontWeight:700, color:"#fff", marginBottom:2 }}>
                Kies {drawModal.keep} kaart{drawModal.keep > 1 ? "en" : ""} om te houden
              </div>
              <div style={{ fontSize:12, color:MUTED, marginBottom:14 }}>{selIdx.length}/{drawModal.keep} geselecteerd</div>

              {drawModal.drawn.map((c, i) => {
                const sel    = selIdx.includes(i);
                const tColor = c.type === "bonus" ? "#fbbf24" : c.type === "curse" ? "#f87171" : "#60a5fa";
                const canSel = !sel && selIdx.length >= drawModal.keep;
                return (
                  <button key={i} onClick={() => {
                    if (sel) setSelIdx(s => s.filter(x => x !== i));
                    else if (!canSel) setSelIdx(s => [...s, i]);
                  }} style={{
                    width:"100%", textAlign:"left", padding:"12px 14px", marginBottom:7, borderRadius:10, cursor: canSel ? "not-allowed" : "pointer", fontFamily:SANS,
                    border: `2px solid ${sel ? tColor : BORDER}`, background: sel ? tColor + "15" : APP_BG, opacity: canSel ? 0.4 : 1,
                  }}>
                    <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                      <div style={{ width:8, height:8, borderRadius:"50%", background: c.color || tColor, flexShrink:0, marginTop:4 }} />
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:14, color:TEXT, fontWeight:600, display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                          {c.name} <span style={typeTag(c.type)}>{c.type}</span>
                        </div>
                        <div style={{ fontSize:11, color:MUTED, marginTop:2, lineHeight:1.5 }}>
                          {c.desc?.length > 90 ? c.desc.slice(0, 90) + "…" : c.desc}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}

              <div style={{ display:"flex", gap:8, marginTop:16 }}>
                <button onClick={() => setDrawModal(null)} style={{ flex:1, padding:12, borderRadius:9, border:`1px solid ${BORDER}`, background:"none", color:MUTED, cursor:"pointer", fontSize:14, fontFamily:SANS }}>
                  Annuleer
                </button>
                <button onClick={confirmDraw} disabled={selIdx.length === 0} style={{
                  flex:2, padding:12, borderRadius:9, border:"none",
                  background: selIdx.length > 0 ? "#f59e0b" : BORDER,
                  color: selIdx.length > 0 ? "#000" : DIMMER,
                  cursor: selIdx.length > 0 ? "pointer" : "default", fontSize:14, fontWeight:700, fontFamily:SANS,
                }}>
                  {selIdx.length > 0 ? `Bewaar ${selIdx.length} kaart${selIdx.length > 1 ? "en" : ""}` : "Selecteer kaarten"}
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
  const [screen, setScreen] = useState("setup");
  const [config, setConfig] = useState({ size:"M", area:"" });
  const start = (mode, size, area) => { setConfig({ size, area }); setScreen(mode); };
  if (screen === "seeker") return <SeekerScreen config={config} onBack={() => setScreen("setup")} />;
  if (screen === "hider")  return <HiderScreen  config={config} onBack={() => setScreen("setup")} />;
  return <SetupScreen onStart={start} />;
}
