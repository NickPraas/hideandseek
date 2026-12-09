"""Gedeelde spelklok met fases (verstoppen, zoeken, eindspel, gevonden).

Draait na ui_patch.py en vóór theme_patch.py:
  python3 sync/clock_patch.py index.html
Vervangt de losse Start/Reset-timer in de kop door een klokbalk (ClockStrip uit multi.jsx).
"""
import sys

path = sys.argv[1]
s = open(path, encoding="utf-8").read()


def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, f"verwacht 1x, gevonden {n}x:\n{old[:200]}"
    s = s.replace(old, new)


rep('''  const connected = useConnected(code);
  const locStatus = useShareLocation(code);''', '''  const connected = useConnected(code);
  const gclock = useGameClock(code, size);
  const locStatus = useShareLocation(code);''')
rep('''  const connected = useConnected(code);
  const remoteQs = useQuestions(code);''', '''  const connected = useConnected(code);
  const gclock = useGameClock(code, size);
  const remoteQs = useQuestions(code);''')
rep('''React.createElement(TimerBar, {
    timer: timer,
    color: "#34d399"
  }))''', '''null), React.createElement(ClockStrip, {
    clock: gclock,
    role: "seeker"
  })''')
rep('''React.createElement(TimerBar, {
    timer: timer,
    color: "#f59e0b"
  }))''', '''null), React.createElement(ClockStrip, {
    clock: gclock,
    role: "hider"
  })''')
open(path, "w", encoding="utf-8").write(s)
print("clock ok")
