// src/handlers/interactionCreate.js
const {
  ModalBuilder, TextInputBuilder, TextInputStyle,
  ActionRowBuilder, AttachmentBuilder,
} = require('discord.js');

const db = require('../services/database');
const { generateCode, renderCaptcha } = require('../services/captcha');
const { handleTeamButton } = require('../services/teamAlert');
const { IS_COMPONENTS_V2 } = require('../utils/componentsV2');
const { SETTINGS_METADATA, buildSettingsComponents } = require('../commands/settings');
const { buildSetupComponents } = require('../commands/setup');
const { assertFeature, getGuildTier } = require('../services/premium');
const { liftRaid, kickRaidJoiners } = require('../services/antiRaid');
const { buildCaptchaComponents } = require('./guildMemberAdd');
const { getLocale } = require('../locales');

const MAX_ATTEMPTS = 3;

function resolveRole(guild, input) {
  if (!input || !input.trim()) return null;
  const clean = input.replace(/[<@&>]/g, '').trim();
  const byId = guild.roles.cache.get(clean);
  if (byId) return byId;
  return guild.roles.cache.find(r => r.name.toLowerCase() === clean.toLowerCase()) || null;
}

function resolveChannel(guild, input) {
  if (!input || !input.trim()) return null;
  const clean = input.replace(/[<#>]/g, '').trim();
  const byId = guild.channels.cache.get(clean);
  if (byId) return byId;
  return guild.channels.cache.find(c => c.name.toLowerCase() === clean.toLowerCase()) || null;
}

async function handleInteraction(interaction) {
  // ── Slash Commands & Context Menu Commands ─────────────────────────────
  if (interaction.isChatInputCommand() || interaction.isMessageContextMenuCommand()) {
    const command = interaction.client.commands?.get(interaction.commandName);
    if (!command) return;
    try {
      await command.execute(interaction);
    } catch (err) {
      console.error('[Command]', err);
      if (err?.code === 10062 || err?.code === 40060) return; // Interaction expired or acknowledged by duplicate instance
      let errText = '❌ Ein Fehler ist aufgetreten.';
      try {
        if (interaction.guildId) {
          const cfg = await db.getServerConfig(interaction.guildId);
          errText = getLocale(cfg.language).err_generic;
        }
      } catch { /* ignore */ }
      const reply = { content: errText, flags: 64 };
      try {
        if (interaction.replied || interaction.deferred) await interaction.followUp(reply);
        else await interaction.reply(reply);
      } catch {
        // Silently ignore secondary reply failures
      }
    }
    return;
  }

  // ── Buttons ─────────────────────────────────────────────────────────────
  if (interaction.isButton()) {
    const [type, ...parts] = interaction.customId.split(':');

    // Setup Edit Button -> opens Modal Popup
    if (type === 'setup_edit') {
      const [guildId, fieldKey] = parts;
      const serverConfig = await db.getServerConfig(guildId);
      const strings = getLocale(serverConfig.language);

      if (!interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: strings.err_admin_only_setup, flags: 64 });
        return;
      }

      const s = strings.setup;
      const modal = new ModalBuilder()
        .setCustomId(`setup_modal:${guildId}:${fieldKey}`);

      const input = new TextInputBuilder().setCustomId('input_val');

      if (fieldKey === 'verified_role') {
        modal.setTitle(s.modal_role_title);
        input
          .setLabel(s.modal_role_label)
          .setPlaceholder(s.modal_role_placeholder)
          .setStyle(TextInputStyle.Short)
          .setRequired(true);
        if (serverConfig.verified_role_id) {
          const r = interaction.guild.roles.cache.get(serverConfig.verified_role_id);
          input.setValue(r ? r.name : serverConfig.verified_role_id);
        }
      } else if (fieldKey === 'team_channel') {
        modal.setTitle(s.modal_team_title);
        input
          .setLabel(s.modal_team_label)
          .setPlaceholder(s.modal_team_placeholder)
          .setStyle(TextInputStyle.Short)
          .setRequired(true);
        if (serverConfig.team_channel_id) {
          const ch = interaction.guild.channels.cache.get(serverConfig.team_channel_id);
          input.setValue(ch ? ch.name : serverConfig.team_channel_id);
        }
      } else if (fieldKey === 'log_channel') {
        modal.setTitle(s.modal_log_title);
        input
          .setLabel(s.modal_log_label)
          .setPlaceholder(s.modal_log_placeholder)
          .setStyle(TextInputStyle.Short)
          .setRequired(false);
        if (serverConfig.log_channel_id) {
          const ch = interaction.guild.channels.cache.get(serverConfig.log_channel_id);
          input.setValue(ch ? ch.name : serverConfig.log_channel_id);
        }
      } else if (fieldKey === 'language') {
        modal.setTitle(s.modal_lang_title);
        input
          .setLabel(s.modal_lang_label)
          .setPlaceholder(s.modal_lang_placeholder)
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(2)
          .setRequired(true)
          .setValue(serverConfig.language || 'de');
      } else if (fieldKey === 'min_account_days') {
        modal.setTitle(s.modal_age_title);
        input
          .setLabel(s.modal_age_label)
          .setPlaceholder(s.modal_age_placeholder)
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setValue(String(serverConfig.min_account_days ?? 30));
      } else if (fieldKey === 'timeout_minutes') {
        modal.setTitle(s.modal_timeout_title);
        input
          .setLabel(s.modal_timeout_label)
          .setPlaceholder(s.modal_timeout_placeholder)
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setValue(String(serverConfig.timeout_minutes ?? 10));
      } else if (fieldKey === 'rules_text') {
        modal.setTitle(s.modal_rules_title);
        input
          .setLabel(s.modal_rules_label)
          .setPlaceholder(s.modal_rules_placeholder)
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(false);
        if (serverConfig.rules_text) {
          input.setValue(serverConfig.rules_text.slice(0, 4000));
        }
      }

      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    // Interactive Components V2 Settings Page / View-Mode Switcher
    if (type === 'settings_page') {
      const [guildId, targetPage] = parts;
      const serverConfig = await db.getServerConfig(guildId);
      const strings = getLocale(serverConfig.language);

      if (!interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: strings.err_admin_only_settings, flags: 64 });
        return;
      }

      const { isPremium } = await getGuildTier(guildId, interaction, interaction.client);
      const components = buildSettingsComponents(guildId, serverConfig, isPremium, targetPage || '1');

      await interaction.update({
        components,
        flags: [IS_COMPONENTS_V2],
      });
      return;
    }

    // Interactive Components V2 Settings Toggle
    if (type === 'settings_toggle') {
      const [guildId, settingKey, currentPage] = parts;
      const serverConfig = await db.getServerConfig(guildId);
      const strings = getLocale(serverConfig.language);

      if (!interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: strings.err_admin_only_settings, flags: 64 });
        return;
      }

      // Check if this setting is restricted behind FlakeVerify Premium (SKU 1551618168630542479)
      const settingMeta = SETTINGS_METADATA.find(s => s.key === settingKey);
      if (settingMeta?.premiumFeature) {
        const hasAccess = await assertFeature(interaction, settingMeta.premiumFeature);
        if (!hasAccess) return;
      }

      await db.toggleServerSetting(guildId, settingKey);
      const updatedConfig = await db.getServerConfig(guildId);
      const { isPremium } = await getGuildTier(guildId, interaction, interaction.client);
      const components = buildSettingsComponents(guildId, updatedConfig, isPremium, currentPage || '1');

      await interaction.update({
        components,
        flags: [IS_COMPONENTS_V2],
      });
      return;
    }

    // Anti-Raid Lockdown Controls
    if (type === 'raid_lift') {
      const [guildId] = parts;
      const serverConfig = await db.getServerConfig(guildId);
      const strings = getLocale(serverConfig.language);

      if (!interaction.member?.permissions.has('ModerateMembers') && !interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: strings.err_no_mod_perm, flags: 64 });
        return;
      }
      liftRaid(guildId);
      await interaction.reply({ content: strings.moderation.raid_lifted, flags: 64 });
      return;
    }

    if (type === 'raid_kick_all') {
      const [guildId] = parts;
      const serverConfig = await db.getServerConfig(guildId);
      const strings = getLocale(serverConfig.language);

      if (!interaction.member?.permissions.has('KickMembers') && !interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: strings.err_no_kick_perm, flags: 64 });
        return;
      }
      await interaction.deferReply({ flags: 64 });
      const kicked = await kickRaidJoiners(interaction.guild);
      await interaction.editReply({ content: strings.moderation.raid_kicked_all(kicked) });
      return;
    }

    if (['team_approve', 'team_kick', 'team_ban'].includes(type)) {
      await handleTeamButton(interaction);
      return;
    }

    // ── DM CAPTCHA Language Selector (In-Place Embed Translation) ──────────
    if (type === 'lang') {
      const [langCode, guildId] = parts;
      const validLangs = { de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français' };
      if (!validLangs[langCode]) return;

      const strings   = getLocale(langCode);
      const guild     = interaction.client.guilds.cache.get(guildId);
      const guildName = guild?.name || 'Server';
      const pending   = await db.getPending(interaction.user.id, guildId);

      // Persist selected language for this user's verification session without changing the CAPTCHA code
      if (pending) {
        await db.setPendingLanguage(interaction.user.id, guildId, langCode);
      }

      const attemptsUsed = pending?.attempts || 0;
      const attemptsLeft = Math.max(1, MAX_ATTEMPTS - attemptsUsed);

      let description = strings.verify_intro(guildName) + '\n\n' + strings.verify_instruction;
      if (attemptsUsed > 0) {
        description += '\n\n' + strings.verify_wrong(attemptsLeft);
      }

      const components = buildCaptchaComponents(interaction.user.id, guildId, langCode, strings);

      // Preserve the existing attachment://captcha.png image without regenerating the CAPTCHA code
      await interaction.update({
        embeds: [{
          title: strings.verify_title,
          description,
          image: { url: 'attachment://captcha.png' },
          color: attemptsUsed > 0 ? 0xED4245 : 0x5865F2,
          footer: { text: `Server: ${guildName}` },
          timestamp: new Date().toISOString(),
        }],
        components,
      });
      return;
    }

    // ── Verify Start → Show Modal in User's Selected Language ──────────────
    if (type === 'verify_start') {
      const [userId, guildId] = parts;
      const pending      = await db.getPending(userId, guildId);
      const serverConfig = await db.getServerConfig(guildId);
      const activeLang   = pending?.language || serverConfig.language || 'de';
      const strings      = getLocale(activeLang);

      if (interaction.user.id !== userId) {
        await interaction.reply({ content: strings.not_your_verification, flags: 64 });
        return;
      }

      if (!pending) {
        await interaction.reply({ content: strings.no_pending_verification, flags: 64 });
        return;
      }

      const modal = new ModalBuilder()
        .setCustomId(`verify_submit:${userId}:${guildId}`)
        .setTitle(strings.verify_modal_title);

      modal.addComponents(new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('captcha_input')
          .setLabel(strings.verify_modal_label)
          .setPlaceholder(strings.verify_modal_placeholder)
          .setStyle(TextInputStyle.Short)
          .setMinLength(3)
          .setMaxLength(8)
          .setRequired(true)
      ));

      await interaction.showModal(modal);
      return;
    }
  }

  // ── Modal Submit ─────────────────────────────────────────────────────────
  if (interaction.isModalSubmit()) {
    const [type, ...parts] = interaction.customId.split(':');

    // ── Setup Modal Submission (Live Update) ───────────────────────────────
    if (type === 'setup_modal') {
      const [guildId, fieldKey] = parts;
      const currentConfig = await db.getServerConfig(guildId);
      const currentStrings = getLocale(currentConfig.language);

      if (!interaction.member?.permissions.has('Administrator')) {
        await interaction.reply({ content: currentStrings.err_admin_only_setup, flags: 64 });
        return;
      }

      const s = currentStrings.setup;
      const inputVal = interaction.fields.getTextInputValue('input_val')?.trim() || '';
      const updates = {};

      if (fieldKey === 'verified_role') {
        const role = resolveRole(interaction.guild, inputVal);
        if (!role) {
          await interaction.reply({
            content: s.err_role_not_found(inputVal),
            flags: 64,
          });
          return;
        }
        updates.verified_role_id = role.id;
      } else if (fieldKey === 'team_channel') {
        const ch = resolveChannel(interaction.guild, inputVal);
        if (!ch) {
          await interaction.reply({
            content: s.err_channel_not_found(inputVal),
            flags: 64,
          });
          return;
        }
        updates.team_channel_id = ch.id;
      } else if (fieldKey === 'log_channel') {
        if (!inputVal) {
          updates.log_channel_id = null;
        } else {
          const ch = resolveChannel(interaction.guild, inputVal);
          if (!ch) {
            await interaction.reply({
              content: s.err_channel_not_found(inputVal),
              flags: 64,
            });
            return;
          }
          updates.log_channel_id = ch.id;
        }
      } else if (fieldKey === 'language') {
        const lang = inputVal.toLowerCase();
        if (!['de', 'en', 'es', 'fr'].includes(lang)) {
          await interaction.reply({
            content: s.err_invalid_lang,
            flags: 64,
          });
          return;
        }
        updates.language = lang;
      } else if (fieldKey === 'min_account_days') {
        const days = parseInt(inputVal, 10);
        if (isNaN(days) || days < 0 || days > 365) {
          await interaction.reply({
            content: s.err_invalid_days,
            flags: 64,
          });
          return;
        }
        updates.min_account_days = days;
      } else if (fieldKey === 'timeout_minutes') {
        const mins = parseInt(inputVal, 10);
        if (isNaN(mins) || mins < 1 || mins > 60) {
          await interaction.reply({
            content: s.err_invalid_mins,
            flags: 64,
          });
          return;
        }
        updates.timeout_minutes = mins;
      } else if (fieldKey === 'rules_text') {
        updates.rules_text = inputVal || null;
      }

      await db.updateServerConfigFields(guildId, updates);
      const updatedConfig = await db.getServerConfig(guildId);
      const components = buildSetupComponents(interaction.guild, updatedConfig);

      await interaction.update({
        components,
        flags: [IS_COMPONENTS_V2],
      });
      return;
    }

    // ── CAPTCHA Verification Modal Submission ──────────────────────────────
    if (type !== 'verify_submit') return;
    const [userId, guildId] = parts;

    const serverConfig = await db.getServerConfig(guildId);
    const pending      = await db.getPending(userId, guildId);
    const activeLang   = pending?.language || serverConfig.language || 'de';
    const strings      = getLocale(activeLang);

    if (interaction.user.id !== userId) {
      await interaction.reply({ content: strings.invalid_session, flags: 64 });
      return;
    }

    if (!pending) {
      await interaction.reply({ content: strings.no_pending_verification, flags: 64 });
      return;
    }

    const userInput   = interaction.fields.getTextInputValue('captcha_input').trim().toUpperCase();
    const correctCode = pending.captcha.toUpperCase();
    const guild       = interaction.client.guilds.cache.get(guildId);
    const guildName   = guild?.name || 'Server';

    if (userInput === correctCode) {
      // ── SUCCESS ────────────────────────────────────────────────────────
      await db.setVerified(userId, 'captcha');
      await db.deletePending(userId, guildId);
      await db.addAuditLog(guildId, userId, 'verified_captcha');

      const flags       = Array.isArray(pending.flags) ? pending.flags : JSON.parse(pending.flags || '[]');
      const riskScore   = pending.risk_score || 0;
      const needsReview = riskScore >= 50 || flags.some(f => ['flag_suspicious_status', 'flag_suspicious_discord_invite', 'flag_scam_link'].includes(f));

      if (!needsReview) {
        try {
          const member = await guild?.members.fetch(userId);
          if (member && serverConfig.verified_role_id) {
            await member.roles.add(serverConfig.verified_role_id);
          }
        } catch (err) {
          console.error('[VerifyRole] Could not add role:', err);
        }

        const successEmbed = {
          title: strings.verify_title,
          description: strings.verify_success,
          color: 0x57F287,
          footer: { text: `Server: ${guildName}` },
          timestamp: new Date().toISOString(),
        };

        if (typeof interaction.isFromMessage === 'function' && interaction.isFromMessage()) {
          await interaction.update({ embeds: [successEmbed], attachments: [], components: [] });
        } else {
          await interaction.reply({ embeds: [successEmbed], flags: 64 });
        }
      } else {
        const reviewEmbed = {
          title: strings.verify_title,
          description: strings.review_needed,
          color: 0xFEE75C,
          footer: { text: `Server: ${guildName}` },
          timestamp: new Date().toISOString(),
        };

        if (typeof interaction.isFromMessage === 'function' && interaction.isFromMessage()) {
          await interaction.update({ embeds: [reviewEmbed], attachments: [], components: [] });
        } else {
          await interaction.reply({ embeds: [reviewEmbed], flags: 64 });
        }
      }

    } else {
      // ── WRONG ─────────────────────────────────────────────────────────
      await db.incrementAttempts(userId, guildId);
      const refreshed    = await db.getPending(userId, guildId);
      const attemptsLeft = MAX_ATTEMPTS - (refreshed?.attempts || 0);

      if (attemptsLeft <= 0) {
        await db.deletePending(userId, guildId);
        await db.addAuditLog(guildId, userId, 'kicked_max_attempts');

        const bannedEmbed = {
          title: strings.verify_title,
          description: strings.verify_banned,
          color: 0xED4245,
          footer: { text: `Server: ${guildName}` },
          timestamp: new Date().toISOString(),
        };

        if (typeof interaction.isFromMessage === 'function' && interaction.isFromMessage()) {
          await interaction.update({ embeds: [bannedEmbed], attachments: [], components: [] });
        } else {
          await interaction.reply({ embeds: [bannedEmbed], flags: 64 });
        }

        try {
          const member = await guild?.members.fetch(userId).catch(() => null);
          if (member) await member.kick('Failed verification: too many wrong CAPTCHA attempts');
        } catch { /* member may have left */ }
      } else {
        const newCode = generateCode(5);
        await db.updatePendingCaptcha(userId, guildId, newCode);

        const attachment = new AttachmentBuilder(renderCaptcha(newCode), { name: 'captcha.png' });
        const components = buildCaptchaComponents(userId, guildId, activeLang, strings);

        const wrongEmbed = {
          title: strings.verify_title,
          description:
            strings.verify_intro(guildName) + '\n\n' +
            strings.verify_instruction + '\n\n' +
            strings.verify_wrong(attemptsLeft),
          image: { url: 'attachment://captcha.png' },
          color: 0xED4245,
          footer: { text: `Server: ${guildName}` },
          timestamp: new Date().toISOString(),
        };

        // Update the existing CAPTCHA embed in-place so the language selector stays on the single active embed
        if (typeof interaction.isFromMessage === 'function' && interaction.isFromMessage()) {
          await interaction.update({
            embeds: [wrongEmbed],
            attachments: [],
            files: [attachment],
            components,
          });
        } else {
          await interaction.reply({
            embeds: [wrongEmbed],
            files: [attachment],
            components,
            flags: 64,
          });
        }
      }
    }
  }
}

module.exports = { handleInteraction };
