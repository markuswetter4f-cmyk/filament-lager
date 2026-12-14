# Mein Filament-Lager – Cloud-App

## Enthalten
- Installierbare Web-App (PWA) für PC und Smartphone
- Privater E-Mail-/Passwort-Login über Supabase Auth
- Daten je Benutzerkonto geschützt durch Row Level Security
- Cloud-Datenbank und privater Foto-Speicher
- Suche, Material-/Zustandsfilter, Sortierung, Füllstandsbalken

## Wichtig
Die App ist mit den Zugangsdaten deines Supabase-Projekts vorbereitet, aber noch NICHT online veröffentlicht. Sie muss noch auf einem statischen HTTPS-Webhost (z. B. GitHub Pages) veröffentlicht werden.

## Einrichtung
1. Kostenloses Projekt unter https://supabase.com anlegen.
2. In Supabase → SQL Editor den Inhalt von `supabase-setup.sql` ausführen.
3. Unter Project Settings → API die Project URL und den `anon`/publishable key kopieren.
4. Die `config.js` ist bereits mit deiner Project URL und deinem Publishable Key vorbereitet. Niemals einen `service_role`- oder Secret-Key in diese Datei eintragen.
5. Den gesamten Ordnerinhalt auf einen statischen HTTPS-Host laden, z. B. GitHub Pages.
6. Die Website öffnen, Konto erstellen und anmelden. Beim ersten Login werden die 28 Startpositionen aus der Excel-basierten Liste in das Konto importiert.
7. Auf dem Handy im Browser „Zum Home-Bildschirm“/„Installieren“ wählen.

## Hinweise
- Der erste Startimport erfolgt nur, wenn die Datenbank für das Konto noch leer ist.
- Foto-Upload ist im Grundgerüst enthalten; für eine produktive Version sollten signierte Bild-URLs bei jedem Laden erneuert werden. Die App speichert Bildpfad und URL.
- Offline-Cache speichert die App-Dateien, die Cloud-Daten benötigen jedoch Internet.
- Das aktuelle Paket ist ein funktionsfähiges Grundgerüst, kein bereits veröffentlichter Cloud-Dienst.

## Neue Funktion: Druckverbrauch prüfen
- G-Code (.gcode/.gco) aus Bambu Studio hochladen; die App versucht das Gesamtgewicht aus den Slicer-Metadaten zu lesen.
- Alternativ STL/3MF auswählen und den Grammwert aus der Bambu-Studio-Slicer-Vorschau manuell eintragen.
- Material und optional Farbe eingeben; die App summiert passende Rollen und zeigt, ob der Bestand für den Druck reicht.
- Die Prüfung ist eine Bestandsabschätzung. Für sichere Ergebnisse Material, Farbe und Verbrauch aus der Slicer-Vorschau kontrollieren. Bei mehreren Rollen kann die Summe reichen, obwohl keine einzelne Rolle reicht.
