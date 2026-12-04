# 📘 FlakeVerify — Enterprise Security & Moderation Suite (basics.md)

Diese Dokumentation bietet einen vollständigen Überblick über das Verifizierungs- und Schutzsystem **FlakeVerify** (Discord Verification & Moderation Suite), seine Architektur, Kernkomponenten, Funktionen, Datenmodelle, Algorithmen und dynamischen Assets.

---

## 1. Systemübersicht & Core-Architektur

**FlakeVerify** ist ein All-in-One Discord-Sicherheits- und Moderationssystem. Es vereint automatisierte Beitrittsverifizierung (DM-CAPTCHA mit Canvas), Profil- und Status-Scanning, automatische Link-Löschung für Nicht-Admins, Anti-Spam- und Anti-Raid-Abwehr, automatisierte Moderation (Timeouts, Kicks, Bans, Softbans), Echtzeit-Inhaltsfilterung (Hate Speech, Rassismus, Sexismus, Bedrohungen), Datei-Scanning via VirusTotal, einen integrierten KI-Regelassistenten (`/askrules`), ein flexibles Premium-Framework und eine Werbe-Engine.

Die Benutzeroberfläche nutzt die moderne **Discord Components V2** Architektur mit nativen Sektionen (`Section`), Textfeldern (`TextDisplay`), Trennern (`Separator`) und Inline-Accessory-Buttons (Grün/Rot) für pro Server individuelle Einstellungen.

### 1.1 Tech-Stack & Abhängigkeiten

| Paket | Version | Verwendungszweck |
|---|---|---|
| **Node.js** | `>= 18.0.0` | Server-Laufzeitumgebung |
| **discord.js** | `^14.15.3` | Discord API SDK (Gateway, REST, Components v2, Builder) |
| **@napi-rs/canvas** | `^1.0.9` | Vorab kompilierte, hochperformante Rust-basierte Canvas 2D Engine (keine C++ Build-Tools nötig) |
| **pg** | `^8.12.0` | PostgreSQL-Client mit Connection-Pooling |
| **axios** | `^1.7.2` | HTTP-Client für VirusTotal API, Gemini/OpenAI API und Discord Invite API |
| **node-cron** | `^3.0.3` | Hintergrund-Scheduler für minütliche Verifizierungs-Timeouts |
| **dotenv** | `^16.4.5` | Laden von Umgebungsvariablen aus `.env` |

### 1.2 Projektstruktur

```
FlakeVerify/
├── .env                       # Lokale Umgebungsvariablen (Token, DB-URI, API-Keys)
├── .env.example               # Vorlage für Umgebungsvariablen inkl. Intents-Hinweis
├── package.json               # Node-Abhängigkeiten und Skripte
├── README.md                  # Projekt-Readme und Schnellstartanleitung
├── basics.md                  # Vollständige Core- und Funktionsdokumentation
└── src/
    ├── index.js               # App-Einstiegspunkt, Gateway-Events, Cron-Cleanup, DB-Start
    ├── deploy-commands.js     # Registrierung globaler Slash Commands via Discord REST API
    ├── utils/
    │   └── componentsV2.js    # Spec-konformer Discord Components V2 Builder (Container, Section, Inline-Buttons)
    ├── commands/              # Slash Command Definitionen & Logik
    │   ├── setup.js           # Server-Grundeinrichtung (/setup)
    │   ├── settings.js        # Interaktives Components-V2-Einstellungsmenü (/settings)
    │   ├── scan.js            # Manueller Profil- & Status-Scan eines Nutzers (/scan)
    │   ├── scanfile.js        # Manuelle VirusTotal-Dateiüberprüfung (/scanfile)
    │   ├── scanfileContext.js # Kontextmenü: Datei scannen (Rechtsklick)
    │   ├── scanlink.js        # Manuelle VirusTotal-Link- & Einladungsprüfung (/scanlink)
    │   ├── scanlinkContext.js # Kontextmenü: Link scannen (Rechtsklick)
    │   ├── askrules.js        # KI-Regel-Assistent für Serverregeln (/askrules)
    │   ├── ai.js              # 3-Stufen KI-Assistent (/ai)
    │   ├── premium.js         # Premium-Status & Feature-Übersicht (/premium)
    │   ├── verifystatus.js    # Verifikationsstatus prüfen (/verifystatus)
    │   └── unverify.js        # Globale Deverifizierung (/unverify)
    ├── handlers/              # Event-Handler für Discord-Gateway
    │   ├── guildMemberAdd.js  # Reagiert auf Server-Beitritte (Anti-Raid, Scan, DM-CAPTCHA)
    │   ├── messageCreate.js   # Reagiert auf Nachrichten (Auto-Link-Delete, Anti-Spam, Toxic-Filter, File-Scan)
    │   └── interactionCreate.js # Reagiert auf Slash Commands, Settings-Toggles, Modals & Mod-Buttons
    ├── services/              # Core-System-Services & Logik
    │   ├── database.js        # PostgreSQL-Pool, Non-Destructive Migrations & CRUD
    │   ├── captcha.js         # Canvas-Rendering & Rauschgenerierung (@napi-rs/canvas)
    │   ├── profileScanner.js  # Status-, Invite-, URL- und Name-Heuristiken (kein Bio-Dependency)
    │   ├── moderationService.js # Automatisierte Timeouts, Kicks, Bans und Softbans
    │   ├── antiSpam.js        # Sliding-Window Spam- & Duplikaterkennung
    │   ├── antiRaid.js        # Beitritts-Wellen-Erkennung, Lockdown & Massen-Kick
    │   ├── messageFilter.js   # Inhaltsfilter für Rassismus, Sexismus, Drohungen, Doxxing
    │   ├── fileScanner.js     # SHA-256 Hash-Prüfung via VirusTotal API
    │   ├── linkScanner.js     # URL- & Einladungs-Sicherheitscheck via VirusTotal & Discord API
    │   ├── aiService.js       # Pluggable KI-Integration (Gemini / OpenAI) für Regeln & Moderation
    │   ├── premium.js         # Feature-Flags & Tier-Berechtigungen (FREE, PREMIUM, ENTERPRISE)
    │   ├── adService.js       # Dezent rotierende Werbe- & Sponsorenzeilen unter Befehlsantworten
    │   └── teamAlert.js       # Components v2 Moderations-Alerts & Freigabe-Buttons
    └── locales/
        └── index.js           # Lokalisierte Strings (DE, EN, ES, FR)
```

### 1.3 Discord Privileged Gateway Intents

Im Discord Developer Portal müssen unter **Bot -> Privileged Gateway Intents** alle 3 Schalter aktiviert sein:
1. **`SERVER MEMBERS INTENT`**: Für Beitritts-Erfassung (`guildMemberAdd`), Rollenvergabe, Kick und Bann.
2. **`PRESENCE INTENT`**: Für das Auslesen von Custom Status und Aktivitäten (Erkennung von Scam-Links).
3. **`MESSAGE CONTENT INTENT`**: Zwingend erforderlich für die Auto-Link-Löschung, Anti-Spam, Toxizitätsfilter und Dateianhang-Prüfung.

---

## 2. Core-Workflows & Schutzmechanismen

### 2.1 Beitrittsprozess (`guildMemberAdd.js`)

```
               [Nutzer tritt Server bei]
                          │
                   Ist Nutzer ein Bot?
                   ├── Ja ──► Abbruch
                   └── Nein
                          │
                [0. Anti-Raid Prüfung]
            (Gibt es aktuell einen Lockdown?)
                   ├── Ja ──► Auto-Kick (Raid-Schutz)
                   └── Nein
                          │
          Bereits global verifiziert? (db.isVerified)
                   ├── Ja ──► Rolle sofort vergeben
                   │          Audit-Log: auto_verified_returning
                   └── Nein
                          │
                    [Profil-Scan]
         (Alter, Avatar, Name, Custom Status, Invites)
                          │
     ┌────────────────────┼─────────────────────────┐
     ▼                    ▼                         ▼
Auto-Ban?           Risiko >= 50              Normal / Geringes
(Scam/NSFW-Links     (Review nötig)            Risiko
+ auto_ban_scam)          │                         │
     │                    │                         │
     ▼                    ▼                         ▼
Auto-Ban ausführen   Team-Alert senden         CAPTCHA aktiviert?
Audit-Log: ban       Audit-Log: review         ├── Nein ──► Rolle sofort
User benachrichtigen DM mit Review-Info        └── Ja   ──► DM-CAPTCHA senden
                      + DM mit CAPTCHA
```

### 2.2 Nachrichtenüberwachung (`messageCreate.js`)

Jede gesendete Nachricht eines Nutzers durchläuft folgende Sicherheitsstufen:

1. **Bot- & DM-Check**: Bot-Nachrichten und private Nachrichten werden ignoriert.
2. **Auto-Link-Löschung (`auto_delete_links`)**:
   - Wenn aktiviert und der Verfasser **kein Administrator / Moderator** ist:
   - Prüfung auf URLs (`http://`, `https://`) oder Discord-Invites (`discord.gg/`).
   - Wird ein Link gefunden: Nachricht wird sofort gelöscht, temporäre Verwarnung im Kanal gepostet, Audit-Log geschrieben und Team informiert.
3. **Anti-Spam-Prüfung (`anti_spam`)**:
   - Erkennt Nachrichtenfluten (> 5 Nachrichten in 5 Sekunden) oder Duplikat-Spam (> 3 identische Nachrichten).
   - Bei Verstoß: Löscht Spam-Nachrichten, verhängt 5-Minuten-Timeout via `moderationService.timeoutMember`.
4. **Toxizitäts- & Hassfilter (`filter_toxic_messages`)**:
   - Prüft Inhalt auf Rassismus, Hate Speech, Sexismus, Gewaltandrohungen, KYS, Doxxing und bekannte IP-Logger (Grabify etc.).
   - Bei Treffer: Sofortige Löschung, 10-Minuten-Timeout, Audit-Log und Log-Kanal-Meldung.
5. **Datei-Scan via VirusTotal (`file_scan`)**:
   - Berechnet SHA-256 Hash aller Dateianhänge.
   - Prüft Hash bei VirusTotal v3 API.
   - Bei Schaddatei: Löscht Nachricht, verhängt Bann oder Timeout, warnt Moderatoren mit Link zum VT-Bericht.

---

## 3. Features & Neuerungen

### 3.1 Components V2 Settingsmenü (`/settings`)

- **Befehl**: `/settings` (erfordert `Administrator`-Rechte).
- **Layout**: Erstellt über `src/utils/componentsV2.js` unter Einhaltung des Discord Components V2 Standards (`Container` Typ 17, `Section` Typ 9, `TextDisplay` Typ 10, `Separator` Typ 14, `flags: [1 << 15]`).
- **Inline-Buttons**: Die Schaltflächen befinden sich **nicht** als Button-Reihe am Ende, sondern als `accessory` **direkt rechts hinter jeder einzelnen Einstellung**:
  - **Aktiviert**: Grüner Button (`ButtonStyle.Success`, Label: `AN 🟢`)
  - **Deaktiviert**: Roter Button (`ButtonStyle.Danger`, Label: `AUS 🔴`)
- **Echtzeit-Umschaltung**: Ein Klick toggelt die Einstellung in PostgreSQL und aktualisiert das Menü live, ohne neue Nachrichten zu spammen.

#### Konfigurierbare Module im Menü:

1. `enable_captcha`: Beitritts-CAPTCHA per DM
2. `auto_delete_links`: Automatische Link-Löschung für Nicht-Admins
3. `anti_spam`: Anti-Spam-Schutz & Auto-Timeout
4. `anti_raid`: Anti-Raid-System & Join-Spike-Erkennung
5. `auto_ban_scam`: Auto-Bann bei bösartigen Links & Malware
6. `filter_toxic_messages`: Filter für Hassrede, Rassismus, Sexismus & Bedrohungen
7. `file_scan`: VirusTotal-Virenprüfung von Anhängen
8. `ai_moderation`: KI-Kontextanalyse & Regelassistent
9. `show_ads`: Anzeige dezenter Partner-/Sponsoren-Footer

---

### 3.2 Korrektur: Profil-Bio Scan

- **Problemursache**: Die offizielle Discord Bot API stellt für Bot-Accounts unter keinen Umständen das Nutzer-Bio (`user.bio` / `about_me`) bereit. Code, der versucht, `user.fetch(true)` und `user.bio` abzufragen, lief ins Leere.
- **Korrektur**: Die tote Bio-Abhängigkeit wurde vollständig entfernt. Der Scanner konzentriert sich nun auf reale, bot-zugängliche Eigenschaften:
  - **Account-Alter**: Exakte Erstellungszeit aus Snowflake ($<1$ Tag: +40, $<30$ Tage: +20).
  - **Avatar**: Prüfung auf Standard-Avatar (+10).
  - **Nutzernamen**: Erkennung von Nitro-, Staff-, Mod- und Support-Impersonation (+30).
  - **Custom Status & Aktivitäten**: Bot-lesbar via `GuildPresences`! Hier werden von Spambots regelmäßig Nitro-Links, Scam-Invites und illegale URLs platziert.
  - **Discord-Invite-Analyse**: Tiefenprüfung gefundener Serverlinks (Serveralter, Membercount, NSFW).

---

### 3.3 Automatisierte Moderation (`moderationService.js`)

Zentralisiert alle Disziplinarmaßnahmen und sorgt für einheitliches Logging:

- **Timeout**: `timeoutMember(member, durationMs, reason, moderatorId)`
- **Kick**: `kickMember(member, reason, moderatorId)`
- **Bann**: `banMember(guild, userId, reason, moderatorId, deleteMessageSeconds)`
- **Softban**: `softBanMember(guild, userId, reason, moderatorId)`
  - Bannt den Nutzer mit `deleteMessageSeconds = 7 Tage` zur sofortigen Säuberung aller Spamnachrichten und entbannt ihn unmittelbar danach wieder.

---

### 3.4 Anti-Raid System (`antiRaid.js`)

- Misst Beitritte in einem rollierenden Zeitfenster (z. B. $\ge 8$ Joins in 10 Sekunden).
- Triggert einen **5-minütigen Lockdown-Modus**.
- Sendet einen Team-Alert in den Moderationskanal mit zwei Aktions-Buttons:
  - `raid_kick_all:<guildId>`: Kickt alle erfassten Raid-Teilnehmer mit einem Klick.
  - `raid_lift:<guildId>`: Hebt den Lockdown-Modus sofort wieder auf.

---

### 3.5 KI-Unterstützung & Stufenweises Assistenz-System (`aiService.js` / `/ai`)

- **Provider & Kostenloses Modell**: Nutzt standardmäßig **Z.AI** (`AI_PROVIDER=zai`, Endpunkt: `https://api.z.ai/api/paas/v4/chat/completions`) mit den **100 % kostenlosen Modellen** `glm-4.5-flash`, `glm-4.7-flash` und `glm-4.6v-flash` (automatisches Failover bei temporärer Auslastung eines Modells sowie deaktiviertem Reasoning-Overhead `thinking: { type: 'disabled' }` für Antwortzeiten unter 1 Sekunde).
- **Befehl**: `/ai [rules | server | chat]` (sowie `/askrules` Shortcut; geschützt hinter Premium SKU `1551618168630542479`).
- **3 Stufen mit ansteigenden Voraussetzungen**:
  1. **Stufe 1 (`/ai rules`)**: Offene Regelauskunft für alle Mitglieder (20s Cooldown).
  2. **Stufe 2 (`/ai server`)**: Server-Guide & FAQ (Kanäle, Themen, Rollen, Events). Erfordert **Verifizierung** und **Account-Alter $\ge 7$ Tage**.
  3. **Stufe 3 (`/ai chat`)**: Freier Konversations-, Brainstorming- und Programmier-Chat. Höchste Stufe: Erfordert **Verifizierung**, **Account-Alter $\ge 30$ Tage** und unterliegt einem täglichen Kontingent (5 Prompts/Tag für Standard-Nutzer). Unbegrenzt für Booster, Moderatoren und Server mit `PREMIUM`-Status.
- **Mehrsprachigkeit**: Die KI erkennt automatisch die Sprache des Nutzers und antwortet in derselben Sprache (DE, EN, ES, FR).

---

### 3.6 Erweiterter Datei-Scan vor dem Download (`scanfile.js` / `scanfileContext.js`)

Dateien, die von Nutzern im Chat gesendet wurden, können vor dem Herunterladen auf 3 Wegen sicher auf Viren geprüft werden:
1. **Nachrichten-Kontextmenü (Apps)**: Rechtsklick (oder langes Drücken am Handy) auf die Nachricht mit der Datei ➔ **Apps ➔ Scan File (VirusTotal)**.
2. **Direkte Antwort im Chat**: Auf die Nachricht mit der Datei antworten und `/scanfile` oder `!scanfile` schreiben.
3. **Slash Command**: `/scanfile` (sucht automatisch nach der letzten Datei im Kanal) oder `/scanfile message: [Link/ID]`.

---

### 3.7 Erweiterter Link- & Einladungs-Scan vor dem Anklicken (`scanlink.js` / `scanlinkContext.js`)

Links und Discord-Server-Einladungen, die von Nutzern im Chat gepostet wurden, können **vor dem Anklicken** auf 4 intuitive Arten auf Phishing, Malware und betrügerische Server überprüft werden:
1. **Nachrichten-Kontextmenü (Apps)**: Rechtsklick (oder langes Drücken am Handy) auf die Nachricht mit dem Link ➔ **Apps ➔ Scan Link (VirusTotal)**.
2. **Direkte Antwort im Chat**: Auf die Nachricht mit dem Link antworten und `!scanlink`, `/scanlink` oder `.scanlink` schreiben. (*Hinweis: Wenn ein Nutzer aus Versehen `!scanfile` antwortet, erkennt das System intelligent den vorhandenen Link und führt automatisch den Link-Scan aus!*)
3. **Slash Command**: `/scanlink` (sucht automatisch nach dem letzten Link im Kanal) oder `/scanlink message: [Link/ID]` oder `/scanlink url: [URL]`.
4. **Discord-Einladungs-Tiefenprüfung**: Erkennt Einladungen (`discord.gg/...`), ermittelt live Server-Alter, Mitgliederzahlen, Online-Status, NSFW-Kennzeichnung und vergleicht mit bekannten Scam-Serverlisten.
5. **Weiterleitungs-Erkennung (Redirect Unmasking)**: Erkennt URL-Shortener (z. B. bit.ly, tinyurl) und zeigt das tatsächliche Endziel an.

---

### 3.8 Premium-Architektur & Discord App Monetization (`premium.js` / `/premium`)

- Vollständig mit der nativen **Discord App Monetization API** verknüpft (**SKU ID:** `1551618168630542479`, konfigurierbar via `PREMIUM_SKU_ID` in `.env`).
- **Echtzeit-Entitlement-Synchronisation**:
  - Prüft `interaction.entitlements`, `client.application.entitlements` (mit 5-Minuten-In-Memory-Cache) sowie die Gateway-Events `entitlementCreate`, `entitlementUpdate` und `entitlementDelete` in `src/index.js`.
  - Synchronisiert aktive Abonnements automatisch in die PostgreSQL-Tabelle `server_configs`.
- **Nativer Discord Kauf-/Upgrade-Button**:
  - Nutzt `ButtonStyle.Premium` (`style: 6`) mit `.setSKUId('1551618168630542479')` direkt im `/settings`-Dashboard, unter `/premium` sowie bei gesperrten Befehlen (`/ai`, `/askrules`, gesperrte Settings-Toggles).
- **Geschützte Premium-Features (`FEATURES`)**:
  - `AI_MODERATION`: KI-Unterstützung (`/ai` & `/askrules`) sowie der `ai_moderation`-Schalter in `/settings`.
  - `AUTOMATIC_FILE_SCAN`: Automatischer Hintergrund-Virenscan jeder hochgeladenen Datei in `messageCreate.js` sowie der `file_scan`-Schalter in `/settings` (manuelle Scans via `/scanfile` und `/scanlink` bleiben weiterhin frei nutzbar).
  - `ADVANCED_ANTI_RAID`: Automatischer Anti-Raid-Schutz & Lockdown in `guildMemberAdd.js` sowie der `anti_raid`-Schalter in `/settings`.
  - `NO_ADS`: Werbefreiheit (das Deaktivieren von `show_ads` in `/settings` erfordert Premium).

---

### 3.9 Werbesystem (`adService.js`)

- Hängt dezente Sponsoren- oder Partnerzeilen unter Befehlsantworten an.
- Auf kostenlosen Servern (`FREE`) sind Werbehinweise dauerhaft aktiv; mit aktivem Premium-Abonnement (`FEATURES.NO_ADS`, SKU `1551618168630542479`) werden Werbeeinblendungen standardmäßig ausgeblendet bzw. lassen sich in `/settings` steuern.

---

## 4. Vollständige Befehlsübersicht (Commands)

| Command | Typ | Berechtigung | Optionen | Funktion |
|---|---|---|---|---|
| `/setup` | Slash | `Administrator` | keine | Interaktives Components-V2-Setup-Dashboard mit Modal-Popups zur Live-Konfiguration. |
| `/settings` | Slash | `Administrator` | keine | Interaktives Components-V2-Sicherheitsmenü mit Echtzeit-Toggles (Grün/Rot). |
| `/ai` | Slash | Jeder | `rules`, `server`, `chat` | 3-stufiger KI-Assistent mit ansteigenden Voraussetzungen. |
| `/scanfile` | Slash | `ModerateMembers` | `message`, `file` | Prüft Dateien im Chat (via Link, Upload oder letzte Datei im Kanal). |
| `Scan File (VirusTotal)` | Kontextmenü | `ModerateMembers` | Zielnachricht | 1-Klick-Rechtsklick-Prüfung von Chat-Dateien vor dem Download. |
| `/scanlink` | Slash | `ModerateMembers` | `url`, `message` | Prüft gepostete Links oder Discord-Einladungen vor dem Anklicken. |
| `Scan Link (VirusTotal)` | Kontextmenü | `ModerateMembers` | Zielnachricht | 1-Klick-Rechtsklick-Prüfung von Links und Einladungen in Nachrichten. |
| `/scan` | Slash | `ModerateMembers` | `user` *(Pflicht)* | Manuelle Tiefenprüfung des Profils und Status eines Nutzers. |
| `/askrules` | Slash | Jeder | `question` *(Pflicht)* | Direkter Shortcut zu `/ai rules`. |
| `/premium` | Slash | Jeder | keine | Zeigt Plan-Status, Gültigkeit und Premium-Funktionen an. |
| `/verifystatus` | Slash | `ModerateMembers` | `user` *(Optional)* | Prüft globalen Status, offene CAPTCHAs und Fehlversuche. |
| `/unverify` | Slash | `Administrator` | `user` *(Pflicht)* | Hebt globale Verifizierung auf und entzieht Rollen. |

---

## 5. Datenbank-Schema (`server_configs`)

Die Tabelle `server_configs` speichert alle serverspezifischen Einstellungen:

| Spalte | Typ | Standard | Beschreibung |
|---|---|---|---|
| `guild_id` | `TEXT PRIMARY KEY` | — | Discord Server ID |
| `verified_role_id` | `TEXT` | `NULL` | Rollen-ID für Verifizierte |
| `team_channel_id` | `TEXT` | `NULL` | Kanal für Moderationsalarme |
| `log_channel_id` | `TEXT` | `NULL` | Optionaler Kanal für Moderations-Logs |
| `language` | `TEXT` | `'de'` | Sprache (`de`, `en`, `es`, `fr`) |
| `min_account_days` | `INTEGER` | `30` | Mindestalter des Accounts in Tagen |
| `timeout_minutes` | `INTEGER` | `10` | Verifizierungszeitlimit in Minuten |
| `enable_captcha` | `BOOLEAN` | `TRUE` | Beitritts-CAPTCHA per DM anfordern |
| `auto_delete_links` | `BOOLEAN` | `FALSE` | Links von Nicht-Admins automatisch löschen |
| `anti_spam` | `BOOLEAN` | `TRUE` | Anti-Spam-Erkennung & Auto-Timeout |
| `anti_raid` | `BOOLEAN` | `TRUE` | Anti-Raid-Schutz & Lockdown |
| `filter_toxic_messages` | `BOOLEAN` | `TRUE` | Toxische Inhalte & Beleidigungen filtern |
| `file_scan` | `BOOLEAN` | `TRUE` | Dateianhänge via VirusTotal scannen |
| `ai_moderation` | `BOOLEAN` | `FALSE` | KI-gestützte Moderation & Regelprüfung |
| `auto_ban_scam` | `BOOLEAN` | `TRUE` | Auto-Bann bei bösartigen Links/Malware |
| `show_ads` | `BOOLEAN` | `TRUE` | Sponsoren-Footer unter Befehlsantworten |
| `premium_tier` | `TEXT` | `'FREE'` | Aktueller Server-Rang (`FREE`, `PREMIUM`, `ENTERPRISE`) |
| `premium_expires_at` | `BIGINT` | `NULL` | Ablaufdatum des Premium-Abonnements |
| `rules_text` | `TEXT` | `NULL` | Serverregeln als Textbasis für den KI-Assistenten |
