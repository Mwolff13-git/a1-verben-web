# V15: modularer Lernpfad · Entwicklungsstand

Status: isolierter Branch `dot/v15-lernpfad`; kein Push nach `main`, kein Deployment. Die ausgelieferte Website bleibt unverändert.

- `modules/learning-model.js`: Zustandsmodell, Wiederaufnahme, Lernstand, deterministische Kurz-Wiederholung, Rückmeldung und Verwechslungs-/Dialog-Freigaben.
- `modules/verb-data.js` + `data/verb-expansion.json`: 20 bisherige + 20 neue Verben, fünf neue Alltagsgruppen, pro Verb eine unabhängige Aufgabe; fünf Dialoge und fünf Kontraste. Stabile Lemma-IDs; Beispiele und Kernnavigation zweisprachig (Deutsch / vereinfachtes Chinesisch).
- `modules/learning-ui.js`: Ein Verb → passende Übung; Suche nach Grundform, Verbform und chinesischer Bedeutung, Themen- und Fortschrittsfilter, getrennte Ton-/Kartenaktion, Kontext bei „去“, freiwillige Hilfe und Wiedereinstieg.
- Die bisherigen freien Übungsmodi bleiben erreichbar. Die Abschlussübung bewertet erst am Ende, bevorzugt vorhandene gelernte Verben und enthält vor Abgabe keine sichtbare Lösungs- oder Tonvorgabe. Eine Browser-Übung ist keine manipulationssichere Prüfung.
- `audio-player.js`: lokale fertige MP3-Dateien, keine Gerätestimme, keine API-Schlüssel und kein Laufzeitkontakt zu Google. `data/spoken-texts.json`: exakte 318 UI-Aliase / 315 verschiedene Texte nach deutscher Groß-/Kleinschreibung. Audio-Inventar zur Synthese freigegeben; dieses Teilpaket enthält noch den leeren Audio-Index und **ist noch nicht veröffentlichungsreif**.

## Nachweis

Auf Windows mit dem installierten Microsoft Edge in einer isolierten Headless-Sitzung: 4 reale Eintrittspunkt-Tests (320/390 px, bis 200 % Text mit Suche; alter Lernstand; geführter Wiedereinstieg und Recall; vier Einkaufsverben mit je richtiger Übung, Kontrast, freiwilliger Dialog und Wiederaufnahme; relatives MP3 bei simuliertem 404 und Prüfungsantwort erst nach Abgabe). 5 Node-Modelltests plus Syntaxprüfungen. Tests verwenden synthetischen Lernstand in eigenständigen Testprofilen. Kein echter Safari-/iPhone-/WeChat- oder VoiceOver-Lauf, kein positiver Wiedergabenachweis mit fertigen Dateien.

Aus Projektwurzel: `node --test tests/model.test.js`; für Browser `PLAYWRIGHT_MODULE` und optional `CHROMIUM` auf installierte Playwright-Bibliothek bzw. Chromium/Edge setzen und `node --test tests/browser.test.js`. Die Audiofälle simulieren fehlende Zuordnung / 404, um auch nach der späteren Medienintegration deterministisch zu bleiben.
