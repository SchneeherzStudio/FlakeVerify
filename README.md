# 🔐 Discord Verification Bot

Ein fortgeschrittener Discord-Bot zur automatischen Nutzerverifizierung mit Profil-Scanning, CAPTCHA, mehrsprachiger Unterstützung und Team-Alerts mit Discord Components v2.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Profil-Scanner** | Account-Alter, Avatar, Username, Bio, Status, Links |
| **Discord-Einladungslink-Analyse** | Serveralter, Memberzahl, NSFW-Flag, Name-Prüfung |
| **Alters-Erkennung** | Erkennt Altersangaben in der Bio automatisch (DE/EN/ES/FR) |
| **Scam-Link-Erkennung** | Prüft externe URLs via VirusTotal API |
| **CAPTCHA-Verifizierung** | Bildbasiertes CAPTCHA per DM (Canvas) |
| **Components v2 Alerts** | Moderne Discord UI für Team-Benachrichtigungen inkl. Invite-Details |
| **Globale Verifizierung** | Einmal verifiziert = auf allen Bot-Servern verifiziert |
| **4 Sprachen** | Deutsch, English, Español, Français |
| **Auto-Aktionen** | Auto-Ban (Scam/NSFW-Links), Auto-Review (verdächtige Profile) |
| **PostgreSQL** | Produktionsreife Datenbank mit vollem JSONB-Support |
| **Slash Commands** | `/setup`, `/scan`, `/verifystatus`, `/unverify` |

---

## 📁 Projektstruktur

```
discord-verify-bot/
├── src/
│   ├── index.js                   # Bot-Einstiegspunkt + DB-Init
│   ├── deploy-commands.js         # Slash Commands registrieren
│   ├── commands/
│   │   ├── setup.js               # Server konfigurieren
│   │   ├── scan.js                # Nutzer manuell scannen (+ Invite-Details)
│   │   ├── verifystatus.js        # Verifikationsstatus prüfen
│   │   └── unverify.js            # Verifizierung aufheben
│   ├── handlers/
│   │   ├── guildMemberAdd.js      # Neuer Nutzer → Scan + CAPTCHA-DM
│   │   └── interactionCreate.js   # Buttons, Modals, Slash Commands
│   ├── services/
│   │   ├── database.js            # PostgreSQL (async Pool)
│   │   ├── captcha.js             # CAPTCHA-Generierung (Canvas)
│   │   ├── profileScanner.js      # Profil-Analyse, Invite-Scan, VirusTotal
│   │   └── teamAlert.js           # Components v2 Team-Alerts
│   └── locales/
│       └── index.js               # DE / EN / ES / FR Strings
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Installation

### 1. Voraussetzungen

- **Node.js v18+**
- **PostgreSQL 14+** (lokal, Docker, Supabase, Railway, Render, …)

### 2. Dependencies installieren

```bash
cd discord-verify-bot
npm install
```

> ⚠️ `canvas` benötigt native Build-Tools:
> - **Ubuntu/Debian:** `sudo apt install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`
> - **macOS:** `brew install pkg-config cairo pango libpng jpeg giflib librsvg`
> - **Windows:** Siehe [node-canvas Wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

### 3. PostgreSQL vorbereiten

```sql
-- Als postgres-Superuser:
CREATE DATABASE verifybot;
CREATE USER verifybot_user WITH PASSWORD 'sicheres_passwort';
GRANT ALL PRIVILEGES ON DATABASE verifybot TO verifybot_user;
```

> Die Tabellen werden beim Bot-Start **automatisch** per `initDb()` angelegt — kein manuelles Schema-Setup nötig.

### 4. Discord Bot erstellen

1. [Discord Developer Portal](https://discord.com/developers/applications) öffnen
2. **New Application** → Name eingeben
3. Tab **Bot** → **Reset Token** → Token kopieren
4. Unter **Privileged Gateway Intents** aktivieren:
   - ✅ `SERVER MEMBERS INTENT`
   - ✅ `PRESENCE INTENT`
5. Tab **OAuth2 → URL Generator** → Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Manage Roles`, `Kick Members`, `Ban Members`, `Send Messages`, `Read Message History`
6. Einladungslink öffnen und Bot zum Server einladen

### 5. `.env` Datei erstellen

```bash
cp .env.example .env
```

In `.env` ausfüllen:

```env
DISCORD_TOKEN=dein_bot_token
CLIENT_ID=deine_application_id

# Lokales PostgreSQL
DATABASE_URL=postgresql://verifybot_user:sicheres_passwort@localhost:5432/verifybot
DATABASE_SSL=false

# Hosted PostgreSQL (z.B. Supabase, Railway, Render)
# DATABASE_URL=postgresql://user:pass@db.example.com:5432/verifybot
# DATABASE_SSL=true

# Optional aber empfohlen:
VIRUSTOTAL_API_KEY=dein_virustotal_key
```

> VirusTotal API Key kostenlos: https://www.virustotal.com/gui/my-apikey (kostenlos: 4 Req/min)

### 6. Slash Commands deployen

```bash
npm run deploy
```

### 7. Bot starten

```bash
npm start
```

Beim ersten Start werden alle PostgreSQL-Tabellen automatisch erstellt.

---

## ⚙️ Server-Konfiguration

Auf dem Discord-Server ausführen:

```
/setup verified_role:@Verified team_channel:#mod-alerts language:Deutsch
```

**Alle Optionen:**

| Option | Beschreibung | Standard |
|---|---|---|
| `verified_role` | Rolle nach Verifizierung *(Pflicht)* | — |
| `team_channel` | Kanal für Moderationsalarme *(Pflicht)* | — |
| `log_channel` | Optionaler Log-Kanal | — |
| `language` | Bot-Sprache (de/en/es/fr) | `de` |
| `min_account_days` | Mindest-Account-Alter in Tagen | `30` |
| `min_age` | Mindestalter in der Bio | `18` |
| `auto_ban_scam` | Scam/NSFW-Links automatisch bannen | `true` |
| `timeout_minutes` | Verifikations-Timeout | `10` |

---

## 🔄 Verifikationsablauf

```
Nutzer joint Server
       │
       ▼
  Profil-Scan
  ┌──────────────────────────────────────────┐
  │ • Account-Alter prüfen                   │
  │ • Username/Displayname auf Patterns      │
  │ • Bio: Altersangabe extrahieren          │
  │ • Bio: Scam-Text-Patterns                │
  │ • Bio/Status: Discord-Einladungslinks    │
  │   → Serveralter, Memberzahl, NSFW-Flag  │
  │   → Verdächtiger Servername             │
  │ • Externe URLs → VirusTotal             │
  │ • Avatar vorhanden?                      │
  └──────────────────────────────────────────┘
       │
       ├──[Scam-/NSFW-Link + auto_ban=true]──► Auto-BAN 🔨
       │
       ├──[Risiko ≥ 50 / Minderjährig]────────► Team-Alert (Components v2)
       │                                         + DM-CAPTCHA
       └──[Normal]─────────────────────────────► DM-CAPTCHA
                                                      │
                                     ┌────────────────┼────────────┐
                                     │                │            │
                                [Richtig]         [3× falsch]  [Timeout]
                                     │                │            │
                           ┌─────────┤             Kick        Cleanup
                           │         │
                     [Kein Risiko] [Risiko]
                           │         │
                     Auto-Rolle   Team prüft
                     hinzufügen   manuell
```

---

## 🔗 Discord-Einladungslink-Analyse

Wenn ein Nutzer in seiner Bio oder seinem Status einen Discord-Einladungslink hat, analysiert der Bot diesen automatisch **ohne dem Server beizutreten** — rein über die öffentliche Discord-Invite-API:

| Geprüftes Kriterium | Risiko-Erhöhung |
|---|---|
| Bekannte Scam-Invite-Codes (Blacklist) | +80 |
| NSFW-Server (Discord-Flag) | +35 → Scam-Link-Behandlung |
| Verdächtiger Servername (Regex) | +40 |
| Server jünger als 7 Tage | +30 |
| Server jünger als 30 Tage | +10 |
| Weniger als 5 Mitglieder | +20 |
| Kein Icon + keine Beschreibung | +10 |
| Ungültiger/abgelaufener Invite | +15 |

Im Team-Alert werden alle gefundenen Invites mit Servername, Alter, Mitgliederzahl und Flags übersichtlich aufgelistet.

Um bekannte Scam-Server-Codes manuell zu blacklisten, einfach in `profileScanner.js` ergänzen:

```js
const KNOWN_BAD_INVITE_CODES = new Set([
  'abc123',   // Scam-Server XYZ
  'xyz456',   // Bekannter Nitro-Scam
]);
```

---

## 🗃️ Datenbank (PostgreSQL)

Tabellen werden automatisch erstellt:

| Tabelle | Inhalt |
|---|---|
| `verified_users` | Global verifizierte Nutzer (user_id, Zeitstempel, Methode) |
| `server_configs` | Pro-Server-Konfiguration |
| `pending_verifications` | Laufende Verifikationen (CAPTCHA, Flags als JSONB, Risiko) |
| `audit_log` | Vollständiges Aktionsprotokoll mit Moderator-Referenz |

### Hosting-Optionen

| Anbieter | Kostenlos? | SSL | Hinweis |
|---|---|---|---|
| **Supabase** | ✅ (500 MB) | Pflicht | `DATABASE_SSL=true` |
| **Railway** | ✅ (500 MB) | Pflicht | `DATABASE_SSL=true` |
| **Render** | ✅ (90 Tage) | Pflicht | `DATABASE_SSL=true` |
| **Neon** | ✅ (3 GB) | Pflicht | `DATABASE_SSL=true` |
| **Lokal** | ✅ | Nein | `DATABASE_SSL=false` |

---

## 🛡️ Slash Commands

| Command | Berechtigung | Beschreibung |
|---|---|---|
| `/setup` | Administrator | Bot konfigurieren |
| `/scan @user` | Moderator | Profil manuell scannen (inkl. Invite-Analyse) |
| `/verifystatus [@user]` | Moderator | Verifikationsstatus prüfen |
| `/unverify @user` | Administrator | Globale Verifizierung aufheben |

---

## 🌐 Sprachen

Nutzer können beim Verifikations-DM die Sprache selbst wählen. Das CAPTCHA wird neu generiert.

🇩🇪 Deutsch · 🇬🇧 English · 🇪🇸 Español · 🇫🇷 Français

---

## 🔧 Erweiterungsmöglichkeiten

- **Anthropic Claude API**: Bio-Analyse mit KI (ersetze Regex-Patterns in `profileScanner.js` durch einen API-Call)
- **Invite-Blacklist-Sync**: Automatischer Abgleich mit Community-geführten Scam-Server-Listen
- **Web-Dashboard**: Express.js Admin-Interface für Audit-Log und Konfiguration
- **Webhook-Logging**: Strukturierte Logs in externen Dienst (Datadog, Grafana, etc.)
- **Custom CAPTCHA**: Math-CAPTCHA, Bilderauswahl, Slider, etc.
