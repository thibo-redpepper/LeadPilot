# Mini CRM Beltool

Eenvoudige mini CRM met stages:
- Leads
- Voicemail 1
- Voicemail 2
- Afspraak ingepland

Inclusief beloptie:
- `Bel`: Twilio click-to-call flow (jouw gsm wordt eerst gebeld, daarna lead).

## Starten

```bash
npm install
cp .env.example .env
npm run dev
```

Open: `http://localhost:3000`

## Supabase koppelen (aanbevolen voor schaalbaarheid)

1. Maak een Supabase project.
2. Open SQL Editor en run `supabase/schema.sql`.
3. Voeg in `.env` minimaal toe:

```bash
STORAGE_PROVIDER=supabase
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
RUNTIME_CONFIG_APP=LeadPilot
```

4. (Eenmalig) migreer je lokale data:

```bash
npm run supabase:migrate-local
```

5. (Eenmalig) migreer je `.env` runtime variabelen naar Supabase:

```bash
npm run supabase:migrate-env
```

6. (Aanbevolen) sync runtime variabelen naar Supabase Edge Function Secrets:

```bash
npm run supabase:sync-edge-secrets
```

Daarna draait de app op Supabase als primaire opslag met lokale JSON fallback.  
Runtime instellingen (Twilio, Mailgun, bridge, follow-up interval, ...) worden eerst uit `.env` gelezen en daarna uit `public.app_runtime_config` onder app `LeadPilot`.

## Database hardening (future-proof)

Deze repo bevat een migration die:
- UUID defaults op primary keys zet (`gen_random_uuid()`).
- `updated_at` automatisch onderhoudt via DB triggers.
- extra indexen toevoegt voor conversaties/events.
- RLS activeert op alle app-tabellen en directe toegang voor `anon/authenticated` intrekt.

Push migrations naar remote:

```bash
supabase db push --linked
```

## Deploy op Netlify (webhooks live)

Deze repo is geconfigureerd voor Netlify met:
- statische site uit `public/`
- server routes via `netlify/functions/api.js`
- rewrites in `netlify.toml` voor `/api/*` en `/twilio/*`

Stappen:
1. Push naar GitHub.
2. Maak in Netlify een site van de repo.
3. Zet in Netlify Environment Variables minimaal:
   - `STORAGE_PROVIDER=supabase`
   - `SUPABASE_URL=...`
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `RUNTIME_CONFIG_APP=LeadPilot`
4. Redeploy.
5. Test:
   - `https://<jouw-site>.netlify.app/`
   - `https://<jouw-site>.netlify.app/api/config`

Webhook URLs:
- `https://<jouw-site>.netlify.app/api/webhooks/incoming/<token>`
- `https://<jouw-site>.netlify.app/twilio/voice/inbound`

## Telefoon flow met je eigen gsm-nummer

Gebruik `Bel` in de CRM. Dit gebruikt altijd Twilio click-to-call:
- Twilio belt eerst `AGENT_PHONE` (jouw gsm)
- na opnemen belt Twilio de lead
- zichtbaar nummer voor de lead is `OUTBOUND_CALLER_ID` (fallback: `TWILIO_FROM_NUMBER`)
- Na de call kan je via de popup `Gesprek afronden` snel kiezen: `Voicemail`, `Afspraak`, `Geen gehoor`, `Kruisje`.

## Jouw nummer tonen + terugbellen op je gsm

Gebruik deze instellingen in `.env`:

```bash
AGENT_PHONE=+32497327464
OUTBOUND_CALLER_ID=+32497327464
TWILIO_FROM_NUMBER=+xxxxxxxxxxx
```

Belangrijke nuances:
- Twilio belt altijd eerst `AGENT_PHONE` (jouw gsm) en verbindt daarna met de lead.
- De lead ziet `OUTBOUND_CALLER_ID` als Twilio dit mag gebruiken; anders ziet de lead `TWILIO_FROM_NUMBER`.
- Als je eigen nummer niet als caller ID toegestaan is, moet je dit nummer eerst verifiëren in Twilio.

Voor terugbellers naar je Twilio-nummer:
- Zet in Twilio Console bij `TWILIO_FROM_NUMBER` de Voice webhook URL op  
  `https://jouw-publieke-url/twilio/voice/inbound`
- Deze app route (`POST /twilio/voice/inbound`) verbindt inkomende calls door naar `AGENT_PHONE`.

## API

- `GET /api/config`
- `GET /api/leads`
- `POST /api/leads`
- `PATCH /api/leads/:id`
- `DELETE /api/leads/:id`
- `POST /api/call/twilio`
- `POST /twilio/voice/inbound`
