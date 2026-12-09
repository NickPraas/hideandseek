"""Licht/donker thema via CSS-variabelen. Draait als laatste.

Gebruik: python3 sync/theme_patch.py index.html
"""
import re
import sys

path = sys.argv[1]
s = open(path, encoding="utf-8").read()


def rep(old, new, src=None):
    global s
    n = s.count(old)
    assert n == 1, f"verwacht 1x, gevonden {n}x:\n{old[:200]}"
    s = s.replace(old, new)


DARK = {
    "--bg": "#09090f", "--surface": "#12121e", "--surface-glass": "#12121ee6", "--border": "#1e1e30",
    "--text": "#e2e8f0", "--muted": "#64748b", "--dimmer": "#334155", "--strong": "#ffffff",
    "--faint": "#475569", "--soft": "#94a3b8", "--softer": "#cbd5e1", "--panel": "#1a1a2e",
    "--glass": "rgba(10,10,20,0.9)", "--scrim": "rgba(0,0,0,0.8)", "--amber-t": "#fbbf24",
    "--blue-t": "#93c5fd", "--green-t": "#34d399", "--accent-soft": "#f59e0b22", "--chip-off": "#1e1e30",
}
LIGHT = {
    "--bg": "#f4f5f9", "--surface": "#ffffff", "--surface-glass": "#ffffffeb", "--border": "#dfe3ec",
    "--text": "#1e293b", "--muted": "#64748b", "--dimmer": "#a3adbf", "--strong": "#0f172a",
    "--faint": "#64748b", "--soft": "#475569", "--softer": "#334155", "--panel": "#ffffff",
    "--glass": "rgba(255,255,255,0.94)", "--scrim": "rgba(15,23,42,0.45)", "--amber-t": "#b45309",
    "--blue-t": "#1d4ed8", "--green-t": "#047857", "--accent-soft": "#f59e0b26", "--chip-off": "#eef0f5",
}
vars_css = lambda d: ";".join(f"{k}:{v}" for k, v in d.items())
css = (
    f":root{{{vars_css(DARK)};color-scheme:dark}}"
    f"@media (prefers-color-scheme: light){{:root:not([data-theme=dark]){{{vars_css(LIGHT)};color-scheme:light}}}}"
    f":root[data-theme=light]{{{vars_css(LIGHT)};color-scheme:light}}"
    f":root[data-theme=dark]{{{vars_css(DARK)};color-scheme:dark}}"
)
rep("html,body{margin:0;padding:0;background:#09090f;color:#e2e8f0;", css + "html,body{margin:0;padding:0;background:var(--bg);color:var(--text);")

# Thema zo vroeg mogelijk zetten (geen flits), en de statusbalkkleur meenemen
rep('<meta name="theme-color" content="#09090f">', '''<meta name="theme-color" content="#09090f">
<script>
window.hsApplyTheme = function (m) {
  var r = document.documentElement;
  if (m === "light" || m === "dark") r.setAttribute("data-theme", m); else r.removeAttribute("data-theme");
  var light = m === "light" || (m !== "dark" && window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", light ? "#f4f5f9" : "#09090f");
};
try { hsApplyTheme(localStorage.getItem("jlhs-theme") || "system"); } catch (e) {}
try { matchMedia("(prefers-color-scheme: light)").addEventListener("change", function () { hsApplyTheme(localStorage.getItem("jlhs-theme") || "system"); }); } catch (e) {}
</script>''')

# Alleen in de app-code kleuren vervangen (niet in React/Leaflet zelf)
start = s.index("const APP_BG")
end = s.index("ReactDOM.createRoot")
app = s[start:end]

app = app.replace('const APP_BG = "#09090f";', 'const APP_BG = "var(--bg)";')
app = app.replace('const SURFACE = "#12121e";', 'const SURFACE = "var(--surface)";')
app = app.replace('const BORDER = "#1e1e30";', 'const BORDER = "var(--border)";')
app = app.replace('const TEXT = "#e2e8f0";', 'const TEXT = "var(--text)";')
app = app.replace('const MUTED = "#64748b";', 'const MUTED = "var(--muted)";')
app = app.replace('const DIMMER = "#334155";', 'const DIMMER = "var(--dimmer)";')

lines = app.split("\n")
leaflet = re.compile(r"\bL\.|weight\s*:|fillColor|fillOpacity|setStyle|bindTooltip")
simple = {
    '"#12121ee6"': '"var(--surface-glass)"', '"#12121e"': '"var(--surface)"', '"#09090f"': '"var(--bg)"',
    '"#1a1a2e"': '"var(--panel)"', '"#1e1e30"': '"var(--chip-off)"', '"rgba(10,10,20,0.9)"': '"var(--glass)"',
    '"#0d0d17f2"': '"var(--glass)"', '"rgba(0,0,0,0.8)"': '"var(--scrim)"', '"#e2e8f0"': '"var(--text)"',
    '"#475569"': '"var(--faint)"', '"#94a3b8"': '"var(--soft)"', '"#cbd5e1"': '"var(--softer)"', '"#64748b"': '"var(--muted)"',
    '"#fff"': '"var(--strong)"',
}
accent_text = {'"#fbbf24"': '"var(--amber-t)"', '"#93c5fd"': '"var(--blue-t)"'}
for i, ln in enumerate(lines):
    if leaflet.search(ln):
        continue
    for a, b in simple.items():
        ln = ln.replace(a, b)
    # lichte accentkleuren alleen als tekstkleur aanpassen
    for a, b in accent_text.items():
        ln = re.sub(r'(\bcolor:\s*[^,;{}]*?)' + re.escape(a), lambda m: m.group(1) + b, ln)
    lines[i] = ln
app = "\n".join(lines)
s = s[:start] + app + s[end:]

# Kaartachtergrond (zichtbaar zolang tegels laden)
rep(".leaflet-container{background:#0b1018;", ".leaflet-container{background:var(--bg);")

# Themakeuze op het startscherm
rep('''  }))), step === "join" && React.createElement(JoinBox, {
    onJoin: onJoin
  })));''', '''  }))), step === "join" && React.createElement(JoinBox, {
    onJoin: onJoin
  }), React.createElement(ThemePicker, null)));''')

open(path, "w", encoding="utf-8").write(s)
print("theme ok")
