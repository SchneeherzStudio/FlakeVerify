// src/locales/index.js

const locales = {
  // ═══════════════════════════════════════════════════════════════════════════
  // 🇩🇪 DEUTSCH (de)
  // ═══════════════════════════════════════════════════════════════════════════
  de: {
    // ── DM Verification & CAPTCHA ───────────────────────────────────────────
    verify_title: '🔐 Server-Verifizierung',
    verify_intro: (guild) => `Willkommen auf **${guild}**!\nUm Zugang zu erhalten, musst du dich verifizieren. Löse das folgende CAPTCHA:`,
    verify_instruction: 'Klicke unten auf den Button und gib den **Code** aus dem Bild ein:',
    verify_button: '✏️ Code eingeben',
    verify_timeout: '⏰ Die Verifizierung ist abgelaufen. Bitte trete dem Server erneut bei.',
    verify_success: '✅ Du wurdest erfolgreich verifiziert! Du hast nun Zugang zum Server.',
    verify_wrong: (left) => `❌ Falscher Code! Bitte gib den neuen Code unten ein. Noch **${left}** Versuch(e) übrig.`,
    verify_banned: '🚫 Du wurdest nach zu vielen fehlgeschlagenen Versuchen vom Server ausgeschlossen.',
    verify_modal_title: 'CAPTCHA eingeben',
    verify_modal_label: 'Gib den Code aus dem Bild ein',
    verify_modal_placeholder: 'z.B. X4K9P',
    review_needed: '⚠️ Dein Profil wurde zur **manuellen Überprüfung** markiert. Ein Teammitglied wird dich bald freischalten.',
    auto_ban_dm: (guild) => `🚫 Du wurdest automatisch von **${guild}** gebannt, da verdächtige Scam-Inhalte in deinem Profil erkannt wurden.`,
    not_your_verification: '❌ Dies ist nicht deine Verifizierung.',
    no_pending_verification: '⚠️ Keine offene Verifizierung gefunden. Bitte trete dem Server erneut bei.',
    invalid_session: '❌ Ungültige Sitzung.',
    already_verified: '✅ Du bist bereits für alle Server mit diesem Bot verifiziert!',

    // ── Team Alerts & Profile Flags ─────────────────────────────────────────
    team_alert_title: '🚨 Nutzer benötigt manuelle Verifizierung',
    team_join_info: '**Neuer Nutzer beigetreten**',
    team_account_age: (days) => `Account-Alter: **${days} Tage**`,
    team_created: 'Erstellt',
    team_risk_score: 'Risiko-Score',
    team_flags: 'Auffälligkeiten',
    team_invites_header: '**Discord-Einladungen in Bio/Status:**',
    team_invite_invalid: '❌ Ungültig/Abgelaufen',
    team_invite_age: (days) => `${days}T alt`,
    team_invite_members: (count) => `${count} Mitglieder`,
    team_approve: '✅ Verifizieren',
    team_ban: '🔨 Bannen',
    team_kick: '👢 Kicken',
    team_action_approve: (mod, user) => `✅ **${user}** wurde von ${mod} manuell verifiziert.`,
    team_action_ban: (mod, user) => `🔨 **${user}** wurde von ${mod} gebannt.`,
    team_action_kick: (mod, user) => `👢 **${user}** wurde von ${mod} gekickt.`,
    team_user_left: '❌ Nutzer ist nicht mehr auf dem Server.',
    flag_new_account: '⚠️ Sehr neuer Account',
    flag_suspicious_name: '⚠️ Verdächtiger Name/Username',
    flag_bio_age: (age) => `🔞 Altersangabe in Bio: ${age} Jahre (minderjährig)`,
    flag_scam_link: (url) => `🔗 Scam-Link erkannt: ${url}`,
    flag_suspicious_bio: '📝 Verdächtige Bio-Inhalte',
    flag_suspicious_status: '💬 Verdächtiger benutzerdefinierter Status',
    flag_suspicious_discord_invite: '📨 Verdächtige Discord-Einladung in Profil/Status',
    flag_no_avatar: '🖼️ Kein Profilbild',
    flag_default_avatar: '🖼️ Standard-Profilbild',
    flag_dm_closed: '📭 Direktnachrichten (DMs) geschlossen',

    // ── General / Permissions / Errors ──────────────────────────────────────
    lang_select: 'Sprache wählen',
    lang_selected: (lang) => `🌐 Sprache auf **${lang}** gesetzt.`,
    err_generic: '❌ Ein Fehler ist aufgetreten.',
    err_admin_only_setup: '❌ Nur Administratoren können das Setup bearbeiten.',
    err_admin_only_settings: '❌ Nur Administratoren können Server-Einstellungen ändern.',
    err_no_mod_perm: '❌ Keine Moderationsberechtigung.',
    err_no_kick_perm: '❌ Keine Berechtigung zum Kicken.',

    // ── /setup Dashboard & Modals ───────────────────────────────────────────
    setup: {
      done: '✅ Bot wurde für diesen Server konfiguriert.',
      container1_title: '# 🛠️ FlakeVerify Setup — 1. Rollen, Kanäle & Sprache\n*Klicke rechts hinter einer Einstellung auf den Button, um sie im Modal-Popup anzupassen.*',
      container2_title: '# ⚙️ Setup — 2. Grenzwerte & KI-Regelwerk',
      current_label: 'Aktuell',
      not_set_required: '❌ **Nicht festgelegt** *(Erforderlich)*',
      role_title: '🔐 Verifizierungs-Rolle',
      role_desc: 'Rolle, die nach erfolgreicher Verifizierung zugewiesen wird.',
      role_btn: '✏️ Rolle festlegen',
      team_title: '📢 Team- & Moderations-Kanal',
      team_desc: 'Kanal für Überprüfungsalarme, Raid-Warnungen und Freigaben.',
      team_btn: '📢 Kanal festlegen',
      log_title: '📋 Audit- & Moderations-Log',
      log_desc: 'Optionaler Kanal für detaillierte Moderations- und Link-Löschungsprotokolle.',
      log_none: '⚪ *Kein separater Log-Kanal (Optional)*',
      log_btn: '📋 Kanal anpassen',
      lang_title: '🌐 Standardsprache des Bots',
      lang_desc: 'Sprache für Server-Meldungen, Dashboards, Befehle und neue CAPTCHAs.',
      lang_btn: '🌐 Sprache ändern',
      age_title: '📅 Mindest-Account-Alter',
      age_desc: 'Accounts, die jünger sind, werden zur Team-Überprüfung markiert.',
      age_value: (days) => `**${days} Tage**`,
      age_btn: '📅 Alter ändern',
      timeout_title: '⏰ Verifizierungs-Timeout',
      timeout_desc: 'Zeitfenster in Minuten, in dem das CAPTCHA gelöst werden muss.',
      timeout_value: (mins) => `**${mins} Minuten**`,
      timeout_btn: '⏰ Zeit ändern',
      rules_title: '📜 Offizielle Server-Regeln',
      rules_desc: 'Textbasis für den KI-Regel-Assistenten (`/askrules` & `/ai rules`).',
      rules_none: '⚪ *Keine offiziellen Regeln hinterlegt (Optional)*',
      rules_btn: '📝 Regeln bearbeiten',
      status_ready: '✅ **Status:** Der Bot ist vollständig konfiguriert und einsatzbereit!\n💡 *Tipp: Verwende `/settings`, um Schutzmodule wie Anti-Spam oder Anti-Raid zu steuern.*',
      status_incomplete: '⚠️ **Status:** Unvollständig! Bitte hinterlege mindestens die **Verifizierungs-Rolle** und den **Team-Kanal**.',
      modal_role_title: 'Verifizierungs-Rolle wählen',
      modal_role_label: 'Rollen-Name, @Rolle oder Rollen-ID',
      modal_role_placeholder: 'z.B. Verified oder 123456789012345678',
      modal_team_title: 'Team- & Mod-Kanal wählen',
      modal_team_label: 'Kanal-Name, #Kanal oder Kanal-ID',
      modal_team_placeholder: 'z.B. mod-alerts oder 123456789012345678',
      modal_log_title: 'Log-Kanal anpassen',
      modal_log_label: 'Kanal-Name oder ID (leer = aus)',
      modal_log_placeholder: 'z.B. audit-log oder leer lassen',
      modal_lang_title: 'Standardsprache anpassen',
      modal_lang_label: 'Sprachcode: de, en, es oder fr',
      modal_lang_placeholder: 'de, en, es oder fr',
      modal_age_title: 'Mindest-Account-Alter',
      modal_age_label: 'Tage als Zahl (0-365)',
      modal_age_placeholder: 'z.B. 30',
      modal_timeout_title: 'Verifizierungs-Timeout',
      modal_timeout_label: 'Minuten als Zahl (1-60)',
      modal_timeout_placeholder: 'z.B. 10',
      modal_rules_title: 'Server-Regeln bearbeiten',
      modal_rules_label: 'Regeltext für KI-Assistent (/askrules)',
      modal_rules_placeholder: 'Trage hier die Regeln deines Servers ein...',
      err_role_not_found: (val) => `❌ Die Rolle "${val}" wurde nicht gefunden. Bitte überprüfe den Namen oder verwende die Rollen-ID.`,
      err_channel_not_found: (val) => `❌ Der Kanal "${val}" wurde nicht gefunden. Bitte überprüfe den Namen oder verwende die Kanal-ID.`,
      err_invalid_lang: '❌ Ungültige Sprache. Bitte gib `de`, `en`, `es` oder `fr` ein.',
      err_invalid_days: '❌ Bitte eine gültige Tagesanzahl zwischen 0 und 365 eingeben.',
      err_invalid_mins: '❌ Bitte eine Minutenzahl zwischen 1 und 60 eingeben.',
    },

    // ── /settings Dashboard ─────────────────────────────────────────────────
    settings: {
      page1_header: '# 🛡️ Einstellungen — Seite 1/2: Basis-Schutz & Filter\nGrundlegende Verifizierungs- und Moderationsmodule für deinen Server.\n*Nutze die Reiter unten, um zwischen Basis-Schutz, Premium-Modulen und der Kompaktansicht zu wechseln.*',
      page2_header: (active) => `# ⭐ Einstellungen — Seite 2/2: Premium, KI & Raid ${active ? '🟢' : '🔒'}\nErweiterte Sicherheitsmodule, KI-Assistent und Werbesteuerung.\n*Nutze die Reiter unten, um zwischen Basis-Schutz, Premium-Modulen und der Kompaktansicht zu wechseln.*`,
      group1_header: '# 🛡️ Gruppe 1: Basis-Schutz & Moderation\n*Klicke rechts neben einer Einstellung auf den Button, um sie direkt umzuschalten.*',
      group2_header: (active) => `# ⭐ Gruppe 2: Erweiterte Sicherheit, KI & Premium ${active ? '(Aktiv)' : ''}`,
      upgrade_title: '### ⭐ FlakeVerify Premium freischalten',
      upgrade_desc: 'Mit **Premium** schaltest du die **KI-Unterstützung**, den **automatischen VirusTotal Datei-Scan**, das **Anti-Raid System** sowie **Werbefreiheit** frei.',
      upgrade_desc_short: 'Schalte KI-Unterstützung, automatischen VirusTotal-Dateischutz, Anti-Raid & Werbefreiheit frei!',
      status_enabled: '*Aktueller Status: **Aktiviert***',
      status_disabled: '*Aktueller Status: **Deaktiviert***',
      status_locked_invert: '*Aktueller Status: **Aktiviert** (🔒 Deaktivieren erfordert Premium)*',
      status_locked: '*Aktueller Status: **Deaktiviert** (🔒 Erfordert Premium)*',
      btn_on: 'AN 🟢',
      btn_off: 'AUS 🔴',
      nav_page1: '🛡️ 1. Basis-Schutz (5)',
      nav_page2: '⭐ 2. Premium & KI (4)',
      nav_all: '📋 Kompakt (Alle)',
      items: {
        enable_captcha: {
          name: '🔐 Beitritts-CAPTCHA',
          desc: 'Erfordert das Lösen eines Bild-CAPTCHAs per Direktnachricht beim Beitreten.',
        },
        auto_delete_links: {
          name: '🚫 Auto-Link-Löschung',
          desc: 'Löscht URLs und Discord-Einladungen von Nicht-Administratoren automatisch.',
        },
        anti_spam: {
          name: '⚡ Anti-Spam Schutz',
          desc: 'Blockiert Nachrichtenfluten und wiederholte Duplikate mit automatischem Timeout.',
        },
        auto_ban_scam: {
          name: '🔨 Auto-Ban bei Scam',
          desc: 'Bannt Accounts mit bösartigen Links, Malware oder verifizierten Scam-Servern.',
        },
        filter_toxic_messages: {
          name: '💬 Toxizitäts- & Hassfilter',
          desc: 'Filtert Rassismus, Sexismus, Beleidigungen und Bedrohungen in Echtzeit.',
        },
        anti_raid: {
          name: '🛡️ Anti-Raid System ⭐ Premium',
          desc: 'Erkennt Massenbeitritts-Wellen und aktiviert temporären Server-Lockdown.',
        },
        file_scan: {
          name: '☣️ Automatischer Datei-Scan (VirusTotal) ⭐ Premium',
          desc: 'Prüft jeden hochgeladenen Dateianhang automatisch im Hintergrund auf Viren und Trojaner.',
        },
        ai_moderation: {
          name: '🤖 KI-Unterstützung (/ai & /askrules) ⭐ Premium',
          desc: 'Aktiviert den mehrstufigen KI-Assistenten, Regel-Support und kontextbezogene KI-Hilfe.',
        },
        show_ads: {
          name: '📢 Werbehinweise ⭐ Premium (Werbefreiheit)',
          desc: 'Ermöglicht dezente Partner- & Sponsoren-Footer unter Bot-Befehlen (Deaktivieren erfordert Premium).',
        },
      },
    },

    // ── /scan, /verifystatus, /unverify ─────────────────────────────────────
    scan: {
      user_not_found: '❌ Nutzer nicht gefunden.',
      title: (tag) => `🔍 Profil-Scan: ${tag}`,
      risk_score: 'Risiko-Score',
      auto_action: 'Auto-Aktion',
      globally_verified: 'Global verifiziert',
      flags: 'Auffälligkeiten',
      scam_urls: 'Scam-URLs',
      custom_status: 'Benutzerstatus',
      discord_invites: 'Discord-Einladungen',
      yes: '✅ Ja',
      no: '❌ Nein',
      none: 'Keine',
      none_ok: '✅ Keine',
      invalid_invite: '❌ Ungültig',
    },
    verifystatus: {
      title: (tag) => `🔐 Verifizierungsstatus: ${tag}`,
      global_verified: 'Global verifiziert',
      pending: 'Ausstehend',
      attempts: 'Versuche',
      yes: '✅ Ja',
      no: '❌ Nein',
      pending_yes: (score) => `⏳ Ja (Risiko: ${score})`,
      pending_no: 'Nein',
    },
    unverify: {
      success: (tag) => `✅ **${tag}** wurde erfolgreich de-verifiziert.`,
    },

    // ── /premium & Premium Gate ─────────────────────────────────────────────
    premium: {
      title: '⭐ FlakeVerify Premium Übersicht',
      desc_active: (tier) => `🎉 Dieser Server besitzt aktuell den Status **${tier}**!\nAlle erweiterten Sicherheits- und KI-Funktionen sind vollständig freigeschaltet.`,
      desc_free: 'Dieser Server nutzt aktuell den kostenlosen **FREE-Plan**.\nUpgrade auf **FlakeVerify Premium**, um alle gesperrten Sicherheits- und KI-Module freizuschalten!',
      field_plan: 'Aktueller Plan',
      field_expires: 'Gültig bis',
      field_status: 'Status',
      expires_unlimited: 'Unbegrenzt / Abo aktiv',
      status_active: '🟢 Aktiv',
      status_free: '🔒 Standard (Free)',
      features_title: '✨ Exklusive Premium-Features',
      features_list:
        '• **🤖 KI-Unterstützung & Moderation (`/ai` & `/askrules`)**\n' +
        '• **☣️ Automatischer VirusTotal Datei-Scan bei Uploads**\n' +
        '• **🛡️ Erweiterter Anti-Raid Schutz & Auto-Lockdown**\n' +
        '• **🚫 Werbefreiheit (Werbehinweise deaktivierbar)**\n' +
        '• **⚡ Unbegrenzte KI-Prompts & Priorisierte Verarbeitung**',
      gate_title: '⭐ FlakeVerify Premium erforderlich',
      gate_desc: (label) =>
        `Das Feature **${label}** ist exklusiv für **FlakeVerify Premium** Server verfügbar.\n\n` +
        `Schalte jetzt alle Premium-Sicherheitsmodule, die KI-Unterstützung, den automatischen VirusTotal-Dateischutz und Werbefreiheit direkt über Discord frei:`,
      feature_labels: {
        AI_MODERATION: '🤖 KI-Unterstützung & Regel-Assistent (/ai & /askrules)',
        AUTOMATIC_FILE_SCAN: '☣️ Automatischer VirusTotal Datei-Scan',
        ADVANCED_ANTI_RAID: '🛡️ Erweiterter Anti-Raid Schutz',
        NO_ADS: '🚫 Werbefreiheit (Werbehinweise deaktivieren)',
        CUSTOM_BRANDING: '🎨 Eigenes Branding',
        EXTENDED_AUDIT_LOG: '📋 Erweitertes Audit-Log',
      },
    },

    // ── /ai, /askrules & AI Service ─────────────────────────────────────────
    ai: {
      levels: {
        RULES: { name: 'Server-Regeln', desc: 'Auskunft über offizielle Server-Regeln für alle Mitglieder.' },
        SERVER: { name: 'Server-Assistent & FAQ', desc: 'Fragen zu Kanälen, Rollen, Themen und Events auf diesem Server.' },
        CHAT: { name: 'Freier KI-Chat', desc: 'Freies Chatten, Brainstorming und Konversation mit der KI.' },
      },
      invalid_level: 'Ungültiges KI-Level.',
      err_not_verified: (name) => `🔒 **Voraussetzung nicht erfüllt:** Für **${name}** musst du auf dem Server verifiziert sein. Bitte schließe die Verifizierung per DM ab.`,
      err_account_age: (name, reqDays, userDays) => `⏳ **Voraussetzung nicht erfüllt:** Für **${name}** muss dein Discord-Account mindestens **${reqDays} Tage alt** sein (dein Account: ${userDays} Tage).`,
      err_cooldown: (secs) => `⏱️ **Bitte warte kurz:** Du kannst diesen Befehl in **${secs} Sekunden** erneut verwenden.`,
      err_daily_limit: (limit, name) =>
        `🛑 **Tageslimit erreicht:** Du hast dein heutiges Kontingent von **${limit} Prompts** für *${name}* aufgebraucht.\n\n` +
        `💡 *Tipp: Server-Booster, Moderatoren und Server mit **Premium**-Plan haben unbegrenzten Zugriff auf alle KI-Funktionen.*`,
      quota_zero: '0 verbleibend',
      quota_unlimited: 'Unbegrenzt (VIP/Booster/Premium)',
      access_locked_title: (name) => `🔒 KI-Zugang (${name})`,
      requirement_footer: (desc) => `Voraussetzung: ${desc}`,
      title_rules: '📜 Server-Regel Auskunft',
      title_server: '🧭 Server-Guide & FAQ',
      title_chat: '🤖 KI-Unterhaltung',
      title_default: '🤖 KI-Assistent',
      title_askrules: '📜 Regel-Assistent (KI-Auskunft)',
      your_input: 'Deine Eingabe',
      question_label: 'Frage',
      answer_label: 'Antwort',
      footer_level: (lvl, name, quota) => `Stufe ${lvl}: ${name} • Kontingent: ${quota}`,
      fallback_rules_found: (lines) => `💡 **Gefundene Regeln zu deiner Frage:**\n${lines}`,
      fallback_rules_general: (guild, text) => `ℹ️ **Regeln für ${guild}:**\n${text}...`,
      fallback_no_rules: 'Keine Regeln hinterlegt.',
      fallback_server: (guild, members, channels) =>
        `ℹ️ **Server-Info für ${guild}:**\n• Mitglieder: **${members}**\n• Textkanäle: **${channels}**\n\n*(Für intelligente KI-Kanalempfehlungen bitte AI_API_KEY in .env aktivieren)*`,
      fallback_chat: (name) => `🤖 Hallo ${name}! Ich bin die FlakeVerify KI. Um komplexe Fragen und freie Unterhaltungen zu führen, muss der Administrator einen \`AI_API_KEY\` in der \`.env\` hinterlegen.`,
      err_no_response: '❌ Keine Antwort von der KI erhalten.',
      err_unknown_provider: '⚠️ Unbekannter AI_PROVIDER in .env konfiguriert.',
      err_query_failed: (msg) => `⚠️ KI-Abfrage fehlgeschlagen (${msg}). Bitte versuche es in wenigen Minuten erneut.`,
    },

    // ── /scanfile & File Scanner ────────────────────────────────────────────
    scanfile: {
      title_clean: '✅ VirusTotal Scan: Datei ist sauber',
      title_malicious: '🚨 VirusTotal Alarm: Schädliche Datei erkannt!',
      desc_clean: (name) => `Die Datei **\`${name}\`** wurde überprüft und als sicher eingestuft.`,
      desc_malicious: (name) => `⚠️ **Achtung vor dem Download!** Bei der Datei **\`${name}\`** wurden Bedrohungen gemeldet.`,
      field_filename: '📁 Dateiname',
      field_size: '📦 Dateigröße',
      field_author: '👤 Verfasser',
      author_direct: 'Direkter Upload',
      field_detection: '🛡️ Erkennungsrate',
      field_suspicious: '⚠️ Verdächtig',
      field_hash: '🔗 SHA-256 Hash',
      hash_unknown: 'Unbekannt',
      field_report: '🌐 VirusTotal Bericht',
      report_link: (url) => `[Vollständigen Bericht ansehen](${url})`,
      report_none: 'Kein Link verfügbar',
      err_msg_not_found: (input) => `❌ Die Nachricht mit der ID/dem Link \`${input}\` konnte in diesem Kanal nicht gefunden werden.`,
      err_no_file:
        '❌ **Keine Datei zum Scannen gefunden!**\n' +
        '• **Möglichkeit 1:** Rechtsklick auf die Nachricht ➔ *Apps* ➔ **Scan File (VirusTotal)**\n' +
        '• **Möglichkeit 2:** Antworte auf die Nachricht und schreibe `!scanfile`\n' +
        '• **Möglichkeit 3:** `/scanfile message: [Link oder ID der Nachricht]`\n' +
        '• **Möglichkeit 4:** `/scanfile file: [Datei direkt anhängen]`',
      err_context_no_file: '❌ Die ausgewählte Nachricht enthält keine Dateianhänge.',
      err_no_api_key: '⚠️ Kein VirusTotal API Key konfiguriert (`VIRUSTOTAL_API_KEY` in `.env`). Datei-Scan nicht verfügbar.',
      alert_title: '☣️ MALWARE-ALARM: Schädlicher Dateianhang erkannt!',
      alert_desc: (tag, id, name, kb, mal, total, link, banned) =>
        `**Nutzer:** ${tag} (<@${id}>)\n` +
        `**Datei:** \`${name}\` (${kb} KB)\n` +
        `**VirusTotal Treffer:** 🔴 **${mal}/${total}**\n` +
        `**Bericht:** [VirusTotal Analysis](${link})\n` +
        `**Aktion:** Nachricht gelöscht & ${banned ? 'Nutzer gebannt' : 'Timeout verhängt'}.`,
    },

    // ── /scanlink & Link Scanner ────────────────────────────────────────────
    scanlink: {
      invite_status_clean: '🟢 Sicher & Valide',
      invite_status_high: '🔴 Hohes Risiko / Gefährlich',
      invite_status_suspicious: '🟡 Verdächtig / Überprüfung empfohlen',
      field_invite_code: '🔗 Einladungscode',
      field_security_status: '🛡️ Sicherheitsstatus',
      field_risk_score: '📊 Risiko-Score',
      field_author: '👤 Verfasser',
      field_server_name: '🏠 Server-Name',
      field_members: '👥 Mitglieder',
      members_val: (total, online) => `${total} (Online: ${online})`,
      field_server_age: '📅 Server-Alter',
      age_val: (days) => `${days} Tage alt`,
      unknown: 'Unbekannt',
      field_server_status: '⚠️ Server-Status',
      invite_expired: 'Einladung ist abgelaufen oder ungültig',
      field_flags: '🚩 Erkannte Auffälligkeiten',
      invite_flags: {
        invite_nsfw_server: '🔞 Als NSFW-Server deklariert',
        invite_new_server: '🆕 Extrem neuer Server (< 7 Tage)',
        invite_low_members: '👻 Sehr wenige Mitglieder (< 5)',
        invite_suspicious_server_name: '⚠️ Verdächtiger Servername (z.B. Nitro/Crypto/Free)',
        invite_known_bad: '🚨 Bekannter Scam-Server',
        invite_no_description_no_icon: 'ℹ️ Kein Server-Icon und keine Beschreibung',
      },
      invite_title_clean: '✅ Discord Einladungs-Check: Unbedenklich',
      invite_title_warn: '🚨 Discord Einladungs-Check: Warnung!',
      invite_desc_clean: (name) => `Der Discord-Server **${name}** weist keine offensichtlichen Sicherheitsrisiken auf.`,
      invite_desc_warn: '⚠️ **Vorsicht beim Beitreten!** Für diesen Einladungslink wurden potenzielle Risikofaktoren festgestellt.',
      url_title_clean: '✅ VirusTotal Link-Scan: Sauber',
      url_desc_clean: 'Der Link wurde über VirusTotal überprüft und es wurden **keine Sicherheitsbedrohungen** festgestellt.',
      url_title_malicious: '🚨 VirusTotal Link-Scan: BÖSARTIGER LINK ERKANNT!',
      url_desc_malicious: '⚠️ **WARNUNG VOR DEM ANKLICKEN!** Dieser Link wurde von Sicherheits-Engines als **schädlich/phishing** eingestuft!',
      url_title_suspicious: '⚠️ VirusTotal Link-Scan: Verdächtiger Link',
      url_desc_suspicious: 'Vorsicht: Einige Sicherheitsdienste stufen diesen Link als verdächtig ein.',
      url_title_unknown: 'ℹ️ VirusTotal Link-Scan: URL noch unbekannt',
      url_desc_unknown: 'Dieser Link wurde bisher noch nicht bei VirusTotal erfasst. Besuche ihn nur, wenn du der Quelle vertraust.',
      field_checked_url: '🔗 Überprüfte URL',
      field_redirect: '🔀 Ziel-Weiterleitung (Redirect)',
      field_detection: '🛡️ Erkennungsrate',
      not_scanned_yet: 'Noch nicht gescannt',
      field_suspicious: '⚠️ Verdächtig',
      field_page_title: '📄 Seitentitel',
      field_categories: '🏷️ Kategorien',
      field_report: '🌐 VirusTotal Bericht',
      report_link: (url) => `[Vollständigen Bericht ansehen](${url})`,
      err_msg_not_found: (input) => `❌ Die Nachricht mit der ID/dem Link \`${input}\` konnte in diesem Kanal nicht gefunden werden.`,
      err_no_link:
        '❌ **Kein Link zum Scannen gefunden!**\n' +
        '• **Möglichkeit 1:** Rechtsklick auf die Nachricht ➔ *Apps* ➔ **Scan Link (VirusTotal)**\n' +
        '• **Möglichkeit 2:** Antworte auf die Nachricht und schreibe `!scanlink` oder `/scanlink`\n' +
        '• **Möglichkeit 3:** `/scanlink url: [URL hier einfügen]`\n' +
        '• **Möglichkeit 4:** `/scanlink message: [Link oder ID der Nachricht]`',
      err_context_empty: '❌ Die ausgewählte Nachricht enthält keinen Text oder Inhalt.',
      err_context_no_link: '❌ Die ausgewählte Nachricht enthält keine Links oder Discord-Einladungen zum Scannen.',
      err_no_api_key: '⚠️ Kein VirusTotal API Key konfiguriert (`VIRUSTOTAL_API_KEY` in `.env`). Link-Scan nicht verfügbar.',
    },

    // ── Message Handler & Auto-Moderation ───────────────────────────────────
    messageCreate: {
      reply_no_link: '❌ Die beantwortete Nachricht enthält keinen Link und keine Discord-Einladung zum Scannen.',
      reply_no_file: '❌ Die beantwortete Nachricht enthält keinen Dateianhang und keinen Link zum Scannen.',
      reply_no_any: '❌ Die beantwortete Nachricht enthält weder einen Link noch einen Dateianhang zum Scannen.',
      scanning_link: '🔍 *Überprüfe Link / Einladung via VirusTotal... Bitte warten.*',
      scanning_file: '🔍 *Überprüfe Dateianhang via VirusTotal... Bitte warten.*',
      link_deleted_warn: (userId) => `🚫 <@${userId}>, das Posten von Links oder Einladungen ist Nicht-Administratoren untersagt.`,
      link_deleted_log_title: '🔗 Link automatisch entfernt',
      link_deleted_log_desc: (tag, id, chId, content) =>
        `**Nutzer:** ${tag} (<@${id}>)\n**Kanal:** <#${chId}>\n**Inhalt:** ${content}`,
    },
    moderation: {
      raid_kick_reason: 'Anti-Raid: Server befindet sich im Lockdown / Raid-Schutz',
      raid_btn_kick_all: '🔨 Alle Raid-Beitritte kicken',
      raid_btn_lift: '✅ Entwarnung / Raid-Modus beenden',
      raid_alert_title: '🚨 ANTI-RAID ALARM: Raid erkannt!',
      raid_alert_desc: (count) =>
        `**Achtung Team:** Ein massiver Beitritts-Spike wurde erkannt!\n\n` +
        `> **Beitritte:** ${count} neue Accounts in unter 10 Sekunden.\n` +
        `> **Status:** Server ist für 5 Minuten im **Auto-Lockdown**.\n` +
        `> Neue Beitritte werden zum Schutz automatisch abgewiesen.`,
      raid_lifted: '✅ Anti-Raid Lockdown wurde erfolgreich beendet.',
      raid_kicked_all: (count) => `🔨 **${count}** Raid-Accounts wurden erfolgreich gekickt.`,
      spam_reason_rate: (count, secs) => `Anti-Spam: Zu viele Nachrichten (${count} in ${secs}s)`,
      spam_reason_dup: (count) => `Anti-Spam: Wiederholte Spam-Nachrichten (${count}x identischer Text)`,
      spam_warn: (userId, reason) => `⚠️ <@${userId}> wurde für 5 Minuten stummgeschaltet (**Grund:** ${reason}).`,
      filter_categories: {
        racism: 'Rassismus / Hate Speech',
        sexism: 'Sexismus / Belästigung',
        threats: 'Bedrohung / Gewaltandrohung',
        malicious_links: 'Schadlink / IP-Logger / Scam',
      },
      filter_warn: (userId, cat) => `🛡️ <@${userId}>, deine Nachricht wurde gelöscht (**Verstoß:** ${cat}).`,
      filter_log_title: (cat) => `⚠️ Nachricht gefiltert (${cat})`,
      filter_log_desc: (tag, id, chId, cat, content) =>
        `**Nutzer:** ${tag} (<@${id}>)\n**Kanal:** <#${chId}>\n**Kategorie:** \`${cat}\`\n**Inhalt (zensiert):** ||${content}||`,
    },
    ads: [
      {
        title: '⚡ Gesponsert: FlakeCloud Hosting',
        text: 'High-Performance Discord Bot Hosting mit 99.9% Uptime ab 1,99€/Monat.',
        url: 'https://flake.example.com/hosting',
      },
      {
        title: '🛡️ Upgrade auf FlakeVerify Premium',
        text: 'Aktiviere KI-Nachrichtenanalyse, automatischen Datei-Schutz und unbegrenzte Raidsicherheit mit /premium.',
        url: 'https://flake.example.com/premium',
      },
      {
        title: '🌐 Sichere Server-Backups',
        text: 'Sichere Rollen, Kanäle und Einstellungen mit automatischen Cloud-Snapshots.',
        url: 'https://flake.example.com/backup',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🇬🇧 ENGLISH (en)
  // ═══════════════════════════════════════════════════════════════════════════
  en: {
    // ── DM Verification & CAPTCHA ───────────────────────────────────────────
    verify_title: '🔐 Server Verification',
    verify_intro: (guild) => `Welcome to **${guild}**!\nTo gain access, you need to verify yourself. Solve the following CAPTCHA:`,
    verify_instruction: 'Click the button below and enter the **code** shown in the image:',
    verify_button: '✏️ Enter Code',
    verify_timeout: '⏰ Verification has timed out. Please rejoin the server.',
    verify_success: '✅ You have been successfully verified! You now have access to the server.',
    verify_wrong: (left) => `❌ Wrong code! Please enter the new code below. **${left}** attempt(s) remaining.`,
    verify_banned: '🚫 You have been removed from the server after too many failed attempts.',
    verify_modal_title: 'Enter CAPTCHA',
    verify_modal_label: 'Enter the code from the image',
    verify_modal_placeholder: 'e.g. X4K9P',
    review_needed: '⚠️ Your profile has been flagged for **manual review**. A team member will review your account shortly.',
    auto_ban_dm: (guild) => `🚫 You have been automatically banned from **${guild}** due to scam content detected in your profile.`,
    not_your_verification: '❌ This is not your verification.',
    no_pending_verification: '⚠️ No pending verification found. Please rejoin the server.',
    invalid_session: '❌ Invalid session.',
    already_verified: '✅ You are already verified for all servers using this bot!',

    // ── Team Alerts & Profile Flags ─────────────────────────────────────────
    team_alert_title: '🚨 User Requires Manual Verification',
    team_join_info: '**New User Joined**',
    team_account_age: (days) => `Account Age: **${days} days**`,
    team_created: 'Created',
    team_risk_score: 'Risk Score',
    team_flags: 'Flags',
    team_invites_header: '**Discord Invites in Bio/Status:**',
    team_invite_invalid: '❌ Invalid/Expired',
    team_invite_age: (days) => `${days}d old`,
    team_invite_members: (count) => `${count} members`,
    team_approve: '✅ Approve',
    team_ban: '🔨 Ban',
    team_kick: '👢 Kick',
    team_action_approve: (mod, user) => `✅ **${user}** was manually verified by ${mod}.`,
    team_action_ban: (mod, user) => `🔨 **${user}** was banned by ${mod}.`,
    team_action_kick: (mod, user) => `👢 **${user}** was kicked by ${mod}.`,
    team_user_left: '❌ User is no longer on the server.',
    flag_new_account: '⚠️ Very new account',
    flag_suspicious_name: '⚠️ Suspicious name/username',
    flag_bio_age: (age) => `🔞 Age in bio: ${age} years (minor)`,
    flag_scam_link: (url) => `🔗 Scam link detected: ${url}`,
    flag_suspicious_bio: '📝 Suspicious bio content',
    flag_suspicious_status: '💬 Suspicious custom status',
    flag_suspicious_discord_invite: '📨 Suspicious Discord invite in profile/status',
    flag_no_avatar: '🖼️ No profile picture',
    flag_default_avatar: '🖼️ Default profile picture',
    flag_dm_closed: '📭 Direct messages (DMs) closed',

    // ── General / Permissions / Errors ──────────────────────────────────────
    lang_select: 'Select language',
    lang_selected: (lang) => `🌐 Language set to **${lang}**.`,
    err_generic: '❌ An unexpected error occurred.',
    err_admin_only_setup: '❌ Only administrators can edit the server setup.',
    err_admin_only_settings: '❌ Only administrators can modify server settings.',
    err_no_mod_perm: '❌ You do not have moderation permissions.',
    err_no_kick_perm: '❌ You do not have permission to kick members.',

    // ── /setup Dashboard & Modals ───────────────────────────────────────────
    setup: {
      done: '✅ Bot has been configured for this server.',
      container1_title: '# 🛠️ FlakeVerify Setup — 1. Roles, Channels & Language\n*Click the button next to any setting to configure it via modal popup.*',
      container2_title: '# ⚙️ Setup — 2. Thresholds & AI Server Rules',
      current_label: 'Current',
      not_set_required: '❌ **Not configured** *(Required)*',
      role_title: '🔐 Verified Role',
      role_desc: 'Role assigned to members after passing verification.',
      role_btn: '✏️ Set Role',
      team_title: '📢 Team & Moderation Channel',
      team_desc: 'Channel for manual review alerts, raid warnings, and approvals.',
      team_btn: '📢 Set Channel',
      log_title: '📋 Audit & Moderation Log',
      log_desc: 'Optional channel for detailed moderation and link deletion logs.',
      log_none: '⚪ *No separate log channel (Optional)*',
      log_btn: '📋 Edit Channel',
      lang_title: '🌐 Default Bot Language',
      lang_desc: 'Default language for server messages, dashboards, commands, and new CAPTCHAs.',
      lang_btn: '🌐 Change Language',
      age_title: '📅 Minimum Account Age',
      age_desc: 'Accounts younger than this threshold are flagged for manual team review.',
      age_value: (days) => `**${days} days**`,
      age_btn: '📅 Change Age',
      timeout_title: '⏰ Verification Timeout',
      timeout_desc: 'Time window in minutes to complete the CAPTCHA verification.',
      timeout_value: (mins) => `**${mins} minutes**`,
      timeout_btn: '⏰ Change Time',
      rules_title: '📜 Official Server Rules',
      rules_desc: 'Knowledge base for the AI Rules Assistant (`/askrules` & `/ai rules`).',
      rules_none: '⚪ *No official rules configured (Optional)*',
      rules_btn: '📝 Edit Rules',
      status_ready: '✅ **Status:** The bot is fully configured and ready!\n💡 *Tip: Use `/settings` to toggle protection modules like Anti-Spam or Anti-Raid.*',
      status_incomplete: '⚠️ **Status:** Incomplete! Please configure at least the **Verified Role** and **Team Channel**.',
      modal_role_title: 'Select Verified Role',
      modal_role_label: 'Role name, @Role or Role ID',
      modal_role_placeholder: 'e.g. Verified or 123456789012345678',
      modal_team_title: 'Select Team & Mod Channel',
      modal_team_label: 'Channel name, #channel or Channel ID',
      modal_team_placeholder: 'e.g. mod-alerts or 123456789012345678',
      modal_log_title: 'Configure Log Channel',
      modal_log_label: 'Channel name or ID (leave empty to disable)',
      modal_log_placeholder: 'e.g. audit-log or leave empty',
      modal_lang_title: 'Change Default Language',
      modal_lang_label: 'Language code: de, en, es or fr',
      modal_lang_placeholder: 'de, en, es or fr',
      modal_age_title: 'Minimum Account Age',
      modal_age_label: 'Number of days (0-365)',
      modal_age_placeholder: 'e.g. 30',
      modal_timeout_title: 'Verification Timeout',
      modal_timeout_label: 'Minutes (1-60)',
      modal_timeout_placeholder: 'e.g. 10',
      modal_rules_title: 'Edit Server Rules',
      modal_rules_label: 'Rules text for AI Assistant (/askrules)',
      modal_rules_placeholder: 'Paste your official server rules here...',
      err_role_not_found: (val) => `❌ Role "${val}" was not found. Please check the name or use the Role ID.`,
      err_channel_not_found: (val) => `❌ Channel "${val}" was not found. Please check the name or use the Channel ID.`,
      err_invalid_lang: '❌ Invalid language code. Please enter `de`, `en`, `es`, or `fr`.',
      err_invalid_days: '❌ Please enter a valid number of days between 0 and 365.',
      err_invalid_mins: '❌ Please enter a valid number of minutes between 1 and 60.',
    },

    // ── /settings Dashboard ─────────────────────────────────────────────────
    settings: {
      page1_header: '# 🛡️ Settings — Page 1/2: Basic Protection & Filters\nCore verification and moderation modules for your server.\n*Use the tabs below to switch between Basic Protection, Premium Modules, and Compact View.*',
      page2_header: (active) => `# ⭐ Settings — Page 2/2: Premium, AI & Raid ${active ? '🟢' : '🔒'}\nAdvanced security modules, AI assistant, and ad preferences.\n*Use the tabs below to switch between Basic Protection, Premium Modules, and Compact View.*`,
      group1_header: '# 🛡️ Group 1: Basic Protection & Moderation\n*Click the button next to any setting to toggle it immediately.*',
      group2_header: (active) => `# ⭐ Group 2: Advanced Security, AI & Premium ${active ? '(Active)' : ''}`,
      upgrade_title: '### ⭐ Unlock FlakeVerify Premium',
      upgrade_desc: 'With **Premium**, you unlock **AI Support**, **Automatic VirusTotal File Scanning**, **Anti-Raid Protection**, and an **Ad-Free Experience**.',
      upgrade_desc_short: 'Unlock AI Support, automatic VirusTotal file scanning, Anti-Raid & Ad-Free mode!',
      status_enabled: '*Current Status: **Enabled***',
      status_disabled: '*Current Status: **Disabled***',
      status_locked_invert: '*Current Status: **Enabled** (🔒 Disabling requires Premium)*',
      status_locked: '*Current Status: **Disabled** (🔒 Requires Premium)*',
      btn_on: 'ON 🟢',
      btn_off: 'OFF 🔴',
      nav_page1: '🛡️ 1. Basic Protection (5)',
      nav_page2: '⭐ 2. Premium & AI (4)',
      nav_all: '📋 Compact (All)',
      items: {
        enable_captcha: {
          name: '🔐 Join CAPTCHA',
          desc: 'Requires solving an image CAPTCHA via DM when joining the server.',
        },
        auto_delete_links: {
          name: '🚫 Auto-Delete Links',
          desc: 'Automatically deletes URLs and Discord invites posted by non-administrators.',
        },
        anti_spam: {
          name: '⚡ Anti-Spam Protection',
          desc: 'Blocks message floods and repeated duplicate messages with an automatic timeout.',
        },
        auto_ban_scam: {
          name: '🔨 Auto-Ban Scam Accounts',
          desc: 'Automatically bans accounts with malicious links, malware, or known scam servers.',
        },
        filter_toxic_messages: {
          name: '💬 Toxicity & Hate Filter',
          desc: 'Filters racism, sexism, slurs, and violent threats in real time.',
        },
        anti_raid: {
          name: '🛡️ Anti-Raid System ⭐ Premium',
          desc: 'Detects mass join waves and activates a temporary server lockdown.',
        },
        file_scan: {
          name: '☣️ Automatic File Scan (VirusTotal) ⭐ Premium',
          desc: 'Automatically scans every uploaded attachment in the background for malware.',
        },
        ai_moderation: {
          name: '🤖 AI Support (/ai & /askrules) ⭐ Premium',
          desc: 'Enables the multi-tier AI assistant, rules support, and contextual server help.',
        },
        show_ads: {
          name: '📢 Sponsored Footers ⭐ Premium (Ad-Free)',
          desc: 'Displays subtle partner & sponsor footers below bot commands (Disabling requires Premium).',
        },
      },
    },

    // ── /scan, /verifystatus, /unverify ─────────────────────────────────────
    scan: {
      user_not_found: '❌ User not found.',
      title: (tag) => `🔍 Profile Scan: ${tag}`,
      risk_score: 'Risk Score',
      auto_action: 'Auto Action',
      globally_verified: 'Globally Verified',
      flags: 'Flags',
      scam_urls: 'Scam URLs',
      custom_status: 'Custom Status',
      discord_invites: 'Discord Invites',
      yes: '✅ Yes',
      no: '❌ No',
      none: 'None',
      none_ok: '✅ None',
      invalid_invite: '❌ Invalid',
    },
    verifystatus: {
      title: (tag) => `🔐 Verification Status: ${tag}`,
      global_verified: 'Global Verified',
      pending: 'Pending',
      attempts: 'Attempts',
      yes: '✅ Yes',
      no: '❌ No',
      pending_yes: (score) => `⏳ Yes (Risk: ${score})`,
      pending_no: 'No',
    },
    unverify: {
      success: (tag) => `✅ **${tag}** has been globally unverified.`,
    },

    // ── /premium & Premium Gate ─────────────────────────────────────────────
    premium: {
      title: '⭐ FlakeVerify Premium Overview',
      desc_active: (tier) => `🎉 This server currently holds **${tier}** status!\nAll advanced security and AI features are fully unlocked.`,
      desc_free: 'This server is currently on the **FREE Plan**.\nUpgrade to **FlakeVerify Premium** to unlock all advanced security and AI modules!',
      field_plan: 'Current Plan',
      field_expires: 'Valid Until',
      field_status: 'Status',
      expires_unlimited: 'Unlimited / Active Subscription',
      status_active: '🟢 Active',
      status_free: '🔒 Standard (Free)',
      features_title: '✨ Exclusive Premium Features',
      features_list:
        '• **🤖 AI Support & Moderation (`/ai` & `/askrules`)**\n' +
        '• **☣️ Automatic VirusTotal File Scan on Uploads**\n' +
        '• **🛡️ Advanced Anti-Raid Protection & Auto-Lockdown**\n' +
        '• **🚫 Ad-Free Experience (Disable sponsor footers)**\n' +
        '• **⚡ Unlimited AI Prompts & Priority Processing**',
      gate_title: '⭐ FlakeVerify Premium Required',
      gate_desc: (label) =>
        `The feature **${label}** is exclusively available for **FlakeVerify Premium** servers.\n\n` +
        `Unlock all Premium security modules, AI support, automatic VirusTotal file scanning, and ad-free mode directly via Discord:`,
      feature_labels: {
        AI_MODERATION: '🤖 AI Support & Rules Assistant (/ai & /askrules)',
        AUTOMATIC_FILE_SCAN: '☣️ Automatic VirusTotal File Scan',
        ADVANCED_ANTI_RAID: '🛡️ Advanced Anti-Raid Protection',
        NO_ADS: '🚫 Ad-Free Mode (Disable sponsor footers)',
        CUSTOM_BRANDING: '🎨 Custom Branding',
        EXTENDED_AUDIT_LOG: '📋 Extended Audit Log',
      },
    },

    // ── /ai, /askrules & AI Service ─────────────────────────────────────────
    ai: {
      levels: {
        RULES: { name: 'Server Rules', desc: 'Information about official server rules for all members.' },
        SERVER: { name: 'Server Guide & FAQ', desc: 'Questions about channels, roles, topics, and events on this server.' },
        CHAT: { name: 'Free AI Chat', desc: 'Casual chatting, brainstorming, and conversation with the AI.' },
      },
      invalid_level: 'Invalid AI level.',
      err_not_verified: (name) => `🔒 **Requirement not met:** You must be verified on this server to use **${name}**. Please complete verification via DM.`,
      err_account_age: (name, reqDays, userDays) => `⏳ **Requirement not met:** Your Discord account must be at least **${reqDays} days old** to use **${name}** (your account: ${userDays} days).`,
      err_cooldown: (secs) => `⏱️ **Please wait:** You can use this command again in **${secs} seconds**.`,
      err_daily_limit: (limit, name) =>
        `🛑 **Daily limit reached:** You have used your daily quota of **${limit} prompts** for *${name}*.\n\n` +
        `💡 *Tip: Server Boosters, Moderators, and servers with a **Premium** plan enjoy unlimited access to all AI features.*`,
      quota_zero: '0 remaining',
      quota_unlimited: 'Unlimited (VIP/Booster/Premium)',
      access_locked_title: (name) => `🔒 AI Access (${name})`,
      requirement_footer: (desc) => `Requirement: ${desc}`,
      title_rules: '📜 Server Rules Assistant',
      title_server: '🧭 Server Guide & FAQ',
      title_chat: '🤖 AI Conversation',
      title_default: '🤖 AI Assistant',
      title_askrules: '📜 Rules Assistant (AI Info)',
      your_input: 'Your Input',
      question_label: 'Question',
      answer_label: 'Answer',
      footer_level: (lvl, name, quota) => `Level ${lvl}: ${name} • Quota: ${quota}`,
      fallback_rules_found: (lines) => `💡 **Matching rules for your question:**\n${lines}`,
      fallback_rules_general: (guild, text) => `ℹ️ **Rules for ${guild}:**\n${text}...`,
      fallback_no_rules: 'No server rules configured.',
      fallback_server: (guild, members, channels) =>
        `ℹ️ **Server Info for ${guild}:**\n• Members: **${members}**\n• Text Channels: **${channels}**\n\n*(Enable AI_API_KEY in .env for intelligent channel recommendations)*`,
      fallback_chat: (name) => `🤖 Hello ${name}! I am the FlakeVerify AI. To enable free chat and complex answers, an administrator needs to configure \`AI_API_KEY\` in \`.env\`.`,
      err_no_response: '❌ No response received from the AI.',
      err_unknown_provider: '⚠️ Unknown AI_PROVIDER configured in .env.',
      err_query_failed: (msg) => `⚠️ AI request failed (${msg}). Please try again in a few moments.`,
    },

    // ── /scanfile & File Scanner ────────────────────────────────────────────
    scanfile: {
      title_clean: '✅ VirusTotal Scan: File is Clean',
      title_malicious: '🚨 VirusTotal Alert: Malicious File Detected!',
      desc_clean: (name) => `The file **\`${name}\`** was scanned and rated as safe.`,
      desc_malicious: (name) => `⚠️ **Warning before downloading!** Threats were reported for the file **\`${name}\`**.`,
      field_filename: '📁 File Name',
      field_size: '📦 File Size',
      field_author: '👤 Author',
      author_direct: 'Direct Upload',
      field_detection: '🛡️ Detection Rate',
      field_suspicious: '⚠️ Suspicious',
      field_hash: '🔗 SHA-256 Hash',
      hash_unknown: 'Unknown',
      field_report: '🌐 VirusTotal Report',
      report_link: (url) => `[View Full Report](${url})`,
      report_none: 'No link available',
      err_msg_not_found: (input) => `❌ Message with ID/link \`${input}\` could not be found in this channel.`,
      err_no_file:
        '❌ **No file found to scan!**\n' +
        '• **Option 1:** Right-click the message ➔ *Apps* ➔ **Scan File (VirusTotal)**\n' +
        '• **Option 2:** Reply to the message with `!scanfile`\n' +
        '• **Option 3:** `/scanfile message: [Message link or ID]`\n' +
        '• **Option 4:** `/scanfile file: [Attach file directly]`',
      err_context_no_file: '❌ The selected message does not contain any file attachments.',
      err_no_api_key: '⚠️ No VirusTotal API Key configured (`VIRUSTOTAL_API_KEY` in `.env`). File scan unavailable.',
      alert_title: '☣️ MALWARE ALERT: Malicious Attachment Detected!',
      alert_desc: (tag, id, name, kb, mal, total, link, banned) =>
        `**User:** ${tag} (<@${id}>)\n` +
        `**File:** \`${name}\` (${kb} KB)\n` +
        `**VirusTotal Hits:** 🔴 **${mal}/${total}**\n` +
        `**Report:** [VirusTotal Analysis](${link})\n` +
        `**Action:** Message deleted & ${banned ? 'User banned' : 'Timeout applied'}.`,
    },

    // ── /scanlink & Link Scanner ────────────────────────────────────────────
    scanlink: {
      invite_status_clean: '🟢 Safe & Valid',
      invite_status_high: '🔴 High Risk / Dangerous',
      invite_status_suspicious: '🟡 Suspicious / Caution Advised',
      field_invite_code: '🔗 Invite Code',
      field_security_status: '🛡️ Security Status',
      field_risk_score: '📊 Risk Score',
      field_author: '👤 Author',
      field_server_name: '🏠 Server Name',
      field_members: '👥 Members',
      members_val: (total, online) => `${total} (Online: ${online})`,
      field_server_age: '📅 Server Age',
      age_val: (days) => `${days} days old`,
      unknown: 'Unknown',
      field_server_status: '⚠️ Server Status',
      invite_expired: 'Invite has expired or is invalid',
      field_flags: '🚩 Detected Flags',
      invite_flags: {
        invite_nsfw_server: '🔞 Marked as NSFW server',
        invite_new_server: '🆕 Extremely new server (< 7 days)',
        invite_low_members: '👻 Very few members (< 5)',
        invite_suspicious_server_name: '⚠️ Suspicious server name (e.g. Nitro/Crypto/Free)',
        invite_known_bad: '🚨 Known scam server',
        invite_no_description_no_icon: 'ℹ️ No server icon and no description',
      },
      invite_title_clean: '✅ Discord Invite Check: Safe',
      invite_title_warn: '🚨 Discord Invite Check: Warning!',
      invite_desc_clean: (name) => `The Discord server **${name}** shows no obvious security risks.`,
      invite_desc_warn: '⚠️ **Proceed with caution!** Potential risk factors were detected for this invite link.',
      url_title_clean: '✅ VirusTotal Link Scan: Clean',
      url_desc_clean: 'The link was checked via VirusTotal and **no security threats** were detected.',
      url_title_malicious: '🚨 VirusTotal Link Scan: MALICIOUS LINK DETECTED!',
      url_desc_malicious: '⚠️ **DO NOT CLICK!** This link was flagged by security engines as **malicious/phishing**!',
      url_title_suspicious: '⚠️ VirusTotal Link Scan: Suspicious Link',
      url_desc_suspicious: 'Caution: Several security vendors rated this link as suspicious.',
      url_title_unknown: 'ℹ️ VirusTotal Link Scan: Unrated URL',
      url_desc_unknown: 'This link has not been analyzed on VirusTotal yet. Only visit it if you trust the sender.',
      field_checked_url: '🔗 Scanned URL',
      field_redirect: '🔀 Final Redirect Target',
      field_detection: '🛡️ Detection Rate',
      not_scanned_yet: 'Not scanned yet',
      field_suspicious: '⚠️ Suspicious',
      field_page_title: '📄 Page Title',
      field_categories: '🏷️ Categories',
      field_report: '🌐 VirusTotal Report',
      report_link: (url) => `[View Full Report](${url})`,
      err_msg_not_found: (input) => `❌ Message with ID/link \`${input}\` could not be found in this channel.`,
      err_no_link:
        '❌ **No link found to scan!**\n' +
        '• **Option 1:** Right-click the message ➔ *Apps* ➔ **Scan Link (VirusTotal)**\n' +
        '• **Option 2:** Reply to the message with `!scanlink` or `/scanlink`\n' +
        '• **Option 3:** `/scanlink url: [Paste URL here]`\n' +
        '• **Option 4:** `/scanlink message: [Message link or ID]`',
      err_context_empty: '❌ The selected message does not contain any text content.',
      err_context_no_link: '❌ The selected message does not contain any links or Discord invites to scan.',
      err_no_api_key: '⚠️ No VirusTotal API Key configured (`VIRUSTOTAL_API_KEY` in `.env`). Link scan unavailable.',
    },

    // ── Message Handler & Auto-Moderation ───────────────────────────────────
    messageCreate: {
      reply_no_link: '❌ The replied message contains no link or Discord invite to scan.',
      reply_no_file: '❌ The replied message contains no file attachment or link to scan.',
      reply_no_any: '❌ The replied message contains neither a link nor a file attachment to scan.',
      scanning_link: '🔍 *Scanning link / invite via VirusTotal... Please wait.*',
      scanning_file: '🔍 *Scanning file attachment via VirusTotal... Please wait.*',
      link_deleted_warn: (userId) => `🚫 <@${userId}>, posting links or invites is not allowed for non-administrators.`,
      link_deleted_log_title: '🔗 Link Automatically Removed',
      link_deleted_log_desc: (tag, id, chId, content) =>
        `**User:** ${tag} (<@${id}>)\n**Channel:** <#${chId}>\n**Content:** ${content}`,
    },
    moderation: {
      raid_kick_reason: 'Anti-Raid: Server is currently in raid lockdown mode',
      raid_btn_kick_all: '🔨 Kick All Raid Joiners',
      raid_btn_lift: '✅ Lift Lockdown / End Raid Mode',
      raid_alert_title: '🚨 ANTI-RAID ALERT: Raid Detected!',
      raid_alert_desc: (count) =>
        `**Attention Team:** A massive join spike has been detected!\n\n` +
        `> **Joins:** ${count} new accounts in under 10 seconds.\n` +
        `> **Status:** Server is in **Auto-Lockdown** for 5 minutes.\n` +
        `> New joins are automatically rejected for protection.`,
      raid_lifted: '✅ Anti-Raid lockdown has been lifted.',
      raid_kicked_all: (count) => `🔨 **${count}** raid accounts were successfully kicked.`,
      spam_reason_rate: (count, secs) => `Anti-Spam: Too many messages (${count} in ${secs}s)`,
      spam_reason_dup: (count) => `Anti-Spam: Repeated duplicate messages (${count}x identical text)`,
      spam_warn: (userId, reason) => `⚠️ <@${userId}> has been timed out for 5 minutes (**Reason:** ${reason}).`,
      filter_categories: {
        racism: 'Racism / Hate Speech',
        sexism: 'Sexism / Harassment',
        threats: 'Threats / Violence',
        malicious_links: 'Malicious Link / IP Logger / Scam',
      },
      filter_warn: (userId, cat) => `🛡️ <@${userId}>, your message was removed (**Violation:** ${cat}).`,
      filter_log_title: (cat) => `⚠️ Message Filtered (${cat})`,
      filter_log_desc: (tag, id, chId, cat, content) =>
        `**User:** ${tag} (<@${id}>)\n**Channel:** <#${chId}>\n**Category:** \`${cat}\`\n**Content (spoilered):** ||${content}||`,
    },
    ads: [
      {
        title: '⚡ Sponsored: FlakeCloud Hosting',
        text: 'High-performance Discord Bot Hosting with 99.9% uptime starting at €1.99/month.',
        url: 'https://flake.example.com/hosting',
      },
      {
        title: '🛡️ Upgrade to FlakeVerify Premium',
        text: 'Unlock AI assistance, automatic VirusTotal file protection, and anti-raid security with /premium.',
        url: 'https://flake.example.com/premium',
      },
      {
        title: '🌐 Secure Server Backups',
        text: 'Protect roles, channels, and settings with automated cloud snapshots.',
        url: 'https://flake.example.com/backup',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🇪🇸 ESPAÑOL (es)
  // ═══════════════════════════════════════════════════════════════════════════
  es: {
    // ── DM Verification & CAPTCHA ───────────────────────────────────────────
    verify_title: '🔐 Verificación del Servidor',
    verify_intro: (guild) => `¡Bienvenido a **${guild}**!\nPara obtener acceso, debes verificarte. Resuelve el siguiente CAPTCHA:`,
    verify_instruction: 'Haz clic en el botón de abajo e introduce el **código** de la imagen:',
    verify_button: '✏️ Introducir código',
    verify_timeout: '⏰ La verificación ha expirado. Por favor, vuelve a unirte al servidor.',
    verify_success: '✅ ¡Has sido verificado exitosamente! Ya tienes acceso al servidor.',
    verify_wrong: (left) => `❌ ¡Código incorrecto! Introduce el nuevo código abajo. Quedan **${left}** intento(s).`,
    verify_banned: '🚫 Has sido expulsado del servidor tras demasiados intentos fallidos.',
    verify_modal_title: 'Introducir CAPTCHA',
    verify_modal_label: 'Introduce el código de la imagen',
    verify_modal_placeholder: 'ej. X4K9P',
    review_needed: '⚠️ Tu perfil ha sido marcado para **revisión manual**. Un miembro del equipo lo revisará pronto.',
    auto_ban_dm: (guild) => `🚫 Has sido baneado automáticamente de **${guild}** debido a contenido fraudulento detectado en tu perfil.`,
    not_your_verification: '❌ Esta no es tu verificación.',
    no_pending_verification: '⚠️ No se encontró ninguna verificación pendiente. Vuelve a unirte al servidor.',
    invalid_session: '❌ Sesión inválida.',
    already_verified: '✅ ¡Ya estás verificado para todos los servidores que usan este bot!',

    // ── Team Alerts & Profile Flags ─────────────────────────────────────────
    team_alert_title: '🚨 Usuario Requiere Verificación Manual',
    team_join_info: '**Nuevo Usuario Unido**',
    team_account_age: (days) => `Antigüedad de cuenta: **${days} días**`,
    team_created: 'Creada',
    team_risk_score: 'Puntuación de Riesgo',
    team_flags: 'Alertas',
    team_invites_header: '**Invitaciones de Discord en Bio/Estado:**',
    team_invite_invalid: '❌ Inválida/Expirada',
    team_invite_age: (days) => `${days}d de antigüedad`,
    team_invite_members: (count) => `${count} miembros`,
    team_approve: '✅ Aprobar',
    team_ban: '🔨 Banear',
    team_kick: '👢 Expulsar',
    team_action_approve: (mod, user) => `✅ **${user}** fue verificado manualmente por ${mod}.`,
    team_action_ban: (mod, user) => `🔨 **${user}** fue baneado por ${mod}.`,
    team_action_kick: (mod, user) => `👢 **${user}** fue expulsado por ${mod}.`,
    team_user_left: '❌ El usuario ya no está en el servidor.',
    flag_new_account: '⚠️ Cuenta muy nueva',
    flag_suspicious_name: '⚠️ Nombre/usuario sospechoso',
    flag_bio_age: (age) => `🔞 Edad en bio: ${age} años (menor de edad)`,
    flag_scam_link: (url) => `🔗 Enlace de scam detectado: ${url}`,
    flag_suspicious_bio: '📝 Contenido de bio sospechoso',
    flag_suspicious_status: '💬 Estado personalizado sospechoso',
    flag_suspicious_discord_invite: '📨 Invitación de Discord sospechosa en perfil/estado',
    flag_no_avatar: '🖼️ Sin foto de perfil',
    flag_default_avatar: '🖼️ Foto de perfil predeterminada',
    flag_dm_closed: '📭 Mensajes directos (MD) cerrados',

    // ── General / Permissions / Errors ──────────────────────────────────────
    lang_select: 'Seleccionar idioma',
    lang_selected: (lang) => `🌐 Idioma configurado a **${lang}**.`,
    err_generic: '❌ Ha ocurrido un error inesperado.',
    err_admin_only_setup: '❌ Solo los administradores pueden editar la configuración.',
    err_admin_only_settings: '❌ Solo los administradores pueden cambiar los ajustes del servidor.',
    err_no_mod_perm: '❌ No tienes permisos de moderación.',
    err_no_kick_perm: '❌ No tienes permiso para expulsar miembros.',

    // ── /setup Dashboard & Modals ───────────────────────────────────────────
    setup: {
      done: '✅ El bot ha sido configurado para este servidor.',
      container1_title: '# 🛠️ Configuración FlakeVerify — 1. Roles, Canales e Idioma\n*Haz clic en el botón junto a cada ajuste para editarlo en una ventana emergente.*',
      container2_title: '# ⚙️ Configuración — 2. Límites y Reglas para IA',
      current_label: 'Actual',
      not_set_required: '❌ **No configurado** *(Obligatorio)*',
      role_title: '🔐 Rol de Verificado',
      role_desc: 'Rol asignado tras completar la verificación.',
      role_btn: '✏️ Definir Rol',
      team_title: '📢 Canal de Equipo y Moderación',
      team_desc: 'Canal para alertas de revisión, avisos anti-raid y aprobaciones.',
      team_btn: '📢 Definir Canal',
      log_title: '📋 Registro de Auditoría (Log)',
      log_desc: 'Canal opcional para registros detallados de moderación y enlaces eliminados.',
      log_none: '⚪ *Sin canal de registro separado (Opcional)*',
      log_btn: '📋 Ajustar Canal',
      lang_title: '🌐 Idioma Predeterminado del Bot',
      lang_desc: 'Idioma para mensajes del servidor, paneles, comandos y nuevos CAPTCHAs.',
      lang_btn: '🌐 Cambiar Idioma',
      age_title: '📅 Antigüedad Mínima de Cuenta',
      age_desc: 'Las cuentas más nuevas serán marcadas para revisión del equipo.',
      age_value: (days) => `**${days} días**`,
      age_btn: '📅 Cambiar Días',
      timeout_title: '⏰ Tiempo Límite de Verificación',
      timeout_desc: 'Tiempo en minutos para resolver el CAPTCHA.',
      timeout_value: (mins) => `**${mins} minutos**`,
      timeout_btn: '⏰ Cambiar Tiempo',
      rules_title: '📜 Reglas Oficiales del Servidor',
      rules_desc: 'Base de texto para el asistente de reglas IA (`/askrules` y `/ai rules`).',
      rules_none: '⚪ *Sin reglas oficiales registradas (Opcional)*',
      rules_btn: '📝 Editar Reglas',
      status_ready: '✅ **Estado:** ¡El bot está completamente configurado y listo!\n💡 *Consejo: Usa `/settings` para controlar módulos como Anti-Spam o Anti-Raid.*',
      status_incomplete: '⚠️ **Estado:** ¡Incompleto! Configura al menos el **Rol de Verificado** y el **Canal de Equipo**.',
      modal_role_title: 'Seleccionar Rol de Verificado',
      modal_role_label: 'Nombre del rol, @Rol o ID del rol',
      modal_role_placeholder: 'ej. Verified o 123456789012345678',
      modal_team_title: 'Seleccionar Canal de Equipo',
      modal_team_label: 'Nombre del canal, #canal o ID',
      modal_team_placeholder: 'ej. mod-alerts o 123456789012345678',
      modal_log_title: 'Ajustar Canal de Registro',
      modal_log_label: 'Nombre o ID del canal (vacío = desactivado)',
      modal_log_placeholder: 'ej. audit-log o dejar vacío',
      modal_lang_title: 'Cambiar Idioma Predeterminado',
      modal_lang_label: 'Código de idioma: de, en, es o fr',
      modal_lang_placeholder: 'de, en, es o fr',
      modal_age_title: 'Antigüedad Mínima de Cuenta',
      modal_age_label: 'Número de días (0-365)',
      modal_age_placeholder: 'ej. 30',
      modal_timeout_title: 'Tiempo Límite de Verificación',
      modal_timeout_label: 'Minutos (1-60)',
      modal_timeout_placeholder: 'ej. 10',
      modal_rules_title: 'Editar Reglas del Servidor',
      modal_rules_label: 'Texto de reglas para Asistente IA (/askrules)',
      modal_rules_placeholder: 'Escribe aquí las reglas de tu servidor...',
      err_role_not_found: (val) => `❌ No se encontró el rol "${val}". Verifica el nombre o usa el ID del rol.`,
      err_channel_not_found: (val) => `❌ No se encontró el canal "${val}". Verifica el nombre o usa el ID del canal.`,
      err_invalid_lang: '❌ Idioma inválido. Introduce `de`, `en`, `es` o `fr`.',
      err_invalid_days: '❌ Introduce un número válido de días entre 0 y 365.',
      err_invalid_mins: '❌ Introduce un número válido de minutos entre 1 y 60.',
    },

    // ── /settings Dashboard ─────────────────────────────────────────────────
    settings: {
      page1_header: '# 🛡️ Ajustes — Página 1/2: Protección Básica y Filtros\nMódulos esenciales de verificación y moderación para tu servidor.\n*Usa las pestañas de abajo para cambiar entre Protección Básica, Premium y Vista Compacta.*',
      page2_header: (active) => `# ⭐ Ajustes — Página 2/2: Premium, IA y Raid ${active ? '🟢' : '🔒'}\nMódulos avanzados de seguridad, asistente IA y control de anuncios.\n*Usa las pestañas de abajo para cambiar entre Protección Básica, Premium y Vista Compacta.*`,
      group1_header: '# 🛡️ Grupo 1: Protección Básica y Moderación\n*Haz clic en el botón junto a cada ajuste para activarlo o desactivarlo.*',
      group2_header: (active) => `# ⭐ Grupo 2: Seguridad Avanzada, IA y Premium ${active ? '(Activo)' : ''}`,
      upgrade_title: '### ⭐ Desbloquear FlakeVerify Premium',
      upgrade_desc: 'Con **Premium** desbloqueas **Soporte IA**, **Escaneo Automático VirusTotal**, **Sistema Anti-Raid** y **Modo Sin Anuncios**.',
      upgrade_desc_short: '¡Desbloquea Soporte IA, escaneo automático VirusTotal, Anti-Raid y modo sin anuncios!',
      status_enabled: '*Estado actual: **Activado***',
      status_disabled: '*Estado actual: **Desactivado***',
      status_locked_invert: '*Estado actual: **Activado** (🔒 Desactivar requiere Premium)*',
      status_locked: '*Estado actual: **Desactivado** (🔒 Requiere Premium)*',
      btn_on: 'SÍ 🟢',
      btn_off: 'NO 🔴',
      nav_page1: '🛡️ 1. Protección Básica (5)',
      nav_page2: '⭐ 2. Premium e IA (4)',
      nav_all: '📋 Compacto (Todo)',
      items: {
        enable_captcha: {
          name: '🔐 CAPTCHA de Entrada',
          desc: 'Requiere resolver un CAPTCHA por mensaje directo al unirse al servidor.',
        },
        auto_delete_links: {
          name: '🚫 Eliminación Automática de Enlaces',
          desc: 'Elimina automáticamente URLs e invitaciones enviadas por no administradores.',
        },
        anti_spam: {
          name: '⚡ Protección Anti-Spam',
          desc: 'Bloquea inundaciones de mensajes y textos duplicados con aislamiento temporal.',
        },
        auto_ban_scam: {
          name: '🔨 Auto-Ban por Scam',
          desc: 'Banea cuentas con enlaces maliciosos, malware o servidores de estafa.',
        },
        filter_toxic_messages: {
          name: '💬 Filtro de Toxicidad y Odio',
          desc: 'Filtra racismo, sexismo, insultos y amenazas en tiempo real.',
        },
        anti_raid: {
          name: '🛡️ Sistema Anti-Raid ⭐ Premium',
          desc: 'Detecta oleadas masivas de entradas y activa el bloqueo temporal del servidor.',
        },
        file_scan: {
          name: '☣️ Escaneo Automático de Archivos (VirusTotal) ⭐ Premium',
          desc: 'Analiza automáticamente cada archivo subido en busca de virus y troyanos.',
        },
        ai_moderation: {
          name: '🤖 Asistente IA (/ai y /askrules) ⭐ Premium',
          desc: 'Activa el asistente IA multinivel, soporte de reglas y guía del servidor.',
        },
        show_ads: {
          name: '📢 Avisos Patrocinados ⭐ Premium (Sin Anuncios)',
          desc: 'Muestra discretos pies de patrocinio en comandos del bot (Desactivar requiere Premium).',
        },
      },
    },

    // ── /scan, /verifystatus, /unverify ─────────────────────────────────────
    scan: {
      user_not_found: '❌ Usuario no encontrado.',
      title: (tag) => `🔍 Escaneo de Perfil: ${tag}`,
      risk_score: 'Puntuación de Riesgo',
      auto_action: 'Acción Automática',
      globally_verified: 'Verificado Global',
      flags: 'Alertas',
      scam_urls: 'URLs Peligrosas',
      custom_status: 'Estado Personalizado',
      discord_invites: 'Invitaciones de Discord',
      yes: '✅ Sí',
      no: '❌ No',
      none: 'Ninguno',
      none_ok: '✅ Ninguna',
      invalid_invite: '❌ Inválida',
    },
    verifystatus: {
      title: (tag) => `🔐 Estado de Verificación: ${tag}`,
      global_verified: 'Verificado Global',
      pending: 'Pendiente',
      attempts: 'Intentos',
      yes: '✅ Sí',
      no: '❌ No',
      pending_yes: (score) => `⏳ Sí (Riesgo: ${score})`,
      pending_no: 'No',
    },
    unverify: {
      success: (tag) => `✅ **${tag}** ha sido desverificado globalmente.`,
    },

    // ── /premium & Premium Gate ─────────────────────────────────────────────
    premium: {
      title: '⭐ Resumen de FlakeVerify Premium',
      desc_active: (tier) => `🎉 ¡Este servidor tiene actualmente el estado **${tier}**!\nTodas las funciones avanzadas de seguridad e IA están desbloqueadas.`,
      desc_free: 'Este servidor utiliza actualmente el **Plan FREE**.\n¡Mejora a **FlakeVerify Premium** para desbloquear todos los módulos de seguridad e IA!',
      field_plan: 'Plan Actual',
      field_expires: 'Válido hasta',
      field_status: 'Estado',
      expires_unlimited: 'Ilimitado / Suscripción activa',
      status_active: '🟢 Activo',
      status_free: '🔒 Estándar (Free)',
      features_title: '✨ Funciones Exclusivas Premium',
      features_list:
        '• **🤖 Asistente y Moderación IA (`/ai` y `/askrules`)**\n' +
        '• **☣️ Escaneo Automático de Archivos con VirusTotal**\n' +
        '• **🛡️ Protección Anti-Raid Avanzada y Bloqueo Automático**\n' +
        '• **🚫 Sin Anuncios (Desactivar avisos patrocinados)**\n' +
        '• **⚡ Consultas IA Ilimitadas y Procesamiento Prioritario**',
      gate_title: '⭐ Se Requiere FlakeVerify Premium',
      gate_desc: (label) =>
        `La función **${label}** está disponible exclusivamente para servidores con **FlakeVerify Premium**.\n\n` +
        `Desbloquea todos los módulos de seguridad Premium, asistencia IA, escaneo automático VirusTotal y modo sin anuncios directamente en Discord:`,
      feature_labels: {
        AI_MODERATION: '🤖 Asistente IA y Reglas (/ai y /askrules)',
        AUTOMATIC_FILE_SCAN: '☣️ Escaneo Automático de Archivos VirusTotal',
        ADVANCED_ANTI_RAID: '🛡️ Protección Anti-Raid Avanzada',
        NO_ADS: '🚫 Modo Sin Anuncios',
        CUSTOM_BRANDING: '🎨 Marca Personalizada',
        EXTENDED_AUDIT_LOG: '📋 Registro de Auditoría Extendido',
      },
    },

    // ── /ai, /askrules & AI Service ─────────────────────────────────────────
    ai: {
      levels: {
        RULES: { name: 'Reglas del Servidor', desc: 'Información sobre las reglas oficiales para todos los miembros.' },
        SERVER: { name: 'Guía del Servidor y FAQ', desc: 'Preguntas sobre canales, roles, temas y eventos del servidor.' },
        CHAT: { name: 'Chat Libre con IA', desc: 'Conversación libre, lluvia de ideas y ayuda con la IA.' },
      },
      invalid_level: 'Nivel de IA inválido.',
      err_not_verified: (name) => `🔒 **Requisito no cumplido:** Para usar **${name}** debes estar verificado en el servidor. Completa la verificación por MD.`,
      err_account_age: (name, reqDays, userDays) => `⏳ **Requisito no cumplido:** Para usar **${name}** tu cuenta de Discord debe tener al menos **${reqDays} días** (tu cuenta: ${userDays} días).`,
      err_cooldown: (secs) => `⏱️ **Por favor espera:** Puedes volver a usar este comando en **${secs} segundos**.`,
      err_daily_limit: (limit, name) =>
        `🛑 **Límite diario alcanzado:** Has agotado tu cuota diaria de **${limit} consultas** para *${name}*.\n\n` +
        `💡 *Consejo: Los Boosters, Moderadores y servidores **Premium** tienen acceso ilimitado a todas las funciones de IA.*`,
      quota_zero: '0 restantes',
      quota_unlimited: 'Ilimitado (VIP/Booster/Premium)',
      access_locked_title: (name) => `🔒 Acceso IA (${name})`,
      requirement_footer: (desc) => `Requisito: ${desc}`,
      title_rules: '📜 Consulta de Reglas del Servidor',
      title_server: '🧭 Guía del Servidor y FAQ',
      title_chat: '🤖 Conversación con IA',
      title_default: '🤖 Asistente IA',
      title_askrules: '📜 Asistente de Reglas (IA)',
      your_input: 'Tu Entrada',
      question_label: 'Pregunta',
      answer_label: 'Respuesta',
      footer_level: (lvl, name, quota) => `Nivel ${lvl}: ${name} • Cuota: ${quota}`,
      fallback_rules_found: (lines) => `💡 **Reglas encontradas para tu pregunta:**\n${lines}`,
      fallback_rules_general: (guild, text) => `ℹ️ **Reglas de ${guild}:**\n${text}...`,
      fallback_no_rules: 'No hay reglas registradas.',
      fallback_server: (guild, members, channels) =>
        `ℹ️ **Información de ${guild}:**\n• Miembros: **${members}**\n• Canales de texto: **${channels}**\n\n*(Activa AI_API_KEY en .env para recomendaciones inteligentes)*`,
      fallback_chat: (name) => `🤖 ¡Hola ${name}! Soy la IA de FlakeVerify. Para usar el chat libre, un administrador debe configurar \`AI_API_KEY\` en \`.env\`.`,
      err_no_response: '❌ No se recibió respuesta de la IA.',
      err_unknown_provider: '⚠️ Proveedor AI_PROVIDER desconocido en .env.',
      err_query_failed: (msg) => `⚠️ Falló la consulta a la IA (${msg}). Inténtalo de nuevo en unos minutos.`,
    },

    // ── /scanfile & File Scanner ────────────────────────────────────────────
    scanfile: {
      title_clean: '✅ Escaneo VirusTotal: Archivo Limpio',
      title_malicious: '🚨 Alerta VirusTotal: ¡Archivo Malicioso Detectado!',
      desc_clean: (name) => `El archivo **\`${name}\`** fue analizado y clasificado como seguro.`,
      desc_malicious: (name) => `⚠️ **¡Precaución antes de descargar!** Se detectaron amenazas en el archivo **\`${name}\`**.`,
      field_filename: '📁 Nombre del Archivo',
      field_size: '📦 Tamaño',
      field_author: '👤 Autor',
      author_direct: 'Subida Directa',
      field_detection: '🛡️ Tasa de Detección',
      field_suspicious: '⚠️ Sospechoso',
      field_hash: '🔗 Hash SHA-256',
      hash_unknown: 'Desconocido',
      field_report: '🌐 Informe VirusTotal',
      report_link: (url) => `[Ver informe completo](${url})`,
      report_none: 'Sin enlace disponible',
      err_msg_not_found: (input) => `❌ No se pudo encontrar el mensaje con ID/enlace \`${input}\` en este canal.`,
      err_no_file:
        '❌ **¡No se encontró ningún archivo para escanear!**\n' +
        '• **Opción 1:** Clic derecho en el mensaje ➔ *Apps* ➔ **Scan File (VirusTotal)**\n' +
        '• **Opción 2:** Responde al mensaje escribiendo `!scanfile`\n' +
        '• **Opción 3:** `/scanfile message: [Enlace o ID del mensaje]`\n' +
        '• **Opción 4:** `/scanfile file: [Adjuntar archivo directamente]`',
      err_context_no_file: '❌ El mensaje seleccionado no contiene archivos adjuntos.',
      err_no_api_key: '⚠️ No se ha configurado la clave API de VirusTotal (`VIRUSTOTAL_API_KEY` en `.env`).',
      alert_title: '☣️ ALERTA DE MALWARE: ¡Archivo Adjunto Peligroso!',
      alert_desc: (tag, id, name, kb, mal, total, link, banned) =>
        `**Usuario:** ${tag} (<@${id}>)\n` +
        `**Archivo:** \`${name}\` (${kb} KB)\n` +
        `**Detecciones VirusTotal:** 🔴 **${mal}/${total}**\n` +
        `**Informe:** [Análisis VirusTotal](${link})\n` +
        `**Acción:** Mensaje eliminado y ${banned ? 'usuario baneado' : 'aislamiento aplicado'}.`,
    },

    // ── /scanlink & Link Scanner ────────────────────────────────────────────
    scanlink: {
      invite_status_clean: '🟢 Seguro y Válido',
      invite_status_high: '🔴 Riesgo Alto / Peligroso',
      invite_status_suspicious: '🟡 Sospechoso / Precaución',
      field_invite_code: '🔗 Código de Invitación',
      field_security_status: '🛡️ Estado de Seguridad',
      field_risk_score: '📊 Puntuación de Riesgo',
      field_author: '👤 Autor',
      field_server_name: '🏠 Nombre del Servidor',
      field_members: '👥 Miembros',
      members_val: (total, online) => `${total} (En línea: ${online})`,
      field_server_age: '📅 Antigüedad del Servidor',
      age_val: (days) => `${days} días`,
      unknown: 'Desconocido',
      field_server_status: '⚠️ Estado del Servidor',
      invite_expired: 'La invitación ha expirado o no es válida',
      field_flags: '🚩 Alertas Detectadas',
      invite_flags: {
        invite_nsfw_server: '🔞 Declarado como servidor NSFW',
        invite_new_server: '🆕 Servidor extremadamente nuevo (< 7 días)',
        invite_low_members: '👻 Muy pocos miembros (< 5)',
        invite_suspicious_server_name: '⚠️ Nombre de servidor sospechoso (Nitro/Crypto/Free)',
        invite_known_bad: '🚨 Servidor de estafa conocido',
        invite_no_description_no_icon: 'ℹ️ Sin icono ni descripción del servidor',
      },
      invite_title_clean: '✅ Verificación de Invitación Discord: Segura',
      invite_title_warn: '🚨 Verificación de Invitación Discord: ¡Advertencia!',
      invite_desc_clean: (name) => `El servidor de Discord **${name}** no muestra riesgos evidentes de seguridad.`,
      invite_desc_warn: '⚠️ **¡Precaución al unirte!** Se detectaron posibles factores de riesgo en esta invitación.',
      url_title_clean: '✅ Escaneo de Enlace VirusTotal: Limpio',
      url_desc_clean: 'El enlace fue verificado en VirusTotal y **no se detectaron amenazas**.',
      url_title_malicious: '🚨 Escaneo de Enlace VirusTotal: ¡ENLACE MALICIOSO!',
      url_desc_malicious: '⚠️ **¡NO HAGAS CLIC!** ¡Este enlace fue clasificado como **malicioso/phishing**!',
      url_title_suspicious: '⚠️ Escaneo de Enlace VirusTotal: Enlace Sospechoso',
      url_desc_suspicious: 'Precaución: Varios motores de seguridad marcan este enlace como sospechoso.',
      url_title_unknown: 'ℹ️ Escaneo de Enlace VirusTotal: URL Desconocida',
      url_desc_unknown: 'Este enlace aún no ha sido registrado en VirusTotal. Visítalo solo si confías en la fuente.',
      field_checked_url: '🔗 URL Analizada',
      field_redirect: '🔀 Redirección Final',
      field_detection: '🛡️ Tasa de Detección',
      not_scanned_yet: 'Aún no escaneado',
      field_suspicious: '⚠️ Sospechoso',
      field_page_title: '📄 Título de Página',
      field_categories: '🏷️ Categorías',
      field_report: '🌐 Informe VirusTotal',
      report_link: (url) => `[Ver informe completo](${url})`,
      err_msg_not_found: (input) => `❌ No se encontró el mensaje con ID/enlace \`${input}\` en este canal.`,
      err_no_link:
        '❌ **¡No se encontró ningún enlace para escanear!**\n' +
        '• **Opción 1:** Clic derecho en el mensaje ➔ *Apps* ➔ **Scan Link (VirusTotal)**\n' +
        '• **Opción 2:** Responde al mensaje con `!scanlink` o `/scanlink`\n' +
        '• **Opción 3:** `/scanlink url: [Pegar URL aquí]`\n' +
        '• **Opción 4:** `/scanlink message: [Enlace o ID del mensaje]`',
      err_context_empty: '❌ El mensaje seleccionado no contiene texto.',
      err_context_no_link: '❌ El mensaje seleccionado no contiene enlaces ni invitaciones de Discord.',
      err_no_api_key: '⚠️ No se ha configurado la clave API de VirusTotal (`VIRUSTOTAL_API_KEY` en `.env`).',
    },

    // ── Message Handler & Auto-Moderation ───────────────────────────────────
    messageCreate: {
      reply_no_link: '❌ El mensaje respondido no contiene ningún enlace ni invitación de Discord.',
      reply_no_file: '❌ El mensaje respondido no contiene ningún archivo adjunto ni enlace.',
      reply_no_any: '❌ El mensaje respondido no contiene ni enlaces ni archivos adjuntos.',
      scanning_link: '🔍 *Verificando enlace / invitación con VirusTotal... Por favor espera.*',
      scanning_file: '🔍 *Verificando archivo adjunto con VirusTotal... Por favor espera.*',
      link_deleted_warn: (userId) => `🚫 <@${userId}>, publicar enlaces o invitaciones no está permitido para no administradores.`,
      link_deleted_log_title: '🔗 Enlace Eliminado Automáticamente',
      link_deleted_log_desc: (tag, id, chId, content) =>
        `**Usuario:** ${tag} (<@${id}>)\n**Canal:** <#${chId}>\n**Contenido:** ${content}`,
    },
    moderation: {
      raid_kick_reason: 'Anti-Raid: El servidor está en modo de bloqueo por raid',
      raid_btn_kick_all: '🔨 Expulsar a todos los participantes del Raid',
      raid_btn_lift: '✅ Finalizar modo Raid / Bloqueo',
      raid_alert_title: '🚨 ALERTA ANTI-RAID: ¡Raid Detectado!',
      raid_alert_desc: (count) =>
        `**Atención Equipo:** ¡Se ha detectado una oleada masiva de entradas!\n\n` +
        `> **Entradas:** ${count} cuentas nuevas en menos de 10 segundos.\n` +
        `> **Estado:** El servidor está en **Auto-Bloqueo** durante 5 minutos.\n` +
        `> Las nuevas entradas son rechazadas automáticamente por seguridad.`,
      raid_lifted: '✅ El bloqueo Anti-Raid ha sido desactivado.',
      raid_kicked_all: (count) => `🔨 **${count}** cuentas del raid fueron expulsadas exitosamente.`,
      spam_reason_rate: (count, secs) => `Anti-Spam: Demasiados mensajes (${count} en ${secs}s)`,
      spam_reason_dup: (count) => `Anti-Spam: Mensajes repetidos (${count}x texto idéntico)`,
      spam_warn: (userId, reason) => `⚠️ <@${userId}> ha sido silenciado por 5 minutos (**Motivo:** ${reason}).`,
      filter_categories: {
        racism: 'Racismo / Discurso de Odio',
        sexism: 'Sexismo / Acoso',
        threats: 'Amenazas / Violencia',
        malicious_links: 'Enlace Malicioso / IP-Logger / Scam',
      },
      filter_warn: (userId, cat) => `🛡️ <@${userId}>, tu mensaje fue eliminado (**Infracción:** ${cat}).`,
      filter_log_title: (cat) => `⚠️ Mensaje Filtrado (${cat})`,
      filter_log_desc: (tag, id, chId, cat, content) =>
        `**Usuario:** ${tag} (<@${id}>)\n**Canal:** <#${chId}>\n**Categoría:** \`${cat}\`\n**Contenido (oculto):** ||${content}||`,
    },
    ads: [
      {
        title: '⚡ Patrocinado: FlakeCloud Hosting',
        text: 'Alojamiento de bots de Discord de alto rendimiento con 99.9% de actividad desde 1,99€/mes.',
        url: 'https://flake.example.com/hosting',
      },
      {
        title: '🛡️ Mejora a FlakeVerify Premium',
        text: 'Activa asistencia IA, protección automática de archivos y seguridad anti-raid con /premium.',
        url: 'https://flake.example.com/premium',
      },
      {
        title: '🌐 Copias de Seguridad del Servidor',
        text: 'Protege roles, canales y ajustes con instantáneas automáticas en la nube.',
        url: 'https://flake.example.com/backup',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 🇫🇷 FRANÇAIS (fr)
  // ═══════════════════════════════════════════════════════════════════════════
  fr: {
    // ── DM Verification & CAPTCHA ───────────────────────────────────────────
    verify_title: '🔐 Vérification du Serveur',
    verify_intro: (guild) => `Bienvenue sur **${guild}** !\nPour accéder au serveur, vous devez vous vérifier. Résolvez le CAPTCHA suivant :`,
    verify_instruction: 'Cliquez sur le bouton ci-dessous et entrez le **code** affiché dans l\'image :',
    verify_button: '✏️ Entrer le code',
    verify_timeout: '⏰ La vérification a expiré. Veuillez rejoindre le serveur à nouveau.',
    verify_success: '✅ Vous avez été vérifié avec succès ! Vous avez maintenant accès au serveur.',
    verify_wrong: (left) => `❌ Code incorrect ! Veuillez entrer le nouveau code ci-dessous. Il vous reste **${left}** tentative(s).`,
    verify_banned: '🚫 Vous avez été expulsé du serveur après trop de tentatives échouées.',
    verify_modal_title: 'Entrer le CAPTCHA',
    verify_modal_label: 'Entrez le code de l\'image',
    verify_modal_placeholder: 'ex. X4K9P',
    review_needed: '⚠️ Votre profil a été signalé pour **vérification manuelle**. Un membre de l\'équipe l\'examinera bientôt.',
    auto_ban_dm: (guild) => `🚫 Vous avez été automatiquement banni de **${guild}** en raison de contenu frauduleux détecté sur votre profil.`,
    not_your_verification: '❌ Ce n\'est pas votre vérification.',
    no_pending_verification: '⚠️ Aucune vérification en attente trouvée. Veuillez rejoindre le serveur à nouveau.',
    invalid_session: '❌ Session invalide.',
    already_verified: '✅ Vous êtes déjà vérifié pour tous les serveurs utilisant ce bot !',

    // ── Team Alerts & Profile Flags ─────────────────────────────────────────
    team_alert_title: '🚨 L\'utilisateur Nécessite une Vérification Manuelle',
    team_join_info: '**Nouvel Utilisateur Rejoint**',
    team_account_age: (days) => `Âge du compte : **${days} jours**`,
    team_created: 'Créé',
    team_risk_score: 'Score de Risque',
    team_flags: 'Signalements',
    team_invites_header: '**Invitations Discord dans Bio/Statut :**',
    team_invite_invalid: '❌ Invalide/Expirée',
    team_invite_age: (days) => `${days}j d'ancienneté`,
    team_invite_members: (count) => `${count} membres`,
    team_approve: '✅ Approuver',
    team_ban: '🔨 Bannir',
    team_kick: '👢 Expulser',
    team_action_approve: (mod, user) => `✅ **${user}** a été vérifié manuellement par ${mod}.`,
    team_action_ban: (mod, user) => `🔨 **${user}** a été banni par ${mod}.`,
    team_action_kick: (mod, user) => `👢 **${user}** a été expulsé par ${mod}.`,
    team_user_left: '❌ L\'utilisateur n\'est plus sur le serveur.',
    flag_new_account: '⚠️ Compte très récent',
    flag_suspicious_name: '⚠️ Nom/pseudo suspect',
    flag_bio_age: (age) => `🔞 Âge dans la bio : ${age} ans (mineur)`,
    flag_scam_link: (url) => `🔗 Lien d'arnaque détecté : ${url}`,
    flag_suspicious_bio: '📝 Contenu de bio suspect',
    flag_suspicious_status: '💬 Statut personnalisé suspect',
    flag_suspicious_discord_invite: '📨 Invitation Discord suspecte dans le profil/statut',
    flag_no_avatar: '🖼️ Pas de photo de profil',
    flag_default_avatar: '🖼️ Photo de profil par défaut',
    flag_dm_closed: '📭 Messages privés (MP) fermés',

    // ── General / Permissions / Errors ──────────────────────────────────────
    lang_select: 'Choisir la langue',
    lang_selected: (lang) => `🌐 Langue définie sur **${lang}**.`,
    err_generic: '❌ Une erreur inattendue est survenue.',
    err_admin_only_setup: '❌ Seuls les administrateurs peuvent modifier la configuration.',
    err_admin_only_settings: '❌ Seuls les administrateurs peuvent modifier les paramètres du serveur.',
    err_no_mod_perm: '❌ Vous n\'avez pas les permissions de modération.',
    err_no_kick_perm: '❌ Vous n\'avez pas la permission d\'expulser des membres.',

    // ── /setup Dashboard & Modals ───────────────────────────────────────────
    setup: {
      done: '✅ Le bot a été configuré pour ce serveur.',
      container1_title: '# 🛠️ Configuration FlakeVerify — 1. Rôles, Salons & Langue\n*Cliquez sur le bouton à droite d\'un paramètre pour le modifier via une fenêtre popup.*',
      container2_title: '# ⚙️ Configuration — 2. Seuils & Règlement IA',
      current_label: 'Actuel',
      not_set_required: '❌ **Non défini** *(Requis)*',
      role_title: '🔐 Rôle Vérifié',
      role_desc: 'Rôle attribué après une vérification réussie.',
      role_btn: '✏️ Définir le rôle',
      team_title: '📢 Salon d\'Équipe & Modération',
      team_desc: 'Salon pour les alertes de vérification, avertissements de raid et validations.',
      team_btn: '📢 Définir le salon',
      log_title: '📋 Journal d\'Audit & Modération',
      log_desc: 'Salon optionnel pour les journaux détaillés de modération et de suppression de liens.',
      log_none: '⚪ *Aucun salon de log séparé (Optionnel)*',
      log_btn: '📋 Modifier le salon',
      lang_title: '🌐 Langue par Défaut du Bot',
      lang_desc: 'Langue pour les messages du serveur, tableaux de bord, commandes et nouveaux CAPTCHAs.',
      lang_btn: '🌐 Changer la langue',
      age_title: '📅 Âge Minimum du Compte',
      age_desc: 'Les comptes plus récents seront signalés pour vérification par l\'équipe.',
      age_value: (days) => `**${days} jours**`,
      age_btn: '📅 Changer l\'âge',
      timeout_title: '⏰ Délai d\'Expiration de Vérification',
      timeout_desc: 'Délai en minutes pour résoudre le CAPTCHA.',
      timeout_value: (mins) => `**${mins} minutes**`,
      timeout_btn: '⏰ Changer le délai',
      rules_title: '📜 Règlement Officiel du Serveur',
      rules_desc: 'Base de connaissances pour l\'assistant IA (`/askrules` & `/ai rules`).',
      rules_none: '⚪ *Aucun règlement officiel configuré (Optionnel)*',
      rules_btn: '📝 Éditer les règles',
      status_ready: '✅ **Statut :** Le bot est entièrement configuré et opérationnel !\n💡 *Astuce : Utilisez `/settings` pour gérer les modules comme l\'Anti-Spam ou l\'Anti-Raid.*',
      status_incomplete: '⚠️ **Statut :** Incomplet ! Veuillez configurer au moins le **Rôle Vérifié** et le **Salon d\'Équipe**.',
      modal_role_title: 'Choisir le Rôle Vérifié',
      modal_role_label: 'Nom du rôle, @Rôle ou ID du rôle',
      modal_role_placeholder: 'ex. Verified ou 123456789012345678',
      modal_team_title: 'Choisir le Salon d\'Équipe',
      modal_team_label: 'Nom du salon, #salon ou ID',
      modal_team_placeholder: 'ex. mod-alerts ou 123456789012345678',
      modal_log_title: 'Configurer le Salon de Log',
      modal_log_label: 'Nom ou ID du salon (vide = désactivé)',
      modal_log_placeholder: 'ex. audit-log ou laisser vide',
      modal_lang_title: 'Changer la Langue par Défaut',
      modal_lang_label: 'Code de langue : de, en, es ou fr',
      modal_lang_placeholder: 'de, en, es ou fr',
      modal_age_title: 'Âge Minimum du Compte',
      modal_age_label: 'Nombre de jours (0-365)',
      modal_age_placeholder: 'ex. 30',
      modal_timeout_title: 'Délai de Vérification',
      modal_timeout_label: 'Minutes (1-60)',
      modal_timeout_placeholder: 'ex. 10',
      modal_rules_title: 'Éditer le Règlement du Serveur',
      modal_rules_label: 'Texte du règlement pour l\'IA (/askrules)',
      modal_rules_placeholder: 'Entrez le règlement de votre serveur ici...',
      err_role_not_found: (val) => `❌ Le rôle "${val}" est introuvable. Vérifiez le nom ou utilisez l'ID du rôle.`,
      err_channel_not_found: (val) => `❌ Le salon "${val}" est introuvable. Vérifiez le nom ou utilisez l'ID du salon.`,
      err_invalid_lang: '❌ Langue invalide. Veuillez entrer `de`, `en`, `es` ou `fr`.',
      err_invalid_days: '❌ Veuillez entrer un nombre de jours valide entre 0 et 365.',
      err_invalid_mins: '❌ Veuillez entrer un nombre de minutes valide entre 1 et 60.',
    },

    // ── /settings Dashboard ─────────────────────────────────────────────────
    settings: {
      page1_header: '# 🛡️ Paramètres — Page 1/2 : Protection de Base & Filtres\nModules essentiels de vérification et de modération pour votre serveur.\n*Utilisez les onglets ci-dessous pour basculer entre Protection de Base, Modules Premium et Vue Compacte.*',
      page2_header: (active) => `# ⭐ Paramètres — Page 2/2 : Premium, IA & Raid ${active ? '🟢' : '🔒'}\nModules de sécurité avancés, assistant IA et gestion des annonces.\n*Utilisez les onglets ci-dessous pour basculer entre Protection de Base, Modules Premium et Vue Compacte.*`,
      group1_header: '# 🛡️ Groupe 1 : Protection de Base & Modération\n*Cliquez sur le bouton à droite d\'un paramètre pour l\'activer ou le désactiver.*',
      group2_header: (active) => `# ⭐ Groupe 2 : Sécurité Avancée, IA & Premium ${active ? '(Actif)' : ''}`,
      upgrade_title: '### ⭐ Débloquer FlakeVerify Premium',
      upgrade_desc: 'Avec **Premium**, débloquez l\'**Assistance IA**, l\'**Analyse Automatique VirusTotal**, le **Système Anti-Raid** et le **Mode Sans Publicité**.',
      upgrade_desc_short: 'Débloquez l\'Assistance IA, l\'analyse VirusTotal automatique, l\'Anti-Raid & le mode sans pub !',
      status_enabled: '*Statut actuel : **Activé***',
      status_disabled: '*Statut actuel : **Désactivé***',
      status_locked_invert: '*Statut actuel : **Activé** (🔒 Désactivation réservée au Premium)*',
      status_locked: '*Statut actuel : **Désactivé** (🔒 Requiert Premium)*',
      btn_on: 'OUI 🟢',
      btn_off: 'NON 🔴',
      nav_page1: '🛡️ 1. Protection de Base (5)',
      nav_page2: '⭐ 2. Premium & IA (4)',
      nav_all: '📋 Compact (Tout)',
      items: {
        enable_captcha: {
          name: '🔐 CAPTCHA à l\'Arrivée',
          desc: 'Demande la résolution d\'un CAPTCHA par message privé lors de l\'arrivée.',
        },
        auto_delete_links: {
          name: '🚫 Suppression Automatique des Liens',
          desc: 'Supprime automatiquement les URL et invitations publiées par les non-administrateurs.',
        },
        anti_spam: {
          name: '⚡ Protection Anti-Spam',
          desc: 'Bloque les spams de messages et les doublons répétés avec exclusion temporaire.',
        },
        auto_ban_scam: {
          name: '🔨 Auto-Ban Anti-Arnaque',
          desc: 'Bannit les comptes contenant des liens malveillants, malwares ou serveurs d\'arnaque.',
        },
        filter_toxic_messages: {
          name: '💬 Filtre Anti-Toxicité & Haine',
          desc: 'Filtre le racisme, le sexisme, les insultes et les menaces en temps réel.',
        },
        anti_raid: {
          name: '🛡️ Système Anti-Raid ⭐ Premium',
          desc: 'Détecte les vagues d\'arrivées massives et active un verrouillage temporaire du serveur.',
        },
        file_scan: {
          name: '☣️ Analyse Automatique des Fichiers (VirusTotal) ⭐ Premium',
          desc: 'Analyse automatiquement chaque pièce jointe envoyée pour détecter les virus.',
        },
        ai_moderation: {
          name: '🤖 Assistance IA (/ai & /askrules) ⭐ Premium',
          desc: 'Active l\'assistant IA multiniveau, l\'aide sur le règlement et le guide du serveur.',
        },
        show_ads: {
          name: '📢 Mentions Sponsorisées ⭐ Premium (Sans Pub)',
          desc: 'Affiche de discrets pieds de page partenaires sous les commandes (Désactivation Premium).',
        },
      },
    },

    // ── /scan, /verifystatus, /unverify ─────────────────────────────────────
    scan: {
      user_not_found: '❌ Utilisateur introuvable.',
      title: (tag) => `🔍 Analyse du Profil : ${tag}`,
      risk_score: 'Score de Risque',
      auto_action: 'Action Auto',
      globally_verified: 'Vérifié Globalement',
      flags: 'Signalements',
      scam_urls: 'URLs d\'Arnaque',
      custom_status: 'Statut Personnalisé',
      discord_invites: 'Invitations Discord',
      yes: '✅ Oui',
      no: '❌ Non',
      none: 'Aucun',
      none_ok: '✅ Aucun',
      invalid_invite: '❌ Invalide',
    },
    verifystatus: {
      title: (tag) => `🔐 Statut de Vérification : ${tag}`,
      global_verified: 'Vérifié Globalement',
      pending: 'En Attente',
      attempts: 'Tentatives',
      yes: '✅ Oui',
      no: '❌ Non',
      pending_yes: (score) => `⏳ Oui (Risque : ${score})`,
      pending_no: 'Non',
    },
    unverify: {
      success: (tag) => `✅ **${tag}** a été dé-vérifié globalement.`,
    },

    // ── /premium & Premium Gate ─────────────────────────────────────────────
    premium: {
      title: '⭐ Aperçu FlakeVerify Premium',
      desc_active: (tier) => `🎉 Ce serveur possède actuellement le statut **${tier}** !\nToutes les fonctionnalités avancées de sécurité et d'IA sont débloquées.`,
      desc_free: 'Ce serveur utilise actuellement le **Plan FREE**.\nPassez à **FlakeVerify Premium** pour débloquer tous les modules de sécurité et d\'IA !',
      field_plan: 'Plan Actuel',
      field_expires: 'Valable jusqu\'au',
      field_status: 'Statut',
      expires_unlimited: 'Illimité / Abonnement actif',
      status_active: '🟢 Actif',
      status_free: '🔒 Standard (Free)',
      features_title: '✨ Fonctionnalités Exclusives Premium',
      features_list:
        '• **🤖 Assistance & Modération IA (`/ai` & `/askrules`)**\n' +
        '• **☣️ Analyse Automatique des Fichiers via VirusTotal**\n' +
        '• **🛡️ Protection Anti-Raid Avancée & Verrouillage Auto**\n' +
        '• **🚫 Sans Publicité (Désactiver les mentions sponsorisées)**\n' +
        '• **⚡ Requêtes IA Illimitées & Traitement Prioritaire**',
      gate_title: '⭐ FlakeVerify Premium Requis',
      gate_desc: (label) =>
        `La fonctionnalité **${label}** est exclusivement réservée aux serveurs **FlakeVerify Premium**.\n\n` +
        `Débloquez tous les modules de sécurité Premium, l'assistance IA, l'analyse VirusTotal automatique et le mode sans publicité directement sur Discord :`,
      feature_labels: {
        AI_MODERATION: '🤖 Assistance IA & Règlement (/ai & /askrules)',
        AUTOMATIC_FILE_SCAN: '☣️ Analyse Automatique VirusTotal',
        ADVANCED_ANTI_RAID: '🛡️ Protection Anti-Raid Avancée',
        NO_ADS: '🚫 Mode Sans Publicité',
        CUSTOM_BRANDING: '🎨 Marque Personnalisée',
        EXTENDED_AUDIT_LOG: '📋 Journal d\'Audit Étendu',
      },
    },

    // ── /ai, /askrules & AI Service ─────────────────────────────────────────
    ai: {
      levels: {
        RULES: { name: 'Règlement du Serveur', desc: 'Informations sur le règlement officiel pour tous les membres.' },
        SERVER: { name: 'Guide du Serveur & FAQ', desc: 'Questions sur les salons, rôles, sujets et événements du serveur.' },
        CHAT: { name: 'Chat IA Libre', desc: 'Discussion libre, brainstorming et aide avec l\'IA.' },
      },
      invalid_level: 'Niveau d\'IA invalide.',
      err_not_verified: (name) => `🔒 **Condition non remplie :** Pour utiliser **${name}**, vous devez être vérifié sur le serveur. Terminez la vérification par MP.`,
      err_account_age: (name, reqDays, userDays) => `⏳ **Condition non remplie :** Pour utiliser **${name}**, votre compte Discord doit avoir au moins **${reqDays} jours** (votre compte : ${userDays} jours).`,
      err_cooldown: (secs) => `⏱️ **Veuillez patienter :** Vous pourrez réutiliser cette commande dans **${secs} secondes**.`,
      err_daily_limit: (limit, name) =>
        `🛑 **Limite quotidienne atteinte :** Vous avez utilisé votre quota de **${limit} requêtes** aujourd'hui pour *${name}*.\n\n` +
        `💡 *Astuce : Les Boosters, Modérateurs et serveurs **Premium** bénéficient d'un accès illimité à toutes les fonctions IA.*`,
      quota_zero: '0 restant',
      quota_unlimited: 'Illimité (VIP/Booster/Premium)',
      access_locked_title: (name) => `🔒 Accès IA (${name})`,
      requirement_footer: (desc) => `Condition : ${desc}`,
      title_rules: '📜 Assistant Règlement du Serveur',
      title_server: '🧭 Guide du Serveur & FAQ',
      title_chat: '🤖 Conversation IA',
      title_default: '🤖 Assistant IA',
      title_askrules: '📜 Assistant Règlement (IA)',
      your_input: 'Votre Saisie',
      question_label: 'Question',
      answer_label: 'Réponse',
      footer_level: (lvl, name, quota) => `Niveau ${lvl} : ${name} • Quota : ${quota}`,
      fallback_rules_found: (lines) => `💡 **Règles trouvées pour votre question :**\n${lines}`,
      fallback_rules_general: (guild, text) => `ℹ️ **Règlement de ${guild} :**\n${text}...`,
      fallback_no_rules: 'Aucun règlement enregistré.',
      fallback_server: (guild, members, channels) =>
        `ℹ️ **Infos du serveur ${guild} :**\n• Membres : **${members}**\n• Salons textuels : **${channels}**\n\n*(Activez AI_API_KEY dans .env pour des recommandations intelligentes)*`,
      fallback_chat: (name) => `🤖 Bonjour ${name} ! Je suis l'IA FlakeVerify. Pour discuter librement, un administrateur doit configurer \`AI_API_KEY\` dans \`.env\`.`,
      err_no_response: '❌ Aucune réponse reçue de l\'IA.',
      err_unknown_provider: '⚠️ Fournisseur AI_PROVIDER inconnu dans .env.',
      err_query_failed: (msg) => `⚠️ Échec de la requête IA (${msg}). Veuillez réessayer dans quelques instants.`,
    },

    // ── /scanfile & File Scanner ────────────────────────────────────────────
    scanfile: {
      title_clean: '✅ Analyse VirusTotal : Fichier Sain',
      title_malicious: '🚨 Alerte VirusTotal : Fichier Malveillant Détecté !',
      desc_clean: (name) => `Le fichier **\`${name}\`** a été vérifié et classé comme sûr.`,
      desc_malicious: (name) => `⚠️ **Attention avant de télécharger !** Des menaces ont été signalées sur le fichier **\`${name}\`**.`,
      field_filename: '📁 Nom du Fichier',
      field_size: '📦 Taille',
      field_author: '👤 Auteur',
      author_direct: 'Envoi Direct',
      field_detection: '🛡️ Taux de Détection',
      field_suspicious: '⚠️ Suspect',
      field_hash: '🔗 Hash SHA-256',
      hash_unknown: 'Inconnu',
      field_report: '🌐 Rapport VirusTotal',
      report_link: (url) => `[Voir le rapport complet](${url})`,
      report_none: 'Aucun lien disponible',
      err_msg_not_found: (input) => `❌ Le message avec l'ID/lien \`${input}\` est introuvable dans ce salon.`,
      err_no_file:
        '❌ **Aucun fichier à analyser trouvé !**\n' +
        '• **Option 1 :** Clic droit sur le message ➔ *Apps* ➔ **Scan File (VirusTotal)**\n' +
        '• **Option 2 :** Répondez au message avec `!scanfile`\n' +
        '• **Option 3 :** `/scanfile message: [Lien ou ID du message]`\n' +
        '• **Option 4 :** `/scanfile file: [Joindre un fichier directement]`',
      err_context_no_file: '❌ Le message sélectionné ne contient aucune pièce jointe.',
      err_no_api_key: '⚠️ Aucune clé API VirusTotal configurée (`VIRUSTOTAL_API_KEY` dans `.env`).',
      alert_title: '☣️ ALERTE MALWARE : Pièce Jointe Malveillante Détectée !',
      alert_desc: (tag, id, name, kb, mal, total, link, banned) =>
        `**Utilisateur :** ${tag} (<@${id}>)\n` +
        `**Fichier :** \`${name}\` (${kb} KB)\n` +
        `**Détections VirusTotal :** 🔴 **${mal}/${total}**\n` +
        `**Rapport :** [Analyse VirusTotal](${link})\n` +
        `**Action :** Message supprimé & ${banned ? 'utilisateur banni' : 'exclusion temporaire appliquée'}.`,
    },

    // ── /scanlink & Link Scanner ────────────────────────────────────────────
    scanlink: {
      invite_status_clean: '🟢 Sûr & Valide',
      invite_status_high: '🔴 Risque Élevé / Dangereux',
      invite_status_suspicious: '🟡 Suspect / Prudence Recommandée',
      field_invite_code: '🔗 Code d\'Invitation',
      field_security_status: '🛡️ Statut de Sécurité',
      field_risk_score: '📊 Score de Risque',
      field_author: '👤 Auteur',
      field_server_name: '🏠 Nom du Serveur',
      field_members: '👥 Membres',
      members_val: (total, online) => `${total} (En ligne : ${online})`,
      field_server_age: '📅 Âge du Serveur',
      age_val: (days) => `${days} jours`,
      unknown: 'Inconnu',
      field_server_status: '⚠️ Statut du Serveur',
      invite_expired: 'L\'invitation a expiré ou est invalide',
      field_flags: '🚩 Signalements Détectés',
      invite_flags: {
        invite_nsfw_server: '🔞 Déclaré comme serveur NSFW',
        invite_new_server: '🆕 Serveur extrêmement récent (< 7 jours)',
        invite_low_members: '👻 Très peu de membres (< 5)',
        invite_suspicious_server_name: '⚠️ Nom de serveur suspect (Nitro/Crypto/Free)',
        invite_known_bad: '🚨 Serveur d\'arnaque connu',
        invite_no_description_no_icon: 'ℹ️ Aucune icône ni description de serveur',
      },
      invite_title_clean: '✅ Vérification d\'Invitation Discord : Sûre',
      invite_title_warn: '🚨 Vérification d\'Invitation Discord : Attention !',
      invite_desc_clean: (name) => `Le serveur Discord **${name}** ne présente aucun risque évident de sécurité.`,
      invite_desc_warn: '⚠️ **Prudence avant de rejoindre !** Des facteurs de risque potentiels ont été détectés.',
      url_title_clean: '✅ Analyse de Lien VirusTotal : Sain',
      url_desc_clean: 'Le lien a été vérifié via VirusTotal et **aucune menace** n\'a été détectée.',
      url_title_malicious: '🚨 Analyse de Lien VirusTotal : LIEN MALVEILLANT DÉTECTÉ !',
      url_desc_malicious: '⚠️ **NE CLIQUEZ PAS !** Ce lien a été classé comme **malveillant/phishing** !',
      url_title_suspicious: '⚠️ Analyse de Lien VirusTotal : Lien Suspect',
      url_desc_suspicious: 'Prudence : Plusieurs moteurs de sécurité signalent ce lien comme suspect.',
      url_title_unknown: 'ℹ️ Analyse de Lien VirusTotal : URL Inconnue',
      url_desc_unknown: 'Ce lien n\'a pas encore été analysé sur VirusTotal. Ne le visitez que si vous avez confiance.',
      field_checked_url: '🔗 URL Analysée',
      field_redirect: '🔀 Redirection Finale',
      field_detection: '🛡️ Taux de Détection',
      not_scanned_yet: 'Pas encore analysé',
      field_suspicious: '⚠️ Suspect',
      field_page_title: '📄 Titre de la Page',
      field_categories: '🏷️ Catégories',
      field_report: '🌐 Rapport VirusTotal',
      report_link: (url) => `[Voir le rapport complet](${url})`,
      err_msg_not_found: (input) => `❌ Le message avec l'ID/lien \`${input}\` est introuvable dans ce salon.`,
      err_no_link:
        '❌ **Aucun lien à analyser trouvé !**\n' +
        '• **Option 1 :** Clic droit sur le message ➔ *Apps* ➔ **Scan Link (VirusTotal)**\n' +
        '• **Option 2 :** Répondez au message avec `!scanlink` ou `/scanlink`\n' +
        '• **Option 3 :** `/scanlink url: [Coller l\'URL ici]`\n' +
        '• **Option 4 :** `/scanlink message: [Lien ou ID du message]`',
      err_context_empty: '❌ Le message sélectionné ne contient aucun texte.',
      err_context_no_link: '❌ Le message sélectionné ne contient aucun lien ni invitation Discord.',
      err_no_api_key: '⚠️ Aucune clé API VirusTotal configurée (`VIRUSTOTAL_API_KEY` dans `.env`).',
    },

    // ── Message Handler & Auto-Moderation ───────────────────────────────────
    messageCreate: {
      reply_no_link: '❌ Le message ciblé ne contient aucun lien ni invitation Discord à analyser.',
      reply_no_file: '❌ Le message ciblé ne contient aucune pièce jointe ni lien à analyser.',
      reply_no_any: '❌ Le message ciblé ne contient ni lien ni pièce jointe à analyser.',
      scanning_link: '🔍 *Analyse du lien / de l\'invitation via VirusTotal... Veuillez patienter.*',
      scanning_file: '🔍 *Analyse de la pièce jointe via VirusTotal... Veuillez patienter.*',
      link_deleted_warn: (userId) => `🚫 <@${userId}>, la publication de liens ou d'invitations est interdite aux non-administrateurs.`,
      link_deleted_log_title: '🔗 Lien Supprimé Automatiquement',
      link_deleted_log_desc: (tag, id, chId, content) =>
        `**Utilisateur :** ${tag} (<@${id}>)\n**Salon :** <#${chId}>\n**Contenu :** ${content}`,
    },
    moderation: {
      raid_kick_reason: 'Anti-Raid : Le serveur est actuellement en verrouillage anti-raid',
      raid_btn_kick_all: '🔨 Expulser tous les comptes du Raid',
      raid_btn_lift: '✅ Lever le verrouillage / Fin du mode Raid',
      raid_alert_title: '🚨 ALERTE ANTI-RAID : Raid Détecté !',
      raid_alert_desc: (count) =>
        `**Attention Équipe :** Un pic massif d'arrivées a été détecté !\n\n` +
        `> **Arrivées :** ${count} nouveaux comptes en moins de 10 secondes.\n` +
        `> **Statut :** Le serveur est en **Verrouillage Auto** pendant 5 minutes.\n` +
        `> Les nouvelles arrivées sont automatiquement rejetées par sécurité.`,
      raid_lifted: '✅ Le verrouillage Anti-Raid a été levé avec succès.',
      raid_kicked_all: (count) => `🔨 **${count}** comptes du raid ont été expulsés avec succès.`,
      spam_reason_rate: (count, secs) => `Anti-Spam : Trop de messages (${count} en ${secs}s)`,
      spam_reason_dup: (count) => `Anti-Spam : Messages dupliqués répétés (${count}x texte identique)`,
      spam_warn: (userId, reason) => `⚠️ <@${userId}> a été exclu temporairement pendant 5 minutes (**Raison :** ${reason}).`,
      filter_categories: {
        racism: 'Racisme / Discours de Haine',
        sexism: 'Sexisme / Harcèlement',
        threats: 'Menaces / Violence',
        malicious_links: 'Lien Malveillant / IP-Logger / Arnaque',
      },
      filter_warn: (userId, cat) => `🛡️ <@${userId}>, votre message a été supprimé (**Infraction :** ${cat}).`,
      filter_log_title: (cat) => `⚠️ Message Filtré (${cat})`,
      filter_log_desc: (tag, id, chId, cat, content) =>
        `**Utilisateur :** ${tag} (<@${id}>)\n**Salon :** <#${chId}>\n**Catégorie :** \`${cat}\`\n**Contenu (masqué) :** ||${content}||`,
    },
    ads: [
      {
        title: '⚡ Sponsorisé : FlakeCloud Hosting',
        text: 'Hébergement de bots Discord haute performance avec 99.9% de disponibilité dès 1,99€/mois.',
        url: 'https://flake.example.com/hosting',
      },
      {
        title: '🛡️ Passez à FlakeVerify Premium',
        text: 'Activez l\'assistance IA, la protection automatique des fichiers et la sécurité anti-raid avec /premium.',
        url: 'https://flake.example.com/premium',
      },
      {
        title: '🌐 Sauvegardes de Serveur Sécurisées',
        text: 'Protégez vos rôles, salons et paramètres avec des instantanés cloud automatisés.',
        url: 'https://flake.example.com/backup',
      },
    ],
  },
};

/**
 * Safely returns the locale object for a language code, defaulting to German ('de').
 * @param {string} [lang='de']
 * @returns {typeof locales.de}
 */
function getLocale(lang = 'de') {
  const code = String(lang || 'de').toLowerCase().trim();
  return locales[code] || locales.de;
}

module.exports = {
  ...locales,
  getLocale,
};
