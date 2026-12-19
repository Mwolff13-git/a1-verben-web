# Plan: Bestehende A1-Grammatik vertiefen

**Status: geplant, nicht umgesetzt.** Gilt nur für die A1-Verben-Webseite, nicht für die Android-Gesamt-App. Ausgangspunkt: V19 (`a6cef908914c6f13072a3fcc34e3aa25643d6cbc`), 11 Regelkarten, 12 Übungsthemen, 36 Auswahlaufgaben. Die frühere 12er-Runde, die 36er-Runde, der Abschlusstest und das V19-Verbtraining bleiben unverändert verfügbar. Kein neues Hauptmenü, keine neuen Grammatikthemen, keine Änderung am Lernstand-Format.

## 1. Eine Form für alle bestehenden Regelkarten

- **Sehen:** zwei kurze, kontrastierende Alltagssätze mit markierter Stelle. Chinesische Leitfrage zum Unterschied, etwa „是在公园里跑，还是从外面跑进去？“.
- **Verstehen:** eine kurze Faustregel. Unter „Warum? / 为什么？“ folgen die ausführliche Erklärung, ein Gegenbeispiel und ein häufiger Fehler. Gleiches Markierungssystem in Karte und Übung, nicht nur über Farbe.
- **Anwenden:** „Dieses Thema üben“ an jeder Karte; danach zurück zu genau dieser Karte. Der Pflichttext ist kurz; mehr Erklärung und chinesische Hilfen bleiben aufklappbar. Übersetzungen dürfen die Übungslösung nicht vorwegnehmen.

## 2. Pilot, dann Ausbau

| Paket | Inhalt | Konkretes Lernziel |
|---|---|---|
| A: Satzstellung und Fragen | Aussage, Ja/Nein-Frage, W-Frage | „Am Montag **lerne** ich Deutsch.“: Die Zeitangabe zählt als ein Satzglied. „**Lernst** du heute Deutsch?“ gegenüber „**Wann lernst** du Deutsch?“ |
| B: Ort, Richtung und Zeit | Erst Ort und Ziel; die vorhandene Zeitregel später als eigener Abschnitt derselben Karte | „Ich laufe **im Park**“ (我在公园里跑步) vs. „Ich laufe **in den Park**“ (我跑进公园). Bewegung allein entscheidet nicht. Zeitblock trennt Wochentag, Uhrzeit und Monat: am Montag, um acht, im Mai. |
| C: Artikel und Pronomen | Nominativ/Akkusativ; dich/dir | „Der Hund schläft“ vs. „Ich sehe den Hund“; „Ich sehe dich“ vs. „Ich helfe dir“. Das Verb zusammen mit der passenden Form lernen. |
| D: Rest der vorhandenen Themen | Regelmäßige/unregelmäßige Verben, Negation, Modalverben, Bitten und höfliche Wünsche | Bestehende Regeln vertiefen. Dem bereits vorhandenen Thema „Höfliche Wünsche“ eine Karte geben: „Ich möchte einen Tee“ vs. „Können Sie mir bitte helfen?“ |

A und B können inhaltlich parallel vorbereitet werden. Das Bedienmuster und die Schreibprüfung werden einmal gebaut und an beiden Paketen gemeinsam geprüft. C und D erst nach dem Pilot. Bedeutung, Formwahl, Reihenfolge und eigene Produktion sind je Thema abgedeckt, nicht zwangsläufig alle im selben Minischritt.

### Paket C: Wer oder wessen? „ihr“, „ihr Bett“ und „euer Bett“

Unter den Pronomen ausdrücklich auf Deutsch und vereinfachtem Chinesisch erklären und üben. Drei Kontrastsätze:

- **Ihr habt geschlafen.** (你们睡了。) **Wer** hat geschlafen? **Ihr** = 你们. Hier ist „ihr“ das Subjekt: **ihr habt**.
- **Sie hat ihr Bett gemacht.** (她整理了自己的床。) **Wer**? Sie. **Wessen** Bett? **Ihr** Bett = 她的床. Vor „Bett“ drückt „ihr“ Zugehörigkeit aus.
- **Ihr habt euer Bett gemacht.** (你们整理了自己的床。) **Ihr** = wer; **euer** = wessen Bett, nämlich das der angesprochenen Personen.

Übungsfolge: Erst „Wer?“ und „Wessen?“ zuordnen, dann in neuen Sätzen die passende Form wählen (z. B. „___ habt Besuch“ und „Das ist ___ Zimmer“, mit Kontext „Das Zimmer gehört Anna“). Danach „Anna räumt ihr Zimmer auf“ für zwei direkt angesprochene Personen umformulieren: „Ihr räumt euer Zimmer auf.“ Feedback nennt die verwechselte Rolle, nicht nur die Lösung. Der Unterschied wird über Satzfunktion und Kontext erklärt, nicht über Groß- und Kleinschreibung. Andere Bedeutungen von „ihr“ sind in diesem Minischritt nicht Prüfziel.

## 3. Übungen und Rückmeldung

Je Pilot-Thema: mindestens ein Satzpaar zur Bedeutungswahl, zwei Formwahlaufgaben, ein Satzbau mit antippbaren Bausteinen und ein kurzer neuer Satz zum Selberschreiben. Beispiel: „Beginne mit *Am Dienstag*: Wir kaufen am Dienstag Brot.“ Ziel: „Am Dienstag kaufen wir Brot.“ Aufgaben wählen jeweils aus einem eindeutigen Kontext; andere richtige Satzvarianten bei offenen Aufgaben zulassen. Großschreibung und Satzzeichen nur streng bewerten, wenn sie zum Lernziel gehören. Im Zweifel Lösungsvorschlag und Selbstvergleich statt einer falschen Rotmeldung; keine KI und kein Server nötig.

Bei einer falschen Wahl die konkrete Verwechslung erklären, z. B. „Bei *helfen* brauchst du **dir**, nicht **dich**“ / „helfen 后要用第三格：dir，不是 dich。“ Anschließend eine neue Anwendung derselben Regel anbieten: „Du hilfst ___“ (*mir/mich*). Der erste Versuch bleibt von Hilfen, Wiederholungen und Selbstvergleich getrennt. Das vorhandene V19-Feedback für Verbformen läuft unabhängig weiter.

## 4. Technische Grenzen und Abnahme

- Lehrdaten pro Thema mit stabilen IDs; Karten, Aufgabenfolge, Feedback und Navigation modular. Die vorhandenen Einstiege **Grammatik** und **Gezielt üben → Grammatiktraining** bleiben bestehen. Klassische Runden bleiben unverändert; neue Aufgaben kommen unter „Thema vertiefen“.
- Jede Beispielübersetzung und falsche Option in DE/ZH inhaltlich prüfen. Keine versteckten Lösungs-Hinweise in Vorschau oder Übersetzung, kein einzelnes festes Antwortmuster. Bei jeder Schreibaufgabe richtige, gleichwertige und tatsächlich falsche Antworten testen.
- Ein gebündelter mobiler Test bei 320 px und vergrößertem Text: Regel → Übung → falscher Versuch → andere Wiederholung → zurück zur richtigen Regel; zusätzlich Fokus/Zurück-Navigation, Chinesisch ein/aus, Originalrunden, Abschlusstest und Lernstand-Export/-Import prüfen.
- Vor einer späteren Veröffentlichung zusätzlich ein Durchlauf auf echtem iPhone per WeChat-Link/Safari: Satzbausteine ohne Ziehen, Tastatur im Schreibfeld und Rückweg. Die frühere iPhone-Bestätigung gilt nicht automatisch für den neuen Pilot.
