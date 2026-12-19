# A1-Verben V16: Lernkarte und Übungsrunde

Die Seite bleibt eine statische GitHub-Pages-Webseite. Der Lernstand der bestehenden V15-Version bleibt lesbar; ein zusätzlicher lokaler Schlüssel speichert die aktuelle geführte Übungsrunde. Es gibt kein Konto und keine Server-Datenbank.

## Aufteilung

- `data/v16-practice.json`: pro Verb sechs Präsens-Personengruppen, je ein Anfangs- und ein Wiederholungssatz samt chinesischer Hilfe. Daten unverändert von Darstellung und Navigation.
- `modules/v16-round-model.js`: prüft, dass alle 40 Verben, sechs eindeutige Aufgaben und je ein frischer Ersatzsatz vorhanden sind. Bestimmt Optionen und die Wiederholung: eine andere Aufgabe nur für eine verfehlte Form.
- `modules/v16-card.js`, `modules/v16-round-view.js`, `modules/v16-wordtip.js`: separate Darstellungen für Lernkarte, Üben und Worttipps direkt am angetippten Wort. Das Verb in der Überschrift spielt die vorhandene Audiodatei. Satz und Wort verwenden den bestehenden Audio-Player. Keine neuen Aufnahmen für die schriftlichen Lückenübungen.
- `modules/v16-history.js`: stellt gefilterte Liste, gewählte Lernkarte oder Übung über Browser-Zurück wieder her. Schreibt keinen Lernstand. Explizite Rückkehr setzt den Fokus beim zuletzt gewählten sichtbaren Verb (sonst im Suchfeld).
- `modules/learning-ui.js`: verbindet Daten, Darstellung, Verlauf und bestehende Lernstandslogik. Extra-Einstiege in Übungen bleiben getrennt.

## Prüfen

`npm test` führt Daten-, Modell-, Verlaufs- und Browsertests aus. Für Edge den Playwright-Pfad in `PLAYWRIGHT_MODULE` und den Edge-Pfad in `CHROMIUM` angeben. Mit `V16_REAL_AUDIO=1` prüfen zwei Browsertests auch das natürliche Ende echter vorhandener MP3s. Tests benutzen frische Browserprofile und keine gespeicherten Daten des Nutzers.

Edge bei 320 und 390 px ist keine Abnahme echter Geräte. Nach Veröffentlichung Safari und WeChat auf einem iPhone für Audio, Browser-Zurück, 200%-Text/Zoom und Worttipp am rechten Bildschirmrand separat testen.
