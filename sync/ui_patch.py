"""Opmaak: tabbalk onderin, logboek, startkeuze. Draait na patch.py.

Gebruik: python3 sync/ui_patch.py index.html
"""
import re
import sys

path = sys.argv[1]
s = open(path, encoding="utf-8").read()


def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, f"verwacht 1x, gevonden {n}x:\n{old[:200]}"
    s = s.replace(old, new)


def rep_re(pattern, new, what):
    global s
    s, k = re.subn(pattern, new, s, count=1, flags=re.S)
    assert k == 1, what + " niet gevonden"


# ---------- Seeker ----------
rep_re(r'React\.createElement\("button", \{\n    onClick: \(\) => setView\(isMap \? "questions" : "map"\),.*?\}, isMap \? "↩ Vragen" : "Kaart"\), ', "", "kaartknop")
rep('display: isMap ? "none" : "block"', 'display: view === "questions" ? "block" : "none"')
rep("  const [mapOffer, setMapOffer] = useState(null);",
    '  const [mapOffer, setMapOffer] = useState(null);\n  const [seekerLog, setSeekerLog] = usePersisted("seeker:log", []);')
rep("    setLastCat(last.cat);",
    "    setLastCat(last.cat);\n    setSeekerLog(l => [...l, ...fresh.map(q => ({ t: q.answeredAt || Date.now(), cat: q.cat, label: q.label, mi: q.mi || null, answer: q.answer }))]);")
rep("    setLastCat(modal.cat);",
    '    setLastCat(modal.cat);\n    setSeekerLog(l => [...l, { t: Date.now(), cat: modal.cat, label: modal.label, mi: modal.mi || null, answer: pendingAns || "(geen antwoord ingevuld)" }]);')
rep('sub: `${totalAsked} ${totalAsked === 1 ? "vraag" : "vragen"} gesteld${code ? " · " + (LOC_LABEL[locStatus] || "") : ""}`',
    'sub: `${totalAsked} gesteld${code ? " · " + (LOC_LABEL[locStatus] || "") : ""}`')
rep(''', modal && React.createElement("div", {
    style: modal_s,
    onClick: () => setModal(null)''', ''', view === "log" && React.createElement("div", {
    style: { flex: 1 }
  }, React.createElement(LogView, {
    entries: [...seekerLog, ...remoteQs.filter(q => !q.answer).map(q => ({ t: q.askedAt, cat: q.cat, label: q.label, mi: q.mi, answer: null }))]
  })), React.createElement(TabBar, {
    active: view,
    onChange: setView,
    tabs: [{ id: "questions", label: "Vragen", icon: "\\u2753", color: "#60a5fa", badge: remoteQs.filter(q => !q.answer).length }, { id: "map", label: "Kaart", icon: "\\ud83d\\uddfa\\ufe0f", color: "#34d399" }, { id: "log", label: "Logboek", icon: "\\ud83d\\udcdc", color: "#a78bfa" }]
  }), modal && React.createElement("div", {
    style: modal_s,
    onClick: () => setModal(null)''')

# ---------- Hider ----------
rep("  const [tracker, setTracker] = useState(false);",
    '  const [hTabRaw, setHTab] = usePersisted("hider:tab", "hand");\n  const hTab = code ? hTabRaw : "hand";')
rep("    if (n > prevOpen.current) { try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) {} }",
    '    if (n > prevOpen.current) { try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) {} setHTab("questions"); }')
rep_re(r', code && React\.createElement\("button", \{\n    onClick: \(\) => setTracker\(true\),.*?\}, "Seeker"\)', "", "seeker-knop")
rep('''  })), tracker && React.createElement(SeekerTracker, {
    code: code,
    onClose: () => setTracker(false)
  }), React.createElement(HiderInbox, {
    questions: remoteQs,
    onAnswer: answerRemote
  }), overMax && React.createElement("div", {''', '''  })), code && React.createElement("div", {
    style: { display: hTab === "questions" ? "block" : "none", flex: 1 }
  }, React.createElement(HiderInbox, {
    questions: remoteQs,
    onAnswer: answerRemote
  }), React.createElement(LogView, {
    entries: remoteQs.filter(q => q.answer).map(q => ({ t: q.answeredAt || q.askedAt, cat: q.cat, label: q.label, mi: q.mi, answer: q.answer })),
    empty: "Nog geen vragen ontvangen."
  })), code && hTab === "seeker" && React.createElement(SeekerTracker, {
    code: code,
    embedded: true
  }), React.createElement("div", {
    style: { display: hTab === "hand" ? "block" : "none", flex: 1 }
  }, overMax && React.createElement("div", {''')
rep(''', drawModal && React.createElement("div", {
    style: modal_s,
    onClick: cancelDraw''', '''), code && React.createElement(TabBar, {
    active: hTab,
    onChange: setHTab,
    tabs: [{ id: "hand", label: "Hand", icon: "\\ud83c\\udccf", color: "#f59e0b", badge: 0 }, { id: "questions", label: "Vragen", icon: "\\u2753", color: "#60a5fa", badge: remoteQs.filter(q => !q.answer).length }, { id: "seeker", label: "Seeker", icon: "\\ud83d\\udccd", color: "#93c5fd", badge: 0 }]
  }), drawModal && React.createElement("div", {
    style: modal_s,
    onClick: cancelDraw''')
# Hider-scherm: bij de Seeker-tab moet de kolom het hele scherm vullen
rep('''  return React.createElement("div", {
    style: {
      minHeight: "100dvh",
      background: APP_BG,
      color: TEXT,
      fontFamily: SANS
    }
  }, React.createElement("div", {
    style: {
      maxWidth: 480,
      margin: "0 auto",
      display: "flex",
      flexDirection: "column",
      minHeight: "100dvh"
    }
  }, React.createElement(Header, {
    onBack: onBack,
    title: `Hider''', '''  return React.createElement("div", {
    style: {
      minHeight: "100dvh",
      height: hTab === "seeker" ? "100dvh" : "auto",
      overflow: hTab === "seeker" ? "hidden" : "visible",
      background: APP_BG,
      color: TEXT,
      fontFamily: SANS
    }
  }, React.createElement("div", {
    style: {
      maxWidth: hTab === "seeker" ? 1000 : 480,
      margin: "0 auto",
      display: "flex",
      flexDirection: "column",
      minHeight: "100dvh",
      height: hTab === "seeker" ? "100%" : "auto"
    }
  }, React.createElement(Header, {
    onBack: onBack,
    title: `Hider''')

# ---------- Startscherm ----------
rep('  const [multi, setMulti] = usePersisted("setup:multi", true);', '''  const [multi, setMulti] = usePersisted("setup:multi", true);
  const [step, setStep] = useState(() => {
    try { return new URLSearchParams(location.search).get("join") ? "join" : null; } catch (e) { return null; }
  });''')
rep('''game && React.createElement("div", {
    style: {
      ...label,
      marginBottom: 14,
      color: DIMMER
    }
  }, "Of begin een nieuw spel"), React.createElement("label", {
    style: label
  }, "Spelgrootte"),''', '''React.createElement(StartChooser, {
    step: step,
    setStep: setStep,
    hasGame: !!game
  }), step === "new" && React.createElement(React.Fragment, null, React.createElement("label", {
    style: label
  }, "Spelgrootte"),''')
rep('''    on: multi,
    setOn: setMulti
  })), React.createElement(JoinBox, {
    onJoin: onJoin
  })));''', '''    on: multi,
    setOn: setMulti
  }))), step === "join" && React.createElement(JoinBox, {
    onJoin: onJoin
  })));''')

open(path, "w", encoding="utf-8").write(s)
print("ui ok")

# ---------- iPhone: ruimte voor de notch / camera-uitsparing ----------
s = open(path, encoding="utf-8").read()
rep('      padding: "36px 20px 40px"', '      padding: "calc(28px + env(safe-area-inset-top)) calc(20px + env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) calc(20px + env(safe-area-inset-left))"')
rep('''function Header({
  onBack,
  title,
  sub,
  children
}) {
  return React.createElement("div", {
    style: {
      padding: "12px 16px",''', '''function Header({
  onBack,
  title,
  sub,
  children
}) {
  return React.createElement("div", {
    style: {
      padding: "calc(10px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) 10px calc(16px + env(safe-area-inset-left))",''')
open(path, "w", encoding="utf-8").write(s)
print("notch ok")
