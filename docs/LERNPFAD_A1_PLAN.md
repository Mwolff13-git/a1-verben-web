# A1-Verben im Alltag – modularer Lernpfad

**Plan; keine Änderung an der laufenden Webseite.** Ausgangspunkt: Version 13 mit 20 Verben. Chinesische Bedienung und Umstellung der vorhandenen Aufnahmen auf statische Google-Audios können getrennt fertig werden. Dieser Plan betrifft nur die A1-Verben-Webseite, nicht die Android-App.

## Lernablauf

1. Pro Schritt **ein Verb lernen**: Grundform, kurze chinesische Bedeutungen, ein natürlicher Satzbaustein, 1–2 passende Formen und vorhandenes deutsches Audiovorbild.
2. Direkt danach **eine neue Aufgabe zu genau demselben Verb**: Lücke, Satzbau, Formwahl oder kurze Anwendung passend zum Lernziel. Kein kopierter Antwortsatz. Deutsche Form bleibt Lernziel; Bedienung und Feedback sind in vereinfachtem Chinesisch verständlich.
3. **Fehler gezielt erklären**: „du bezahlt“ → Endung passt zu er/sie/es, bei du „bezahlst“; „du bezahlen“ → Grundform statt du-Form. Für „du sprichst“ zusätzlich Vokalwechsel erklären. Danach erneuter Versuch oder bewusstes Weitergehen. Korrekter Beispielsatz und seine Aufnahme erst nach Abgabe/Freigabe.
4. **Weiterlernen** setzt das letzte Verb und die letzte Phase fort. Überspringen wird nicht als gelernt gewertet; offener Stoff erscheint später in Wiederholen.
5. Maximal **eine kurze Wiederholungsfrage nach drei neu bearbeiteten Verben**, nur zu bereits eingeführtem Stoff. Keine unmittelbare Verdoppelung der gerade gestellten Aufgabe; gleiche Eingaben führen zur gleichen Auswahl.
6. **Zwei Haupteinstiege**: Weiterlernen · 继续学习 sowie Gezielt üben · 专项练习. Bestehende Modi und Abschlusstest bleiben unter Gezielt üben. Im Test keine Lösung, kein Lösungsaudio und keine auflösende Übersetzung vor der Abgabe; Auswertung am Ende.

## Ausbau in kleinen Gruppen

| Stufe | Gruppe | Neue Verben |
|---|---|---|
| Pilot | Restaurant und Einkauf | bestellen, bezahlen, kosten, suchen |
| Danach | Kontakte und Termine | fragen, antworten, warten, anrufen |
| Danach | Unterwegs und Verkehr | finden, abfahren, einsteigen, aussteigen |
| Später, nach Pilotauswertung | weitere A1-Alltagshandlungen | öffnen, schließen, helfen, geben, nehmen, verstehen, aufstehen, einkaufen |

- **Satzbausteine**: „auf den Bus warten“ statt nur „warten“; trennbare Formen sichtbar machen, etwa „Ich rufe dich **an**“.
- **Verwechslungspaare** erst nach Einzelaufgaben einsetzen: bestellen/bezahlen (Speisekarte oder Rechnung), kommen/gehen, einsteigen/aussteigen. Aufgaben mit eindeutigen Situationen, nicht nur isolierte Synonyme.
- **Chinesische Hilfe in Stufen**: Die Bedienoberfläche bleibt verständlich. Erklärende Lerntexte zweisprachig; zu lösende deutsche Sätze zeigen eine auflösende Übersetzung erst über einen Hinweis oder nach der Antwort. Die Option Chinesisch steuert Lernhilfen, nicht das Verständnis der Kernnavigation.
- **Mini-Dialog am Ende jedes Blocks**: zum Beispiel bestellen → Preis erfragen → bezahlen. Übt die gelernten Verben gemeinsam; kein neues Hauptmenü nötig.
- **Optional später**: einfache Aufforderung „Sprich nach“, ohne Mikrofon, Speicherung, Auswertung oder Konto. Kein neues Muss für den Lernpfad.

## Three-Tier-Architektur ab dem neuen Lernpfad

Drei getrennt betreibbare Ebenen ab dem ersten neuen Lernpfad-Piloten, trotzdem nur **ein** Einstieg für Lernende. Kein Backend und keine Datenbank werden mit diesem Plan eingerichtet. Die heutige statische Version bleibt währenddessen online.

| Tier | Verantwortung | Nicht hier |
|---|---|---|
| 1 · Oberfläche | Safari-taugliches Frontend auf GitHub Pages: Weiterlernen, Karte, Aufgabe, Feedback, DE/ZH-Anzeige, Audio nach Antippen, Fokus und Barrierefreiheit. Fragt den Anwendungsdienst über eine feste HTTPS-Schnittstelle. | Keine eigene Bewertungslogik, keine Zugangsdaten, keine direkten Schreibzugriffe auf den Datenspeicher. |
| 2 · Anwendungsdienst | Separater HTTPS-Dienst: bestimmt den nächsten Schritt, wählt Wiederholungen, prüft Antworten, zeigt passende DE/ZH-Hilfe und liefert im Test die Lösung erst nach Abgabe. Fachregeln in separaten Modulen für Lernpfad, Übung, Test, Rückmeldung und Audiozuordnung. | Keine HTML-Darstellung und kein Zugriff des Browsers auf interne Zugangsdaten. |
| 3 · Daten und Dateien | Versionierte Inhalte, stabile Verb-, Gruppen-, Aufgaben- und Audio-IDs; geprüfte DE/ZH-Inhalte und Google-Audiodateien in einem getrennten Speicher. Audio kann über öffentliche HTTPS-Dateiadressen abgespielt werden; im Test gibt der Dienst lösungsverratende Clips erst nach Abgabe frei. Eine Nutzerdatenbank erst planen, wenn geräteübergreifender Lernstand gewünscht ist. | Keine Fachregeln in Datenbank/Speicher und keine Google-Zugangsdaten in veröffentlichten Dateien. |

### Grenzen und Schnittstellen

- **Frontend ↔ Dienst**: versionierter JSON-Vertrag für nächsten Lernschritt, Antwort/Rückmeldung und verfügbares Audio (`/v1/…`). Oberfläche darf beim Ausbau einer Gruppe unverändert bleiben. Erreichbarkeit von Oberfläche und API im Zielnetz, HTTPS und CORS für die exakte Seitenadresse prüfen.
- **Dienst ↔ Daten**: geprüfte Struktur für Gruppen, Verben, Aufgaben, zulässige Antworten, Fehlererklärungen und Medien. Kein harter 20er-Zähler. Der Dienst, nicht die Oberfläche, verbindet Inhalte und Regeln.
- **Lernstand zunächst lokal**: vorhandene Browserdaten nicht löschen, stabile IDs weiterführen. Für den Dienst nur die zur Übung nötigen Lerninformationen senden, kein Konto und keine Sprachaufnahmen. Falls später offline geübt werden soll, geprüfte Inhalte und dieselben Fachregeln gezielt zwischenspeichern. Offline-Üben bleibt von servergeprüften Tests getrennt.
- **Google-Audio ist ein Produktionsschritt**: fertige Dateien über den Medienbestand; im Betrieb kein Sprech-API-Aufruf und kein Schlüssel im Browser. Vorhandene passende Aufnahmen wiederverwenden, nur Lücken neu erstellen.
- **Anbieterwahl erst bei Umsetzung**: drei Ebenen im Plan fest, konkreten Standort und Dienst nach Kosten, HTTPS-Erreichbarkeit über Safari/WeChat im Zielnetz und Datenschutz wählen. GitHub Pages hostet statische Dateien, nicht den Dienst ([GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)).

### Umsetzung des Piloten

1. Versionierten Daten- und API-Vertrag für die vier Einkaufsverben festlegen.
2. Datenbestand und Dienst getrennt bereitstellen und testen; dann die Oberfläche anbinden. Ein zusätzliches Verb soll ohne Änderung des Ablaufs oder der Oberfläche nutzbar sein.
3. Browser- und Geräteabnahme: Bedienung bei 320 px und großer Schrift, mindestens 44 px große zentrale Schaltflächen, Tastatur/VoiceOver, Fehler nicht nur farblich, Lernstand nach Neuladen, kein Lösungsleck, kontrollierter Dienst-/Audioausfall. Erst danach weitere Gruppen und bei Bedarf Offline-Erweiterung.

## Abnahme vor Ausbau

Pilot mit vier Einkaufsverben: zehn aufeinanderfolgende Schritte ohne falsche Verb-ID; Fortschritt und nächste Phase nach Neuladen; Überspringen zählt nicht als gelernt; konkrete verschiedene DE/ZH-Fehlerhilfen; Verwechslungspaar erst nach Einzellernen; ein Mini-Dialog. Automatisierter Browser-Test plus realer iPhone-Safari-Test und WeChat-Link → Safari. Erst dann die beiden weiteren Vierergruppen. Keine Umsetzung des Piloten als Teil dieser Plan-Datei.
