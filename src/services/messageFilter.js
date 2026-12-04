// src/services/messageFilter.js
const db = require('./database');
const { timeoutMember } = require('./moderationService');
const { getLocale } = require('../locales');

// Categorized regular expressions for toxic message detection
const FILTER_PATTERNS = {
  racism: [
    /\b(n+i+g+g+e+r+|n+i+g+g+a+|k+i+k+e+|ch+i+n+k+|sp+i+c+|kanake|neger)\b/i,
    /\b(sieg\s*heil|heil\s*hitler|white\s*power|aryan\s*brotherhood)\b/i,
  ],
  sexism: [
    /\b(sl+u+t+|wh+o+r+e+|schlampe|fotze|c+u+n+t+)\b/i,
    /\b(send\s*(nudes?|tits?)|show\s*(bobs|boobs?)|dick\s*pic)\b/i,
    /\b(rape\s*you|vergewaltig|fick\s*dich\s*du\s*(hure|schlampe))\b/i,
  ],
  threats: [
    /\b(kill\s*your\s*self|k\s*y\s*s|bring\s*dich\s*um)\b/i,
    /\b(i\s*will\s*(kill|murder|hunt)\s*you|ich\s*bring\s*dich\s*um)\b/i,
    /\b(doxx(ing)?|leak\s*(your\s*)?ip|swat(ting)?\s*you)\b/i,
    /\b(bomb\s*threat|school\s*shoot(ing|er))\b/i,
  ],
  malicious_links: [
    /(?:https?:\/\/)?(?:www\.)?(?:grabify\.link|iplogger\.(?:org|com)|2no\.co|blasze\.com)/i,
    /(?:discord-nitro|nitro-gift|steam-gift|free-nitro).*(?:\.com|\.ru|\.gg|\.xyz)/i,
  ],
};

/**
 * Check message content for toxic/illegal patterns
 * @param {import('discord.js').Message} message
 * @param {object} serverConfig
 * @returns {Promise<{ flagged: boolean, category: string|null, reason: string|null }>}
 */
async function checkMessageContent(message, serverConfig = {}) {
  if (!message.guild || !message.author || message.author.bot) {
    return { flagged: false, category: null, reason: null };
  }

  // Admins & mods bypass
  if (message.member?.permissions.has('Administrator') || message.member?.permissions.has('ManageMessages')) {
    return { flagged: false, category: null, reason: null };
  }

  const content = message.content.toLowerCase();
  if (!content) return { flagged: false, category: null, reason: null };

  const modLoc = getLocale(serverConfig.language).moderation;

  for (const [category, patterns] of Object.entries(FILTER_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(content)) {
        const categoryLabel = modLoc.filter_categories?.[category] || category;
        const reason = `Auto-Filter: ${categoryLabel}`;

        // 1. Delete message
        try {
          if (message.deletable) {
            await message.delete();
          }
        } catch { /* ignore delete error */ }

        // 2. Automated Timeout (10 minutes)
        await timeoutMember(message.member, 10 * 60 * 1000, reason);

        // 3. User notification
        try {
          const warnMsg = await message.channel.send({
            content: modLoc.filter_warn(message.author.id, categoryLabel),
          });
          setTimeout(() => warnMsg.delete().catch(() => null), 6000);
        } catch { /* channel send restricted */ }

        // 4. Team Alert
        const channelId = serverConfig.log_channel_id || serverConfig.team_channel_id;
        if (channelId) {
          const channel = message.guild.channels.cache.get(channelId);
          if (channel) {
            await channel.send({
              embeds: [{
                title: modLoc.filter_log_title(categoryLabel),
                description: modLoc.filter_log_desc(
                  message.author.tag,
                  message.author.id,
                  message.channel.id,
                  category,
                  message.content.slice(0, 1000)
                ),
                color: 0xED4245,
                timestamp: new Date().toISOString(),
              }],
            }).catch(() => null);
          }
        }

        await db.addAuditLog(message.guild.id, message.author.id, 'message_filtered', null, `${category}: ${content.slice(0, 100)}`);

        return { flagged: true, category, reason };
      }
    }
  }

  return { flagged: false, category: null, reason: null };
}

module.exports = {
  checkMessageContent,
  FILTER_PATTERNS,
};
