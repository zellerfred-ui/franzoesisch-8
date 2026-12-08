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

## Live-Links (GitHub Pages)

- **Übersicht:** https://zellerfred-ui.github.io/franzoesisch-8/
- **Modul B2 (*Passé composé* vs. *Imparfait*):** https://zellerfred-ui.github.io/franzoesisch-8/basis/b02-passe-compose-imparfait.html
- **Modul K3 (*Plus-que-parfait* & Zeiten-Mix):** https://zellerfred-ui.github.io/franzoesisch-8/klasse8/k03-plus-que-parfait.html

*(Falls GitHub Pages noch nicht aktiviert ist: im Repository unter **Settings → Pages** bei Source `Deploy from a branch`, Branch `main`, Ordner `/ (root)` wählen und speichern.)*

## Neues Modul anlegen

1. `vorlage.html` kopieren und im passenden Ordner speichern (z. B. `klasse8/k06-adverbien.html`).
2. `data-module-id` im `<body>` und die Inhalte anpassen.
3. In `index.html` bei der zugehörigen Karte die Klasse `module-card--planned` auf `module-card--ready` ändern und den `<a class="module-card__link" href="...">`-Link eintragen.

## Eigene MP3-Hörtexte einbinden

Solange noch keine MP3 vorhanden ist, nutzt jede Seite automatisch den eingebauten **Vorlese-Modus (`fr-FR`)** des Browsers. Sobald du eine eigene Aufnahme unter `assets/audio/<dateiname>.mp3` ablegst (passend zum `data-mp3`-Attribut der Seite), erscheint automatisch der native Audio-Player mit Geschwindigkeitsregler.
