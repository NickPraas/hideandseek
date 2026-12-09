# Hide & Seek · Spelhulp

Live: https://nickpraas.github.io/hideandseek/

## Op je telefoon installeren
- **iPhone (Safari):** open de link → deelknop → *Zet op beginscherm*.
- **Android (Chrome):** open de link → menu ⋮ → *App installeren* (of *Toevoegen aan startscherm*).

De app opent dan schermvullend met eigen icoon en start ook zonder bereik. Kaartstukken die je al bekeken hebt blijven bewaard.

## Nieuwe versie uitbrengen
Vervang `index.html` en verhoog `VERSION` bovenin `sw.js` (bv. `v1` → `v2`), anders blijven geïnstalleerde telefoons de oude versie tonen.

## Samen spelen (Firebase)
Seeker en hider zijn gekoppeld via Firebase Realtime Database (project `hideandseek-dfb7b`).
- `sync/sync.js` – Firebase-koppeling, gebundeld met esbuild tot een los script (`window.HSSync`)
- `sync/multi.jsx` – schermonderdelen (spelcode, vragen-inbox, seeker-tracker)
- `sync/patch.py` – bouwt `index.html` uit `sync/index.base.html` + de twee bovenstaande
- `sync/ui_patch.py` – daarna: tabbalk, logboek, startkeuze (`python3 sync/ui_patch.py index.html`)
- `sync/clock_patch.py` – daarna: gedeelde spelklok met fases (`python3 sync/clock_patch.py index.html`)
- `sync/cards_patch.py` – daarna: gespeelde curses/powerups live naar de seeker, fotobewijs bij curses, foto's bij Photo-vragen
- `sync/theme_patch.py` – als laatste: licht/donker thema (volgt systeem, of eigen keuze op het startscherm) (`python3 sync/theme_patch.py index.html`)
- Databaseregels: alleen wie een spelcode (10 tekens) kent, kan bij dat spel.
