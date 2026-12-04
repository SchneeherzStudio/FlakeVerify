// src/services/antiSpam.js
const { timeoutMember } = require('./moderationService');
const { getLocale } = require('../locales');

// Map: `${guildId}:${userId}` => Array of { id, content, timestamp, channelId }
const userMessageHistory = new Map();

const TIME_WINDOW_MS = 5000;
const MAX_MESSAGES_PER_WINDOW = 5;
const MAX_DUPLICATES_PER_WINDOW = 3;
const TIMEOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Check if a message is spam.
 * @param {import('discord.js').Message} message
 * @param {object} [serverConfig={}]
 * @returns {Promise<boolean>} True if spam was detected and handled
 */
async function checkAntiSpam(message, serverConfig = {}) {
  if (!message.guild || !message.author || message.author.bot) return false;
  if (!message.member || message.member.permissions.has('Administrator')) return false;

  const key = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();

  let history = userMessageHistory.get(key) || [];
  // Purge entries older than window
  history = history.filter(item => now - item.timestamp < TIME_WINDOW_MS);

  history.push({
    id: message.id,
    content: message.content.trim().toLowerCase(),
    timestamp: now,
    channelId: message.channel.id,
  });
  userMessageHistory.set(key, history);

  // Check 1: Message rate limit
  const isRateLimit = history.length >= MAX_MESSAGES_PER_WINDOW;

  // Check 2: Duplicate messages
  const duplicates = history.filter(item => item.content === message.content.trim().toLowerCase());
  const isDuplicateSpam = duplicates.length >= MAX_DUPLICATES_PER_WINDOW && message.content.length > 3;

  if (isRateLimit || isDuplicateSpam) {
    userMessageHistory.delete(key);
    const modLoc = getLocale(serverConfig.language).moderation;
    const reason = isRateLimit
      ? modLoc.spam_reason_rate(history.length, TIME_WINDOW_MS / 1000)
      : modLoc.spam_reason_dup(duplicates.length);

    // Purge recent spam messages from channel if bot has permission
    try {
      if (message.channel.permissionsFor(message.guild.members.me)?.has('ManageMessages')) {
        const messagesToDelete = history.map(h => h.id);
        if (typeof message.channel.bulkDelete === 'function' && messagesToDelete.length > 1) {
          await message.channel.bulkDelete(messagesToDelete, true).catch(() => null);
        } else {
          await message.delete().catch(() => null);
        }
      }
    } catch { /* ignore delete failures */ }

    // Execute automated timeout
    await timeoutMember(message.member, TIMEOUT_DURATION_MS, reason);

    // Send brief warning in channel
    try {
      const warnMsg = await message.channel.send({
        content: modLoc.spam_warn(message.author.id, reason),
      });
      setTimeout(() => warnMsg.delete().catch(() => null), 6000);
    } catch { /* channel send restricted */ }

    return true;
  }

  return false;
}

// Periodically clean stale keys every 2 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, history] of userMessageHistory.entries()) {
    const valid = history.filter(item => now - item.timestamp < TIME_WINDOW_MS);
    if (valid.length === 0) userMessageHistory.delete(key);
    else userMessageHistory.set(key, valid);
  }
}, 2 * 60 * 1000);

module.exports = { checkAntiSpam };
