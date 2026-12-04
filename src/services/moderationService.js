// src/services/moderationService.js
const db = require('./database');

/**
 * Execute automated or manual timeout on a member
 */
async function timeoutMember(member, durationMs = 5 * 60 * 1000, reason = 'Automated moderation timeout', moderatorId = null) {
  if (!member || !member.moderatable) return false;
  try {
    await member.timeout(durationMs, reason);
    await db.addAuditLog(member.guild.id, member.id, 'timeout', moderatorId, reason);
    await notifyModChannel(member.guild, 'Timeout', member.user.tag, member.id, reason, `${Math.round(durationMs / 60000)} Minuten`);
    return true;
  } catch (err) {
    console.error(`[Moderation] Failed to timeout ${member.id}:`, err.message);
    return false;
  }
}

/**
 * Execute kick on a member
 */
async function kickMember(member, reason = 'Automated moderation kick', moderatorId = null) {
  if (!member || !member.kickable) return false;
  try {
    await member.kick(reason);
    await db.addAuditLog(member.guild.id, member.id, 'kick', moderatorId, reason);
    await notifyModChannel(member.guild, 'Kick', member.user.tag, member.id, reason);
    return true;
  } catch (err) {
    console.error(`[Moderation] Failed to kick ${member.id}:`, err.message);
    return false;
  }
}

/**
 * Execute ban on a user
 */
async function banMember(guild, userId, reason = 'Automated moderation ban', moderatorId = null, deleteMessageSeconds = 86400) {
  try {
    await guild.members.ban(userId, { reason, deleteMessageSeconds });
    await db.addAuditLog(guild.id, userId, 'ban', moderatorId, reason);
    await notifyModChannel(guild, 'Ban', `<@${userId}>`, userId, reason);
    return true;
  } catch (err) {
    console.error(`[Moderation] Failed to ban ${userId}:`, err.message);
    return false;
  }
}

/**
 * Execute softban on a user (Ban + Immediate Unban to purge messages)
 */
async function softBanMember(guild, userId, reason = 'Automated moderation softban', moderatorId = null, deleteMessageSeconds = 7 * 86400) {
  try {
    await guild.members.ban(userId, { reason: `[Softban] ${reason}`, deleteMessageSeconds });
    await guild.members.unban(userId, 'Softban complete (message purge)');
    await db.addAuditLog(guild.id, userId, 'softban', moderatorId, reason);
    await notifyModChannel(guild, 'Softban', `<@${userId}>`, userId, `${reason} (Nachrichten gelöscht)`);
    return true;
  } catch (err) {
    console.error(`[Moderation] Failed to softban ${userId}:`, err.message);
    return false;
  }
}

async function notifyModChannel(guild, actionName, userDisplay, userId, reason, extra = '') {
  try {
    const config = await db.getServerConfig(guild.id);
    const channelId = config.log_channel_id || config.team_channel_id;
    if (!channelId) return;

    const channel = guild.channels.cache.get(channelId);
    if (!channel) return;

    await channel.send({
      embeds: [{
        title: `🛡️ Moderation: ${actionName}`,
        description: `**Nutzer:** ${userDisplay} (\`${userId}\`)\n**Grund:** ${reason}${extra ? `\n**Dauer/Info:** ${extra}` : ''}`,
        color: actionName === 'Ban' || actionName === 'Softban' ? 0xED4245 : actionName === 'Kick' ? 0xFEE75C : 0x5865F2,
        timestamp: new Date().toISOString(),
      }],
    });
  } catch (err) {
    console.error('[Moderation] Failed to notify mod channel:', err.message);
  }
}

module.exports = {
  timeoutMember,
  kickMember,
  banMember,
  softBanMember,
};
