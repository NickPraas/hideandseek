"""Bouwt 'samen spelen' in index.html.

Gebruik (vanuit de repo-root):
  python3 sync/patch.py <basis-index.html> <sync.min.js> <multi.js> <uitvoer-index.html>

basis-index.html = de app zonder samenspel-koppeling
sync.min.js      = gebundelde sync/sync.js (esbuild --format=iife --global-name=HSSync)
multi.js         = sync/multi.jsx omgezet met esbuild --jsx-factory=React.createElement
"""
import sys

base, sync_js, multi_js, out = sys.argv[1:5]
s = open(base, encoding="utf-8").read()
SYNC = open(sync_js, encoding="utf-8").read()
MULTI = open(multi_js, encoding="utf-8").read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, f"verwacht {count}x, gevonden {n}x:\n{old[:200]}"
    s = s.replace(old, new)


# 1. Firebase-koppeling als los script vóór de app, en een pulserende stip
rep('<div id="root"></div>', '<div id="root"></div>\n<script>' + SYNC + '</script>\n<style>@keyframes hsPulse{0%,100%{opacity:1}50%{opacity:.3}}.hs-pulse{animation:hsPulse 1.4s infinite}</style>')

# 2. Nieuwe componenten vóór App
rep("function App() {", MULTI + "\nfunction App() {")

# 3. App: spel starten met code, meedoen met code
rep('''  const start = (mode, size, area) => {
    if (game && !confirm(''', '''  const start = (mode, size, area, code) => {
    if (game && !confirm(''')
rep('''    setGame({
      mode,
      size,
      area,
      started: Date.now()
    });
    setScreen(mode);
  };''', '''    if (mode === "seeker" && store.get("setup:multi", true) && !code) {
      code = SYNC.newCode();
      SYNC.createGame(code, { size, area: area || "" }).catch(() => alert("Spel online zetten lukt nu niet. Je kunt gewoon verder; probeer het later opnieuw via een nieuw spel."));
    }
    setGame({
      mode,
      size,
      area,
      code: code || null,
      started: Date.now()
    });
    setScreen(mode);
  };
  const join = async code => {
    let meta = null;
    try {
      meta = await SYNC.getMeta(code);
    } catch (e) {
      alert("Verbinden lukt niet. Heb je internet?");
      return;
    }
    if (!meta) {
      alert("Geen spel gevonden met deze code. Controleer de code bij de seeker.");
      return;
    }
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    start("hider", meta.size || "M", meta.area || "", code);
  };''')
rep('''    onResume: () => setScreen(game.mode),
    onEnd: endGame
  });''', '''    onResume: () => setScreen(game.mode),
    onEnd: endGame,
    onJoin: join
  });''')

# 4. Startscherm: schakelaar 'samen spelen' en 'meedoen met code'
rep('''function SetupScreen({
  game,
  onStart,
  onResume,
  onEnd
}) {
  const [size, setSize] = usePersisted("setup:size", "M");''', '''function SetupScreen({
  game,
  onStart,
  onResume,
  onEnd,
  onJoin
}) {
  const [multi, setMulti] = usePersisted("setup:multi", true);
  const [size, setSize] = usePersisted("setup:size", "M");''')
rep('''  }, "Hider")))));
}
function TimerBar({''', '''  }, "Hider")), React.createElement(MultiToggle, {
    on: multi,
    setOn: setMulti
  })), React.createElement(JoinBox, {
    onJoin: onJoin
  })));
}
function TimerBar({''')
# code tonen bij lopend spel
rep('''  }, game.mode === "seeker" ? "Seeker" : "Hider", " · ", SIZE_NL[game.size], game.area ? ` · ${game.area}` : ""),''',
    '''  }, game.mode === "seeker" ? "Seeker" : "Hider", " · ", SIZE_NL[game.size], game.area ? ` · ${game.area}` : "", game.code ? ` · code ${SYNC.prettyCode(game.code)}` : ""),''')

# 5. Seeker: positie delen, vragen versturen, antwoorden verwerken
rep('''  const [intent, setIntent] = useState(null);
  const cats = Object.entries(CAT_META).filter(([k]) => !(k === "tentacle" && size === "S"));
  const visibleQs = QUESTIONS.filter(q => q.cat === activeTab && q.sizes.includes(size));''', '''  const [intent, setIntent] = useState(null);
  const code = config.code;
  const connected = useConnected(code);
  const locStatus = useShareLocation(code);
  const remoteQs = useQuestions(code);
  const [handled, setHandled] = usePersisted("seeker:handled", {});
  const [mapOffer, setMapOffer] = useState(null);
  useEffect(() => {
    const fresh = remoteQs.filter(q => q.answer && !handled[q.key]);
    if (!fresh.length) return;
    setHandled(h => {
      const n = { ...h };
      fresh.forEach(q => { n[q.key] = true; });
      return n;
    });
    setAsked(p => {
      const n = { ...p };
      fresh.forEach(q => { n[q.qid] = { answer: q.answer, count: (p[q.qid]?.count || 0) + 1 }; });
      return n;
    });
    const last = fresh[fresh.length - 1];
    setLastCat(last.cat);
    if ((last.cat === "radar" || last.cat === "thermometer") && CAT_META[last.cat].ans.includes(last.answer)) setMapOffer(last);
    else setMapOffer({ ...last, info: true });
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
  }, [remoteQs]);
  const sendToHider = () => {
    if (!modal || !code) return;
    SYNC.askQuestion(code, { qid: modal.id, cat: modal.cat, label: modal.label, mi: modal.mi || null }).catch(() => alert("Versturen lukt niet. Probeer het opnieuw."));
    setModal(null);
  };
  const cats = Object.entries(CAT_META).filter(([k]) => !(k === "tentacle" && size === "S"));
  const visibleQs = QUESTIONS.filter(q => q.cat === activeTab && q.sizes.includes(size));''')
rep('''    title: `Seeker · ${area || SIZE_NL[size]}`,
    sub: `${totalAsked} ${totalAsked === 1 ? "vraag" : "vragen"} gesteld`
  }, React.createElement("button", {''', '''    title: `Seeker · ${area || SIZE_NL[size]}`,
    sub: `${totalAsked} ${totalAsked === 1 ? "vraag" : "vragen"} gesteld${code ? " · " + (LOC_LABEL[locStatus] || "") : ""}`
  }, React.createElement(CodeBadge, {
    code: code,
    connected: connected
  }), React.createElement("button", {''')
rep('''      display: isMap ? "none" : "block"
    }
  }, lastCat && React.createElement("div", {''', '''      display: isMap ? "none" : "block"
    }
  }, React.createElement(SeekerPending, {
    questions: remoteQs
  }), mapOffer && React.createElement("div", {
    style: {
      padding: "10px 16px",
      borderBottom: `1px solid ${BORDER}`,
      background: (CAT_META[mapOffer.cat]?.color || "#94a3b8") + "14",
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, React.createElement("div", {
    style: { flex: 1, fontSize: 14, color: TEXT }
  }, "Antwoord: ", React.createElement("b", { style: { color: CAT_META[mapOffer.cat]?.color } }, mapOffer.answer), React.createElement("span", { style: { color: MUTED } }, " · ", CAT_META[mapOffer.cat]?.label, " ", mapOffer.label)), !mapOffer.info && React.createElement("button", {
    onClick: () => {
      setIntent({ nonce: Date.now(), tool: mapOffer.cat === "radar" ? "radar" : "thermo", mi: mapOffer.mi, answer: mapOffer.answer });
      setView("map");
      setMapOffer(null);
    },
    style: { ...chip(true, CAT_META[mapOffer.cat].color) }
  }, "Op de kaart →"), React.createElement("button", {
    onClick: () => setMapOffer(null),
    style: { background: "none", border: "none", color: MUTED, fontSize: 18, cursor: "pointer" }
  }, "×")), lastCat && React.createElement("div", {''')
rep('''  }, "Al eerder gesteld: een tweede keer kost dubbel."), React.createElement("div", {''', '''  }, "Al eerder gesteld: een tweede keer kost dubbel."), code && React.createElement("button", {
    onClick: sendToHider,
    style: {
      width: "100%",
      padding: 13,
      marginBottom: 12,
      borderRadius: 9,
      border: "none",
      background: CAT_META[modal.cat].color,
      color: "#000",
      cursor: "pointer",
      fontSize: 15,
      fontWeight: 700,
      fontFamily: SANS
    }
  }, "Stuur naar hider →"), code && React.createElement("div", {
    style: { fontSize: 11, color: "#475569", marginBottom: 12, textAlign: "center" }
  }, "Of vul hieronder zelf het antwoord in als jullie het anders afspreken."), React.createElement("div", {''')

# 6. Hider: vragen beantwoorden, seeker volgen
rep('''  const [selIdx, setSelIdx] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const drawForCat = cat => {''', '''  const [selIdx, setSelIdx] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const code = config.code;
  const connected = useConnected(code);
  const remoteQs = useQuestions(code);
  const [tracker, setTracker] = useState(false);
  const prevOpen = useRef(0);
  useEffect(() => {
    const n = remoteQs.filter(q => !q.answer).length;
    if (n > prevOpen.current) { try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) {} }
    prevOpen.current = n;
  }, [remoteQs]);
  const answerRemote = (q, a) => {
    SYNC.answerQuestion(code, q.key, a).catch(() => alert("Antwoord versturen lukt niet. Probeer het opnieuw."));
    if (a !== VETO_ANS && !drawModal) drawForCat(q.cat);
  };
  const drawForCat = cat => {''')
rep('''    title: `Hider · ${area || SIZE_NL[size]}`,
    sub: `${deck.length} in stapel · ${discard.length} afgelegd · hand ${hand.length}/${maxHand}`
  }, React.createElement(TimerBar, {
    timer: timer,
    color: "#f59e0b"
  })), overMax && React.createElement("div", {''', '''    title: `Hider · ${area || SIZE_NL[size]}`,
    sub: `${deck.length} in stapel · ${discard.length} afgelegd · hand ${hand.length}/${maxHand}`
  }, React.createElement(CodeBadge, {
    code: code,
    connected: connected
  }), code && React.createElement("button", {
    onClick: () => setTracker(true),
    style: {
      padding: "7px 10px",
      borderRadius: 8,
      border: `1px solid ${BORDER}`,
      background: "transparent",
      color: "#93c5fd",
      fontSize: 13,
      cursor: "pointer",
      fontFamily: SANS,
      flexShrink: 0
    }
  }, "Seeker"), React.createElement(TimerBar, {
    timer: timer,
    color: "#f59e0b"
  })), tracker && React.createElement(SeekerTracker, {
    code: code,
    onClose: () => setTracker(false)
  }), React.createElement(HiderInbox, {
    questions: remoteQs,
    onAnswer: answerRemote
  }), overMax && React.createElement("div", {''')

open(out, "w", encoding="utf-8").write(s)
print("ok", len(s))
