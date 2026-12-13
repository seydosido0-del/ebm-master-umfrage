# BWL Master Umfrage – European Business Management

Responsive React/Vite-Umfrage mit Supabase als Datenbank und geschütztem Admin-Bereich.

## Lokal starten
1. Node.js installieren (LTS).
2. Im Projektordner `npm install` ausführen.
3. `.env.example` in `.env` umbenennen.
4. Supabase-Projekt-URL und den `anon`/Publishable Key eintragen.
5. `npm run dev` ausführen.

## Supabase
- Die Tabelle `public.survey_responses` muss die Spalten `id` (uuid), `created_at` (timestamptz) und `answers` (jsonb) besitzen.
- `supabase-setup.sql` im Supabase SQL Editor prüfen und ausführen.
- Admin-Konto in Supabase Authentication anlegen. Öffentliche Registrierung sollte deaktiviert bleiben.
- Admin-Bereich über „Administration“ bzw. „Admin-Zugang“ öffnen.

## Sicherheit
- Niemals den `service_role`-Key in diese Website oder in eine `.env`-Datei mit `VITE_`-Präfix eintragen.
- Nur den `anon`/Publishable Key im Browser verwenden.
- Admin-Lesezugriff wird durch Supabase Auth und RLS geschützt.
- Vor dem Livegang die RLS-Policies im Dashboard kontrollieren.

## Deployment
Das Projekt kann z. B. mit Vercel oder Netlify veröffentlicht werden. Dort dieselben beiden Umgebungsvariablen setzen:
`VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY`.

## Inhalt
Die 21 Fragen und Antwortmöglichkeiten wurden aus der bereitgestellten PDF „EBM-Master Umfrage Test 2“ übernommen. Frage 21 ist freiwillig; die übrigen Fragen sind in der Oberfläche als Pflichtfragen umgesetzt.
