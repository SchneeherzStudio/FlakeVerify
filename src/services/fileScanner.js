// src/services/fileScanner.js
const crypto = require('crypto');
const axios = require('axios');
const db = require('./database');
const { timeoutMember, banMember } = require('./moderationService');
const { getLocale } = require('../locales');
require('dotenv').config();

/**
 * Download attachment buffer and calculate SHA-256
 */
async function getFileHash(url) {
  const resp = await axios.get(url, { responseType: 'arraybuffer', timeout: 10000 });
  const buffer = Buffer.from(resp.data);
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  return { hash, buffer, sizeBytes: buffer.length };
}

/**
 * Scan a file using VirusTotal API (Lookup by SHA-256)
 * @param {string} url
 * @param {string} filename
 * @returns {Promise<{ clean: boolean, malicious: number, suspicious: number, total: number, hash: string, link: string }>}
 */
async function scanFileUrl(url, filename = 'file') {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey || apiKey === 'your_virustotal_api_key_here') {
    return { clean: true, malicious: 0, suspicious: 0, total: 0, hash: null, link: null, noApiKey: true };
  }

  try {
    const { hash } = await getFileHash(url);
    const vtUrl = `https://www.virustotal.com/api/v3/files/${hash}`;

    const res = await axios.get(vtUrl, {
      headers: { 'x-apikey': apiKey },
      timeout: 8000,
    });

    const stats = res.data?.data?.attributes?.last_analysis_stats || {};
    const malicious = stats.malicious || 0;
    const suspicious = stats.suspicious || 0;
    const total = Object.values(stats).reduce((a, b) => a + b, 0);

    return {
      clean: malicious === 0,
      malicious,
      suspicious,
      total,
      hash,
      link: `https://www.virustotal.com/gui/file/${hash}`,
    };
  } catch (err) {
    if (err.response?.status === 404) {
      return { clean: true, unknown: true, malicious: 0, suspicious: 0, total: 0, hash: null, link: null };
    }
    console.error('[FileScanner] Scan error:', err.message);
    return { clean: true, error: err.message, malicious: 0, suspicious: 0, total: 0 };
  }
}

/**
 * Check all attachments of an incoming Discord message
 * @param {import('discord.js').Message} message
 * @param {object} serverConfig
 */
async function checkMessageAttachments(message, serverConfig = {}) {
  if (!message.attachments || message.attachments.size === 0) return;
  if (message.author.bot) return;

  // Admins bypass
  if (message.member?.permissions.has('Administrator')) return;

  const sf = getLocale(serverConfig.language).scanfile;

  for (const [, attachment] of message.attachments) {
    // Only scan files under 25MB
    if (attachment.size > 25 * 1024 * 1024) continue;

    const result = await scanFileUrl(attachment.url, attachment.name);

    if (result.malicious > 0) {
      // MALICIOUS FILE DETECTED!
      try {
        if (message.deletable) await message.delete();
      } catch { /* ignore delete error */ }

      const reason = `Auto-Scan: Malicious file (${attachment.name} - ${result.malicious} VT hits)`;

      // Auto-Ban if auto_ban_scam enabled, otherwise 1-hour timeout
      if (serverConfig.auto_ban_scam) {
        await banMember(message.guild, message.author.id, reason);
      } else {
        await timeoutMember(message.member, 60 * 60 * 1000, reason);
      }

      // Alert Moderation Team
      const channelId = serverConfig.log_channel_id || serverConfig.team_channel_id;
      if (channelId) {
        const channel = message.guild.channels.cache.get(channelId);
        if (channel) {
          const kb = (attachment.size / 1024).toFixed(1);
          await channel.send({
            embeds: [{
              title: sf.alert_title,
              description: sf.alert_desc(
                message.author.tag,
                message.author.id,
                attachment.name,
                kb,
                result.malicious,
                result.total,
                result.link,
                Boolean(serverConfig.auto_ban_scam)
              ),
              color: 0xED4245,
              timestamp: new Date().toISOString(),
            }],
          }).catch(() => null);
        }
      }

      await db.addAuditLog(message.guild.id, message.author.id, 'malicious_file_blocked', null, `${attachment.name}: ${result.malicious} VT hits`);
      break;
    }
  }
}

module.exports = {
  scanFileUrl,
  checkMessageAttachments,
  getFileHash,
};
