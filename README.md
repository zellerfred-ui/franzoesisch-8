# Französisch 8. Klasse Gymnasium Bayern (F2) – Lernbibliothek

Modulare, lehrwerksunabhängige Nachhilfe-Webseiten nach dem offiziellen bayerischen **LehrplanPLUS (Französisch als 2. Fremdsprache, Jahrgangsstufe 8)**.

- **Kein Login, kein Tracking, keine externen Schriftarten** (100 % DSGVO-freundlich).
- **Direkte Modul-Links** für einzelne Nachhilfeschülerinnen und -schüler.
- **Lernstand (Ampel)** wird ausschließlich lokal im Browser des Schülers gespeichert.

## Ordnerstruktur

```text
franzoesisch-8/
├── index.html                           # Übersichtsseite aller 20 Module (Filter, Suche, Ampelstand)
├── vorlage.html                         # Kommentierte Kopiervorlage für neue Lernseiten
├── .nojekyll                            # Deaktiviert Jekyll für schnelles GitHub-Pages-Hosting
├── assets/
│   ├── style.css                        # Einheitliches Designsystem (Mobil, Tablet, Desktop, Druck)
│   ├── app.js                           # Übungs-Engine (Akzent-Leiste, Lückentext, MC, Zuordnung, Audio, Ampel)
│   └── audio/                           # Platz für eigene MP3-Hörtexte (z. B. b02-saint-malo.mp3)
├── basis/                               # Auffrischung 6./7. Klasse (B1–B6)
│   └── b02-passe-compose-imparfait.html # Pilot-Modul B2 (fertig)
├── klasse8/                             # Kern-Module 8. Klasse (K1–K10)
│   └── k03-plus-que-parfait.html        # Pilot-Modul K3 (fertig)
└── schulaufgabe/                        # Kompetenz- & Schulaufgaben-Module (S1–S4)
```

## In 3 Minuten auf GitHub Pages veröffentlichen

1. Auf GitHub ein neues Repository anlegen (z. B. `franzoesisch-8`, **Public** für kostenloses GitHub Pages).
2. Diesen Ordner in das Repository pushen:
   ```bash
   git remote add origin https://github.com/<DEIN-NUTZERNAME>/franzoesisch-8.git
   git branch -M main
   git push -u origin main
   ```
3. Im GitHub-Repository unter **Settings → Pages** auswählen:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` · Ordner `/ (root)` → **Save**
4. Nach ca. 1–2 Minuten sind die Seiten erreichbar, z. B.:
   - Übersicht: `https://<DEIN-NUTZERNAME>.github.io/franzoesisch-8/`
   - Modul B2: `https://<DEIN-NUTZERNAME>.github.io/franzoesisch-8/basis/b02-passe-compose-imparfait.html`
   - Modul K3: `https://<DEIN-NUTZERNAME>.github.io/franzoesisch-8/klasse8/k03-plus-que-parfait.html`

## Neues Modul anlegen

1. `vorlage.html` kopieren und im passenden Ordner speichern (z. B. `klasse8/k06-adverbien.html`).
2. `data-module-id` im `<body>` und die Inhalte anpassen.
3. In `index.html` bei der zugehörigen Karte die Klasse `module-card--planned` auf `module-card--ready` ändern und den `<a class="module-card__link" href="...">`-Link eintragen.

## Eigene MP3-Hörtexte einbinden

Solange noch keine MP3 vorhanden ist, nutzt jede Seite automatisch den eingebauten **Vorlese-Modus (`fr-FR`)** des Browsers. Sobald du eine eigene Aufnahme unter `assets/audio/<dateiname>.mp3` ablegst (passend zum `data-mp3`-Attribut der Seite), erscheint automatisch der native Audio-Player mit Geschwindigkeitsregler.
