# A1-Verben im Alltag – modularer Lernpfad

**Plan; keine Änderung an der laufenden Webseite.** Ausgangspunkt: Version 13 mit 20 Verben. Chinesische Bedienung und Umstellung der vorhandenen Aufnahmen auf statische Google-Audios können getrennt fertig werden. Dieser Plan betrifft nur die A1-Verben-Webseite, nicht die Android-App.

## Lernablauf

1. Pro Schritt **ein Verb lernen**: Grundform, kurze chinesische Bedeutungen, ein natürlicher Satzbaustein, 1–2 passende Formen und vorhandenes deutsches Audiovorbild.
2. Direkt danach **eine neue Aufgabe zu genau demselben Verb**: Lücke, Satzbau, Formwahl oder kurze Anwendung passend zum Lernziel. Kein kopierter Antwortsatz. Deutsche Form bleibt Lernziel; Bedienung und Feedback sind in vereinfachtem Chinesisch verständlich.
3. **Fehler gezielt erklären**: „du bezahlt“ → Endung passt zu er/sie/es, bei du „bezahlst“; „du bezahlen“ → Grundform statt du-Form. Für „du sprichst“ zusätzlich Vokalwechsel erklären. Danach erneuter Versuch oder bewusstes Weitergehen. Korrekter Beispielsatz und seine Aufnahme erst nach Abgabe/Freigabe.
4. **Weiterlernen** setzt das letzte Verb und die letzte Phase fort. Überspringen wird nicht als gelernt gewertet; offener Stoff erscheint später in Wiederholen.
5. Maximal **eine kurze Wiederholungsfrage nach drei neu bearbeiteten Verben**, nur zu bereits eingeführtem Stoff. Keine unmittelbare Verdoppelung der gerade gestellten Aufgabe; gleiche Eingaben führen zur gleichen Auswahl.
6. **Zwei Haupteinstiege**: Weiterlernen · 继续学习 sowie Gezielt üben · 专项练习. Bestehende Modi und Abschlusstest bleiben unter Gezielt üben. Im Test keine Lösung, kein Lösungsaudio und keine auflösende Übersetzung vor der Abgabe; Auswertung am Ende.

## Einzelne Verben finden und auswählen

- Von der Startseite aus direkt **„Alle Verben · 所有动词“** öffnen. „Weiterlernen“ und „Gezielt üben“ bleiben die beiden hervorgehobenen Einstiege.
- Standardansicht als alphabetische, gut scannbare Liste: deutsche Grundform, kurze chinesische Bedeutung, höchstens ein Klartext-Status (neu, in Arbeit, wiederholen, gelernt). Umschaltung nach Alltagsthema; Fortschrittsfilter optional statt Pflicht. Kein endloses Wischen durch Lernkarten.
- Eine Suche für Deutsch und vereinfachtes Chinesisch: `bezahlen`, `bezahlst` und `付款` führen zur selben Verb-ID. Deutsche Eingaben mit Umlaut oder üblicher Ersatzschreibweise funktionieren; kein Treffer zeigt einen zweisprachigen Hinweis und eine Möglichkeit zum Zurücksetzen.
- Ein Tipp öffnet genau die ausgewählte Karte, danach folgt die passende Aufgabe. Zurück kehrt zur Liste mit derselben Suche und Filterposition zurück. Die freie Auswahl überschreibt nicht den Wiederaufnahmepunkt des geführten Lernpfads und gilt nicht automatisch als gelernt.
- Abnahme: „付款“ und „bezahlst“ finden dieselbe Karte; Themenfilter und Zurück erhalten ihre Position. Auf dem iPhone mit großem Text sind Suche, Status und Treffer lesbar und per VoiceOver bedienbar.

- **Vorhören direkt in der Liste:** Eigenes Lautsprecher-Symbol mit verständlicher DE/ZH-Beschriftung; ein Tipp spielt nur die deutsche Grundform aus der vorhandenen Google-Aufnahme. Ein Tipp auf den Namen öffnet die Lernkarte. Kein Autoplay, kein Fortschrittswechsel. Große separate Touchflächen und eindeutige VoiceOver-Namen.
- **Ähnliche Treffer auf Chinesisch unterscheiden:** Neben der Kurzdeutung einen knappen Kontext-Hinweis pro Verb anzeigen, z. B. bei der Suche nach „去“: *gehen* „步行（去某地）“ und *fahren* „乘车（去某地）“. Die Hinweise erläutern den Unterschied im Beispiel, nicht alle möglichen Bedeutungen. Keine Merkliste in diesem Ausbau.

## Ausbau: 20 zusätzliche Verben, 40 insgesamt

Die 20 bestehenden Verben bleiben erhalten. Fünf neue Vierergruppen sind fest eingeplant. Erst den ersten Block prüfen, dann die übrigen vier in derselben Struktur einbauen.

| Stufe | Gruppe | Neue Verben |
|---|---|---|
| Pilot | Restaurant und Einkauf | bestellen, bezahlen, kosten, suchen |
| Danach | Kontakte und Termine | fragen, antworten, warten, anrufen |
| Danach | Unterwegs und Verkehr | finden, abfahren, einsteigen, aussteigen |
| Danach | Hilfe und Verständigung | helfen, geben, nehmen, verstehen |
| Danach | Tagesablauf und Besorgungen | aufstehen, öffnen, schließen, einkaufen |

- **Satzbausteine**: „auf den Bus warten“ statt nur „warten“; trennbare Formen sichtbar machen, etwa „Ich rufe dich **an**“.
- **Verwechslungspaare** erst nach Einzelaufgaben einsetzen: bestellen/bezahlen (Speisekarte oder Rechnung), kommen/gehen, einsteigen/aussteigen. Aufgaben mit eindeutigen Situationen, nicht nur isolierte Synonyme.
- **Chinesische Hilfe in Stufen**: Die Bedienoberfläche bleibt verständlich. Erklärende Lerntexte zweisprachig; zu lösende deutsche Sätze zeigen eine auflösende Übersetzung erst über einen Hinweis oder nach der Antwort. Die Option Chinesisch steuert Lernhilfen, nicht das Verständnis der Kernnavigation.
- **Mini-Dialog am Ende jedes Blocks**: zum Beispiel bestellen → Preis erfragen → bezahlen. Übt die gelernten Verben gemeinsam; kein neues Hauptmenü nötig.
- **Optional später**: einfache Aufforderung „Sprich nach“, ohne Mikrofon, Speicherung, Auswertung oder Konto. Kein neues Muss für den Lernpfad.

## Architekturentscheidung: nur GitHub Pages, kein Backend

Der neue Lernpfad bleibt als statische Seite auf derselben GitHub-Pages-Adresse. **Kein** separater Cloud-Dienst, keine externe Datenbank, kein Login, keine laufenden API-Aufrufe für Lernaufgaben oder Audios. Intern drei klar getrennte Schichten, aber keine drei getrennt betriebenen Server:

| Schicht | Verantwortung |
|---|---|
| Darstellung | Lernkarte, Aufgabe, Rückmeldung, Chinesisch, Audio-Schaltflächen und barrierearme Bedienung. |
| Lernlogik im Browser | Verwaltet die Phasen Karte → Übung → Rückmeldung, wählt Wiederholung, prüft Antworten und schützt im Test die Lösungen vor unbeabsichtigtem Anzeigen. Als eigenständige, browserunabhängig testbare Logik mit festen Datenverträgen. |
| Daten und lokaler Lernstand | Versionierte Lerninhalte, Übersetzungen, Aufgaben, Audiozuordnungen und fertige Dateien auf GitHub Pages. Lernstand lokal mit stabilen IDs und kompatibel zu vorhandenen Browserdaten; keine automatische Synchronisierung. Export/Import kann später als Dateiweg ergänzt werden. |

Audio wird direkt nach Tippen von derselben Website abgespielt. Vorhandene belegte Google-Clips wiederverwenden, nur fehlende Clips vorab per bezahltem Sammelauftrag erzeugen. Google wird beim Öffnen oder Anhören nicht aufgerufen; kein API-Schlüssel im Browser oder öffentlichen Repo.

**Grenze:** Eine rein statische Seite kann eine Lösung in der normalen Bedienung zurückhalten, aber keinen manipulationssicheren Test anbieten. Lernstand im Browser ist kein Backup. Erreichbarkeit und Bedienung auf iPhone-Safari und WeChat → Safari testen; keine zusätzliche Serververbindung.

Der [vorherige Three-Tier-Entwurf](https://github.com/Mwolff13-git/a1-verben-web/blob/3c692db0d0e6aed027a2bc831ffc60130ef2678e/docs/LERNPFAD_A1_PLAN.md) ist historisch; ein Backend ist nicht Teil der Umsetzung.

## Abnahme vor Ausbau

Pilot mit vier Einkaufsverben: zehn aufeinanderfolgende Schritte ohne falsche Verb-ID; Fortschritt und nächste Phase nach Neuladen; Überspringen zählt nicht als gelernt; konkrete verschiedene DE/ZH-Fehlerhilfen; Verwechslungspaar erst nach Einzellernen; ein Mini-Dialog. Automatisierter Browser-Test plus realer iPhone-Safari-Test und WeChat-Link → Safari. Erst dann die vier weiteren Vierergruppen. Keine Umsetzung des Piloten als Teil dieser Plan-Datei.
