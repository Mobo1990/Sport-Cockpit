# Sport Cockpit – Projektwissen für Claude Code

Persönliche PWA „Duo“ (früher „Sport Cockpit“): Push/Pull/Legs-Training, Cardio, Ernährung, Gamification für Michell und Pauline. Icon: Schriftzug „duo“ (Fraunces 900, o mit Herz-Loch) auf Creme.
Live: https://mobo1990.github.io/Sport-Cockpit/ (GitHub Pages, Branch `main`, Ordner `/`; Groß-/Kleinschreibung zählt, `/sport-cockpit/` ergibt 404).

## Sprache & Stil
- UI-Texte und Kommunikation auf **Deutsch**, kurz und direkt.
- Design: hell (warmes Weiß `#f3f2ee`), weiße Karten mit weichem Schatten, Tinte `#111214`, ein Akzent Zinnober `#ff4b26`. Schrift Barlow Condensed (Zahlen/Überschriften) + Barlow. Keine Emoji-Icons in der UI.

## Aufbau
- Kein Build-Schritt: reines HTML/CSS/JS. `index.html` lädt klassische Skripte aus `js/` in fester Reihenfolge
  (data → training → cheer → nutrition → smart → sync → game → workout → moves → guide → share → weekly → board → rewards → home → onboarding → gym → coach → review → photo → voice → advent → main).
  Sie teilen sich den globalen Gültigkeitsbereich (top-level `const`/`let`/`function`).
- `js/training.js` enthält Zustand `S`, Speicher (`persist`, `lsSave`) und `render()`; `js/gym.js` überschreibt `render` als Wrapper.
- Daten: zuerst `localStorage`, dann Sync mit **Home Assistant** per WebSocket (`frontend/get_user_data` / `set_user_data`,
  Schlüssel `sc_meta`, `sc_sessions`, `sc_nut`). Zusammenführen in `merge()` (`js/sync.js`).
- HA-Seite (nicht im Repo, in Michells HA angelegt): `input_text.sport_cockpit_<name>` (Tageswerte-JSON),
  `input_number.sport_cockpit_<name>_{schritte,aktiv_kcal,gewicht,trainingsminuten}` (Apple Health per Kurzbefehl),
  Skript `script.sport_cockpit_meldung` (Push an Partner), Liste `todo.sport_cockpit_geteiltes_essen` (geteiltes Essen, Beschreibung = JSON),
  `rest_command.sport_cockpit_food_search` (Lebensmittelsuche), `rest_command.sport_cockpit_rezepte` / `sport_cockpit_rezept` (Chefkoch-Suche/-Rezept, `js/recipes.js`), `input_text.sport_cockpit_<name>_tage` (Trainingstage für den Partner-Kalender), Kalender `calendar.unterwegs` (Unterwegs-Einträge), `script.sport_cockpit_health` (Apple-Health-Werte),
  `script.sport_cockpit_sprache` (Siri-Diktat -> To-do-Liste, {kind:"say"}), Automation „Sport Cockpit – Tagesauswertung 22 Uhr“.
- **Sopotnia-Modus** (`js/sopot.js`, nach `away.js` geladen): Urlaubs-Modus 22.12.2026–03.01.2027, schaltet sich nach Datum selbst ein und aus (`sopOn()`), abschaltbar über `S.prof.sopoff`. Hütten-Training (Treppe, Stuhl, 10-kg-Scheibe) ersetzt per `HOME`-Proxy in `js/homewo.js` das Heim-Training; dazu Waldrunde, Treppen-Runden (`S.nut.days[d].tr`), Festessen-Schnellwahl, Festtage ohne Kalorien-Wertung, Waldbild (13 Teile, Partner-Stand im Feld `sp`), Willkommen (`S.prof.sopw`) und Rückblick. Nach dem 10.01.2027 kann die Datei samt Einbindungen entfernt werden.
- **Trainingsart und Po-Training** (`js/sopkraft.js`, nach `sopot.js` geladen, nur im Sopotnia-Modus): Auswahl Ausdauer (Zirkel) oder Muskelaufbau (`S.prof.sopst==='m'`: 3–4 Sätze je Übung am Stück, Uhr zählt hoch, „Satz fertig“, Satzpause mit Abfrage 0 / 1–2 / 3+ und Wiederholungen, schwerere Stufe je Übung `sopUp`, „Übung auslassen“). Po-Training als `HOME.po` mit Scheibe, Mini-Band oder langem Band (`S.prof.sopeq`), eigene Listen im Schwanger-Modus. Schritte kommen aus `sopSetSteps(d)`, Timer-Teile in `js/workout.js` (Meta `set`, `fin`, `hard`, `est`). Testschalter: `localStorage['sc.nosop']='1'` schaltet den Modus auf dem Gerät ab (für E2E mit echtem Datum).
- Service Worker `sw.js`: bei jeder Änderung an ausgelieferten Dateien `VERSION` hochzählen und neue Dateien in `SHELL` eintragen.

## Arbeitsweise
- Nach Änderungen immer testen: `python3 tests/e2e_test.py` (braucht `pip install playwright websockets` + `python -m playwright install chromium`).
  Startet Webserver + nachgebauten HA (`tests/mock_ha.py`) und prüft die Hauptabläufe. Läuft auch als GitHub Action.
- Neue Features bekommen eine Prüfung im E2E-Test.
- **Große Änderungen (Michells feste Regel):** 1) Best Practice recherchieren (was machen die gängigsten Apps, welcher Nutzen für uns), 2) Testpersonen befragen,
  3) aus Recherche + Feedback + eigenen Ideen bauen, 4) Testrunden, bis **alle Testpersonen ≥ 8,5** geben, 5) Lighthouse laufen lassen,
  6) erst dann Michell präsentieren (Screens, Noten, Lighthouse) und auf „Main“ warten.
- Keine Zugangsdaten ins Repo: HA-Token und Anthropic-API-Schlüssel liegen nur im `localStorage` des Geräts.
- Kleine, beschriebene Commits auf `main` (Pages veröffentlicht automatisch).
