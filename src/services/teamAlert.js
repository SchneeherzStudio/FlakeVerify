// src/services/teamAlert.js
const {
  ButtonBuilder, ButtonStyle,
  ActionRowBuilder, AttachmentBuilder,
} = require('discord.js');
const {
  ContainerBuilder, TextDisplayBuilder, SeparatorBuilder,
  SeparatorSpacingSize,
} = require('../utils/componentsV2');

const db = require('./database');
const { getLocale } = require('../locales');

async function sendTeamAlert(guild, member, scanResult, serverConfig) {
  const teamChannel = guild.channels.cache.get(serverConfig.team_channel_id);
  if (!teamChannel) return;

  const lang    = serverConfig.language || 'de';
  const strings = getLocale(lang);
  const { flags, riskScore, scamUrls, minorAge, discordInviteResults = [] } = scanResult;
  const user = member.user;

  const accountAgeDays = Math.floor((Date.now() - user.createdTimestamp) / (1000 * 60 * 60 * 24));
  const riskEmoji = riskScore >= 70 ? '🔴' : riskScore >= 40 ? '🟡' : '🟢';

  const flagStrings = flags.map(f => {
    if (f === 'flag_bio_age' && minorAge) return strings.flag_bio_age(minorAge);
    if (f === 'flag_scam_link') return scamUrls.map(u => strings.flag_scam_link(u)).join('\n');
    return strings[f] || f;
  }).join('\n') || '—';

  let inviteSummary = '';
  if (discordInviteResults.length > 0) {
    inviteSummary = `\n\n${strings.team_invites_header}\n` +
      discordInviteResults.map(r => {
        if (!r.valid) return `• \`discord.gg/${r.code}\` — ${strings.team_invite_invalid}`;
        const age     = r.serverAge !== null ? strings.team_invite_age(r.serverAge) : '?';
        const members = r.memberCount !== null ? strings.team_invite_members(r.memberCount) : '?';
        const icons   = r.flags.map(f => ({ invite_nsfw_server: '🔞', invite_known_bad: '☠️', invite_new_server: '🆕', invite_suspicious_server_name: '⚠️', invite_low_members: '👥' }[f] || '')).filter(Boolean).join(' ');
        return `• \`discord.gg/${r.code}\` — **${r.serverName}** (${age}, ${members}) ${icons} Score: ${r.riskScore}`;
      }).join('\n');
  }

  const container = new ContainerBuilder()
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `## ${strings.team_alert_title}\n` +
        `${strings.team_join_info}\n` +
        `> **${user.tag}** (\`${user.id}\`)\n` +
        `> ${strings.team_account_age(accountAgeDays)}\n` +
        `> ${strings.team_created}: <t:${Math.floor(user.createdTimestamp / 1000)}:R>\n`
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `**${strings.team_risk_score}:** ${riskEmoji} ${riskScore}/100\n\n` +
        `**${strings.team_flags}:**\n${flagStrings}` +
        inviteSummary
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    )
    .addActionRowComponents(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`team_approve:${user.id}:${guild.id}`)
          .setLabel(strings.team_approve).setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`team_kick:${user.id}:${guild.id}`)
          .setLabel(strings.team_kick).setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`team_ban:${user.id}:${guild.id}`)
          .setLabel(strings.team_ban).setStyle(ButtonStyle.Danger),
      )
    );

  const files = [];
  if (user.avatar) {
    try {
      const axios = require('axios');
      const resp  = await axios.get(user.displayAvatarURL({ size: 128, extension: 'png' }), { responseType: 'arraybuffer', timeout: 4000 });
      files.push(new AttachmentBuilder(Buffer.from(resp.data), { name: 'avatar.png' }));
    } catch { /* skip avatar on error */ }
  }

  return teamChannel.send({ components: [container], files, flags: [1 << 15] });
}

async function handleTeamButton(interaction) {
  const [action, targetUserId, guildId] = interaction.customId.split(':');
  if (!['team_approve', 'team_kick', 'team_ban'].includes(action)) return false;

  await interaction.deferUpdate();

  const guild        = interaction.guild;
  const serverConfig = await db.getServerConfig(guildId);
  const strings      = getLocale(serverConfig.language);
  const modName      = interaction.user.tag;

  let targetMember;
  try {
    targetMember = await guild.members.fetch(targetUserId);
  } catch {
    await interaction.followUp({ content: strings.team_user_left, flags: 64 });
    return true;
  }

  const username = targetMember.user.tag;

  const buildStatusContainer = (text) =>
    new ContainerBuilder().addTextDisplayComponents(
      new TextDisplayBuilder().setContent(text)
    );

  if (action === 'team_approve') {
    if (serverConfig.verified_role_id) {
      try { await targetMember.roles.add(serverConfig.verified_role_id); } catch { /* already has role */ }
    }
    await db.setVerified(targetUserId, 'manual');
    await db.deletePending(targetUserId, guildId);
    await db.addAuditLog(guildId, targetUserId, 'manual_approve', interaction.user.id);

    await interaction.message.edit({
      components: [buildStatusContainer(strings.team_action_approve(modName, username))],
      flags: [1 << 15],
    });

  } else if (action === 'team_kick') {
    await db.deletePending(targetUserId, guildId);
    await db.addAuditLog(guildId, targetUserId, 'kick', interaction.user.id);
    try { await targetMember.kick(`Manual review by ${modName}`); } catch { /* already left */ }

    await interaction.message.edit({
      components: [buildStatusContainer(strings.team_action_kick(modName, username))],
      flags: [1 << 15],
    });

  } else if (action === 'team_ban') {
    await db.deletePending(targetUserId, guildId);
    await db.addAuditLog(guildId, targetUserId, 'ban', interaction.user.id);
    try { await guild.members.ban(targetUserId, { reason: `Manual ban by ${modName}` }); } catch { /* already banned */ }

    await interaction.message.edit({
      components: [buildStatusContainer(strings.team_action_ban(modName, username))],
      flags: [1 << 15],
    });
  }

  return true;
}

module.exports = { sendTeamAlert, handleTeamButton };
