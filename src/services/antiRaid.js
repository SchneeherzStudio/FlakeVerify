// src/services/antiRaid.js
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('./database');
const { kickMember } = require('./moderationService');
const { getLocale } = require('../locales');

// Map: guildId => Array of { timestamp, userId }
const recentJoins = new Map();

// Map: guildId => { startedAt: number, joiners: Set<string>, alerted: boolean }
const activeRaids = new Map();

const RAID_WINDOW_MS = 10 * 1000; // 10 seconds
const RAID_JOIN_THRESHOLD = 8;     // 8 joins in 10s
const RAID_LOCKDOWN_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Handle new member join and check for raid pattern.
 * @param {import('discord.js').GuildMember} member
 * @param {object} serverConfig
 * @returns {Promise<{ isRaid: boolean, actionTaken: string|null }>}
 */
async function handleRaidJoin(member, serverConfig) {
  const guild = member.guild;
  const now = Date.now();
  const modLoc = getLocale(serverConfig?.language).moderation;

  // Check if server is currently in active raid lockdown
  const currentRaid = activeRaids.get(guild.id);
  if (currentRaid && now - currentRaid.startedAt < RAID_LOCKDOWN_DURATION_MS) {
    currentRaid.joiners.add(member.id);
    // Auto-kick joiner during active raid lockdown
    await kickMember(member, modLoc.raid_kick_reason);
    return { isRaid: true, actionTaken: 'kick' };
  }

  // Track joins
  let joins = recentJoins.get(guild.id) || [];
  joins = joins.filter(j => now - j.timestamp < RAID_WINDOW_MS);
  joins.push({ timestamp: now, userId: member.id });
  recentJoins.set(guild.id, joins);

  if (joins.length >= RAID_JOIN_THRESHOLD) {
    // Raid detected!
    const raidData = {
      startedAt: now,
      joiners: new Set(joins.map(j => j.userId)),
      alerted: true,
    };
    activeRaids.set(guild.id, raidData);
    await db.addAuditLog(guild.id, member.id, 'raid_detected', null, `${joins.length} joins in ${RAID_WINDOW_MS / 1000}s`);

    await sendRaidAlert(guild, joins.length, serverConfig);
    return { isRaid: true, actionTaken: 'lockdown_started' };
  }

  return { isRaid: false, actionTaken: null };
}

async function sendRaidAlert(guild, joinCount, serverConfig) {
  const channelId = serverConfig.team_channel_id || serverConfig.log_channel_id;
  if (!channelId) return;

  const channel = guild.channels.cache.get(channelId);
  if (!channel) return;

  const modLoc = getLocale(serverConfig?.language).moderation;

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`raid_kick_all:${guild.id}`)
      .setLabel(modLoc.raid_btn_kick_all)
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId(`raid_lift:${guild.id}`)
      .setLabel(modLoc.raid_btn_lift)
      .setStyle(ButtonStyle.Success)
  );

  await channel.send({
    embeds: [{
      title: modLoc.raid_alert_title,
      description: modLoc.raid_alert_desc(joinCount),
      color: 0xED4245,
      timestamp: new Date().toISOString(),
    }],
    components: [row],
  });
}

/**
 * Lift raid lockdown manually
 */
function liftRaid(guildId) {
  activeRaids.delete(guildId);
  recentJoins.delete(guildId);
}

/**
 * Kick all recorded raid joiners
 */
async function kickRaidJoiners(guild) {
  const raid = activeRaids.get(guild.id);
  if (!raid || raid.joiners.size === 0) return 0;

  let kicked = 0;
  for (const userId of raid.joiners) {
    try {
      const member = await guild.members.fetch(userId).catch(() => null);
      if (member && member.kickable) {
        await member.kick('Mass-kick: Raid participant');
        kicked++;
      }
    } catch { /* ignore */ }
  }
  return kicked;
}

module.exports = {
  handleRaidJoin,
  liftRaid,
  kickRaidJoiners,
  activeRaids,
};
