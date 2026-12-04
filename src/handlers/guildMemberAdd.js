// src/handlers/guildMemberAdd.js
const { AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../services/database');
const { scanProfile } = require('../services/profileScanner');
const { generateCode, renderCaptcha } = require('../services/captcha');
const { sendTeamAlert } = require('../services/teamAlert');
const { handleRaidJoin } = require('../services/antiRaid');
const { hasFeature, FEATURES } = require('../services/premium');
const { getLocale } = require('../locales');

/**
 * Builds the language selector row + verify button row for the DM CAPTCHA embed
 */
function buildCaptchaComponents(userId, guildId, activeLang, strings) {
  const langOptions = [
    { code: 'de', label: '🇩🇪 Deutsch' },
    { code: 'en', label: '🇬🇧 English' },
    { code: 'es', label: '🇪🇸 Español' },
    { code: 'fr', label: '🇫🇷 Français' },
  ];

  const langRow = new ActionRowBuilder().addComponents(
    ...langOptions.map(opt =>
      new ButtonBuilder()
        .setCustomId(`lang:${opt.code}:${guildId}`)
        .setLabel(opt.label)
        .setStyle(activeLang === opt.code ? ButtonStyle.Primary : ButtonStyle.Secondary)
    )
  );

  const verifyRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`verify_start:${userId}:${guildId}`)
      .setLabel(strings.verify_button)
      .setStyle(ButtonStyle.Success)
  );

  return [langRow, verifyRow];
}

async function handleGuildMemberAdd(member) {
  if (member.user.bot) return;

  const { guild, user } = member;
  const serverConfig = await db.getServerConfig(guild.id);

  if (!serverConfig.verified_role_id || !serverConfig.team_channel_id) return;

  // ── 0. Anti-Raid Protection (Premium Feature — SKU 1551618168630542479) ────
  if (serverConfig.anti_raid !== false) {
    const canAntiRaid = await hasFeature(guild.id, FEATURES.ADVANCED_ANTI_RAID, null, member.client);
    if (canAntiRaid) {
      const { actionTaken } = await handleRaidJoin(member, serverConfig);
      if (actionTaken === 'kick') return; // Member was kicked due to active raid lockdown
    }
  }

  const lang    = serverConfig.language || 'de';
  const strings = getLocale(lang);

  // ── 1. Already globally verified? ────────────────────────────────────────
  if (await db.isVerified(user.id)) {
    try {
      await member.roles.add(serverConfig.verified_role_id);
      await db.addAuditLog(guild.id, user.id, 'auto_verified_returning');
    } catch { /* role add failed */ }
    return;
  }

  // ── 2. Scan profile ───────────────────────────────────────────────────────
  let scanResult;
  try {
    scanResult = await scanProfile(member, serverConfig);
  } catch (err) {
    console.error('[Scanner] Error:', err);
    scanResult = { flags: [], riskScore: 0, scamUrls: [], minorAge: null, autoAction: 'none', discordInviteResults: [] };
  }

  const { autoAction, scamUrls } = scanResult;

  // ── 3. Auto-ban scam links ────────────────────────────────────────────────
  if (autoAction === 'ban') {
    await db.addAuditLog(guild.id, user.id, 'auto_ban_scam');
    try {
      await user.send(strings.auto_ban_dm(guild.name));
    } catch { /* DMs closed */ }
    try {
      await guild.members.ban(user.id, { reason: `Auto-ban: Scam content — ${scamUrls.join(', ')}` });
    } catch (err) {
      console.error('[AutoBan] Failed:', err);
    }
    return;
  }

  // ── 3.5 Check if CAPTCHA is enabled ───────────────────────────────────────
  if (serverConfig.enable_captcha === false && autoAction !== 'review' && scanResult.riskScore < 50) {
    try {
      await member.roles.add(serverConfig.verified_role_id);
      await db.addAuditLog(guild.id, user.id, 'auto_verified_captcha_disabled');
    } catch { /* role add failed */ }
    return;
  }

  // ── 4. Generate CAPTCHA ───────────────────────────────────────────────────
  const captchaCode = generateCode(5);
  await db.setPending(user.id, guild.id, captchaCode, scanResult.flags, scanResult.riskScore, lang);

  // ── 5. Send DM ────────────────────────────────────────────────────────────
  const captchaBuffer = renderCaptcha(captchaCode);
  const attachment    = new AttachmentBuilder(captchaBuffer, { name: 'captcha.png' });
  const components    = buildCaptchaComponents(user.id, guild.id, lang, strings);

  try {
    await user.send({
      embeds: [{
        title: strings.verify_title,
        description: strings.verify_intro(guild.name) + '\n\n' + strings.verify_instruction,
        image: { url: 'attachment://captcha.png' },
        color: 0x5865F2,
        footer: { text: `Server: ${guild.name}` },
        timestamp: new Date().toISOString(),
      }],
      files: [attachment],
      components,
    });
  } catch (err) {
    console.error('[DM] Could not send to', user.tag, err.message);
    scanResult.flags.push('flag_dm_closed');
    scanResult.riskScore = Math.min(scanResult.riskScore + 20, 100);
  }

  // ── 6. Team alert if flagged ──────────────────────────────────────────────
  if (autoAction === 'review' || scanResult.riskScore >= 50) {
    try {
      await sendTeamAlert(guild, member, scanResult, serverConfig);
      await db.addAuditLog(guild.id, user.id, 'flagged_for_review');
    } catch (err) {
      console.error('[TeamAlert] Failed:', err);
    }
    try {
      await user.send({ embeds: [{ description: strings.review_needed, color: 0xFFA500 }] });
    } catch { /* DMs closed */ }
  }

  await db.addAuditLog(guild.id, user.id, 'join_dm_sent');
}

module.exports = { handleGuildMemberAdd, buildCaptchaComponents };
