"""Gespeelde curses/powerups van de hider live naar de seeker.

Draait na clock_patch.py en vóór theme_patch.py:
  python3 sync/cards_patch.py index.html
"""
import sys

path = sys.argv[1]
s = open(path, encoding="utf-8").read()


def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, f"verwacht 1x, gevonden {n}x:\n{old[:200]}"
    s = s.replace(old, new)


# Hider: kaart spelen stuurt hem naar de seeker; Move pauzeert de gedeelde klok.
rep('''    if (c.type === "curse") setPlayedCurses(pc => [...pc, c]);
    setHand(h => h.filter(x => x.uid !== uid));''', '''    if (c.type === "curse") setPlayedCurses(pc => [...pc, c]);
    if (code && SYNC && SYNC.playCard) SYNC.playCard(code, { id: c.id || "", name: c.name, type: c.type, desc: c.desc || "" }).catch(() => alert("Kaart doorsturen naar de seeker lukt niet. Vertel het even zelf."));
    if (c.action === "move" && gclock.view.phase === "seeking" && !gclock.view.paused) gclock.actions.togglePause();
    setHand(h => h.filter(x => x.uid !== uid));''')

# Seeker: meldingen boven de openstaande vragen.
rep('''React.createElement(SeekerPending, {
    questions: remoteQs
  })''', '''React.createElement(SeekerPlays, {
    code: code
  }), React.createElement(SeekerPhotoInbox, {
    code: code,
    questions: remoteQs
  }), React.createElement(SeekerPending, {
    questions: remoteQs
  })''')

# Hider: status van de laatst gespeelde kaart onder de klok.
rep('''null), React.createElement(ClockStrip, {
    clock: gclock,
    role: "hider"
  })''', '''null), React.createElement(ClockStrip, {
    clock: gclock,
    role: "hider"
  }), React.createElement(HiderPlayStatus, {
    code: code
  })''')
# Hider-inbox krijgt de spelcode (voor foto's bij Photo-vragen)
rep('''React.createElement(HiderInbox, {
    questions: remoteQs,''', '''React.createElement(HiderInbox, {
    code: code,
    questions: remoteQs,''')

# Foto's in het logboek (seeker en hider)
rep("answer: q.answer }))]);", "answer: q.answer, photoId: q.photoId || null, photoCode: code }))]);")
rep("entries: remoteQs.filter(q => q.answer).map(q => ({ t: q.answeredAt || q.askedAt, cat: q.cat, label: q.label, mi: q.mi, answer: q.answer })),",
    "entries: remoteQs.filter(q => q.answer).map(q => ({ t: q.answeredAt || q.askedAt, cat: q.cat, label: q.label, mi: q.mi, answer: q.answer, photoId: q.photoId || null, photoCode: code })),")
open(path, "w", encoding="utf-8").write(s)
print("cards ok")
