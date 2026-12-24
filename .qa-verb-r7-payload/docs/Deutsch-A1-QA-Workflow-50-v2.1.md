# Deutsch A1 · Qualitätsworkflow 50, Ergänzung v2.1 (24.12.2026)

Diese versionierte Ergänzung präzisiert den bestehenden **Deutsch-A1-QA-Workflow-50**. Dessen vier Rollen, Registerprüfung, acht Suchbereiche und die getrennte Veröffentlichungsfreigabe bleiben verbindlich. Keine automatische Folgerunde, kein API-Aufruf, kein Upload von Lerndaten. Änderungen hier betreffen ausschließlich QA-Werkzeug und Anleitung. Kein neuer Produktionsstand.

## Auftrag zuerst eingrenzen

- **Gesamtprüfung:** Alle acht bisherigen Bereiche mit Beleg abdecken: Menüs/Design mobil, Bedienbarkeit/Fokus, Deutsch/Chinesisch, Aufgaben/Bewertung, Audio/Stoppen, Lernnetz/Navigation, Lernstand/Backup, Abschirmung aktiver Prüfungen. Abschließend den integrierten breiten Prüflauf inklusive mobilem Browser auf der exakten Revision ausführen. Kein stilles Herunterstufen zur Verbenprüfung.
- **Gezielte Verbenprüfung:** Alle Verb-Level, relevante Quellen, Bewertungslogik und beide Einstiege betrachten. Für andere Bereiche „außerhalb des Auftrags“ statt „bestanden“ vermerken. Bei Änderungen an Anzeige, Navigation, Audio, Persistenz oder Ladeverhalten entsprechende Nutzerwege in beiden Oberflächen prüfen. Ergebnis als *Teilprüfung* außerhalb des Gesamt-Abnahmestatus kennzeichnen; niemals als volle 50er-Abnahme, Geräte- oder Hörtest ausgeben. Die acht Pflichtfelder des bestehenden Gesamtregister-Checkers nicht mit Platzhaltern als geprüft melden.
- Basis und Kandidat für beide Repositories separat fixieren: Commit **und** Baum, Prüfmodus, Laufkennung, Werkzeug-/Regelversion, Datenstand. Hauptzweig und geprüfter Kandidat sind nicht automatisch identisch.

## 1. Terra: einmal sammeln, drei Arten von Nachweisen

1. Leitung übergibt den frischen Agenten ein kompaktes Paket mit Basis, Vorregister und exakten Quellverweisen. Kein vollständiger Chat oder Datendump. Bis 50 unabhängige belegte Ursachen, nicht 50 betroffene Varianten. Neue Ursache, Rückfall, wiedereröffneter Fall und bloßer Verdacht ausdrücklich unterscheiden.
2. **Deterministisch:** Auf dem gesamten relevanten Bestand Struktur, Pflichtfelder, Identitäten, Erreichbarkeit, bestehende Antworten, exakte Medienzuordnung und unveränderte Daten prüfen. Die Delta-Vorprüfung (unten) priorisiert die Analyse, ersetzt diesen Bestandstest **nicht**.
3. **Ursachenbezogen:** Delta × gemeinsame Quelle × Rolle prüfen. Gleiche Sätze in Hinweis, Lückentext, Kontext, Musterantwort, Bewertung, Ersatzaufgabe und Rückmeldung miteinander vergleichen. Wenn sich nur der Hinweis ändert, die *unveränderte* Musterantwort desselben Eintrags ausdrücklich mitlesen, und umgekehrt. Einzelne Übersetzungen nach ihrer tatsächlichen Rolle, Situation und Anrede beurteilen. Gleicher deutscher Text darf mehrere korrekte chinesische Fassungen haben.
4. **Blinde Gegenprobe:** Vor Kenntnis der Treffer je betroffenem Aufgabentyp je ein unverändertes Beispiel und Grenzfall anhand des Hashs aus Runden-ID, Basisbaum, Aufgabentyp und stabiler Aufgabenkennung auswählen. Bereits geprüfte IDs im Register vermerken, bis zur Erschöpfung rotieren. Zusätzlich mindestens einen typfremden unveränderten Aufgabenbereich rotieren. Vor Lösungsschlüssel beantworten; bei Fund den gesamten Ursachencluster erweitern. Keine Hochrechnung einer Fehlerquote aus dieser gezielten Stichprobe.
5. Pro Ursachenschlüssel nur ein Kurzbeleg mit Gegenbeispiel, Quellpfad/ID, Ist/Soll, betroffenen Rollen und maschinell gezählten Vorkommen. Vollständige Fundorte nur bei Übernahme abrufen. Falschen Alarm anhand der gesamten Anweisung verwerfen (z. B. ausdrücklich geforderter Tee→Wasser-Wechsel). Nach allen abgedeckten Bereichen und ohne weitere belegte Ursache schließen; Restzahl offen lassen.

## 2. Astra: Plan und Beweisumfang

Je Ursache Status und Grund festhalten. Gemeinsam genutzte Daten **nur bei bestätigter Bytegleichheit** fachlich einmal prüfen; die Einbindung in jede Website separat belegen. Zwischen Originalquelle, ausgelieferter Aufgabenbank, Generator und UI unterscheiden. Fehlt der Generator im geprüften Stand, nicht behaupten, er sei repariert; die ausgelieferte Datenbank korrigieren und eine wiederverwendbare Nachprüfung definieren.

Jedes Paket erhält begrenzte Änderungsfelder, explizite Nichtziele, einen positiven Fall, einen eindeutigen negativen Fall und bei Freitext eine zulässige Alternative bzw. ungeklärte Paraphrase. Zeit-/Tokenkosten nicht aus Anzahl wiederholter Texte schätzen. Prüfbudget: ein gemeinsamer maschineller Vorlauf, ein Terra-Paket, ein Plan, ein unabhängiges Schlussurteil. Nacharbeit nur für offene Pakete.

## 3. Sol: gezielt korrigieren und messen

Änderungen an gemeinsamen Ursachen/Quellen vor Einzelkorrekturen bevorzugen. Bei einer zentralen Bewertungsregel alle bekannten gültigen Antworten und alle einschlägigen negativen Geschwisterfälle maschinell gegen alten und neuen Stand laufen lassen. Nur beobachtete Kategorienwechsel anrechnen. Bekannte Fehlerfamilie als **einen parametrisierten Test** absichern, nicht jede Datenzeile als neuen Testfall zählen.

Wiederverwendung gilt ausschließlich für deterministische Teilbelege mit identischer Regel-/Werkzeugversion, vollständiger Eingabemenge samt Abhängigkeiten und Rolle/Modus sowie gleicher Laufzeitkonfiguration. Bei unbekannter Abhängigkeit neu prüfen. Eingabebündel-Fingerprint ist **kein** Ersatz für einen Commit oder vollständigen Website-Test. Neue Revision: neues abschließendes Integrationsergebnis; alte Logs nur als historische Belege verlinken.

## 4. Neuer Astra: unabhängig, nicht redundant

Frische Instanz unabhängig vom planenden Astra und Sol. Geänderte und unveränderte Nachbarfelder, Gegenbeispiele und eine neu gezogene Blindprobe kontrollieren. Diff gegen erlaubte Felder; IDs, Audioverweise, Lernstand und akzeptierte Antworten erhalten. Offene Blocker an Sol, erneut nur korrigierte Pakete fachlich prüfen und Integration für den neuen Kandidaten wiederholen. Getrennte Ergebnisse für automatisiert, manuell gelesen, Browser, echtes Gerät und menschliche Hörprobe. Acht Bereiche nur bei der Gesamtprüfung komplett abnehmen. Beide Veröffentlichungen und externe Aktionen bleiben gesondert freigabepflichtig.

## Neuer schneller Einstieg

```sh
python3 tools/verb-qa-preflight.py --base /checkout/alte-verbenseite \
  --candidate /checkout/neue-verbenseite --mirror /checkout/neuer-kurs/verben
node tools/verb-qa-inventory.mjs --contains 'gesuchter Text' --limit 4 --locations 8
```

Der neue lokale Helfer vergleicht die Fingerprints von acht definierten gemeinsamen Dateien: Aufgabenbank, Vertiefung, V16-Übungen, vier V17-Quellbatches und Bewertungsmodul. Innerhalb von Bank und Vertiefung gruppiert er geänderte/entfallene/neue Aufgaben nach stabiler Kennung und konkretem Feld, nicht nach Dateizeilen. Standard: höchstens zwei Beispiele je Gruppe und explizite Zahl ausgelassener Fundorte. `--all-locations` zeigt alle, `--limit 0` nur Summen. `--expected-base-digest` und `--expected-candidate-digest` können früher belegte Eingabebündel erzwingen. Exit 0: acht Spiegel stimmen und gesetzte Pins stimmen; 1: Spiegel/Pins weichen ab; 2: nicht ausführbar. Auch Exit 0 bestätigt **weder Übersetzungsqualität noch den ganzen Release**. Änderungen an anderen Dateien, Dateireihenfolge, Metadaten, UI/Manifeste, Lernstand und Audio sind zusätzlich im vollständigen Git-Diff und den einschlägigen Tests abzudecken. Bei identischen Feldzählungen aber verändertem Dateidigest nicht übergehen.

## Gemessene Probe am Stand R6

- R5→R6: Drei der acht gemeinsamen Dateien geändert, beide Websites in allen acht bytegleich. 21/6.504 Bankeinträge, neun/760 Vertiefungen geändert. Ein unveränderter Mustertext im Umfeld eines korrigierten Hinweises wurde erst durch die unabhängige Kontrolle erkannt. Deshalb ist die Nachbarprüfung neu Pflicht.
- 312 Aufgaben/928 bewertete falsche Antworten waren Auswirkung **einer** zentralen Regel, nicht 928 unabhängige Fehler. 21 gespeicherte Datensatzänderungen messen nicht die Reichweite dieser Logik.
- Standard-Delta-Bericht ca. 1,2 KB statt vollständiger Prüftexte; alle Fundorte auf Abruf. Die vorhandene Inventur fasste 40.254 Vorkommen zu 14.959 unterschiedlichen DE/ZH-Paaren zusammen. Beides sind **Datenmengen**, keine gemessene Tokenersparnis.
- Nachgestellt: R5→R6 und R6→R6 (grün); absichtlich veralteter Kursspiegel (drei Abweichungen, Exit 1); falscher Basispin (Exit 1); fehlende Eingabe (Exit 2); vollständige Fundortliste ohne Auslassungen. Keine neuen Übungen, Audios, UI- oder Live-Änderungen für diese Methodenrevision.

**Kurzbericht:** Rolle/Basis, neue Ursachen (Terra → bestätigt → umgesetzt → abgenommen), betroffene Aufgaben getrennt, eingesparte Doppellesungen bzw. Ausgabegröße nur wenn gemessen, ungeprüfte Grenzen, Veröffentlichungsstand. Historische Belege und alte Register nicht ersetzen.
