// src/handlers/messageCreate.js
const db = require('../services/database');
const { checkAntiSpam } = require('../services/antiSpam');
const { checkMessageContent } = require('../services/messageFilter');
const { checkMessageAttachments } = require('../services/fileScanner');
const { extractUrls, extractDiscordInvites } = require('../services/profileScanner');
const { hasFeature, FEATURES } = require('../services/premium');
const { getLocale } = require('../locales');

async function handleMessageCreate(message) {
  // 1. Ignore bots & DMs
  if (!message || !message.author || message.author.bot || !message.guild) return;

  const serverConfig = await db.getServerConfig(message.guild.id);
  const lang = serverConfig.language || 'de';
  const strings = getLocale(lang);
  const mc = strings.messageCreate;

  // 1.5 Message Reply scanner triggers (Antworte auf eine Nachricht mit !scanlink, !scanfile, etc.)
  const text = message.content.trim().toLowerCase();
  const isScanLinkTrigger = ['/scanlink', '!scanlink', '.scanlink', '/checklink', '!checklink'].includes(text);
  const isScanFileTrigger = ['/scanfile', '!scanfile', '.scanfile'].includes(text);
  const isScanAnyTrigger = ['/scan', '!scan', '.scan'].includes(text);

  if ((isScanLinkTrigger || isScanFileTrigger || isScanAnyTrigger) && message.reference && message.reference.messageId) {
    try {
      const targetMsg = await message.channel.messages.fetch(message.reference.messageId);
      if (!targetMsg) return;

      const hasAttachments = targetMsg.attachments && targetMsg.attachments.size > 0;
      const urls = extractUrls(targetMsg.content || '');
      const invites = extractDiscordInvites(targetMsg.content || '');
      const hasLinks = urls.length > 0 || invites.length > 0;

      // Determine whether to scan link or file
      let shouldScanFile = false;
      let shouldScanLink = false;

      if (isScanLinkTrigger) {
        if (hasLinks) shouldScanLink = true;
        else if (hasAttachments) shouldScanFile = true; // graceful fallback
        else {
          await message.reply(mc.reply_no_link);
          return;
        }
      } else if (isScanFileTrigger) {
        if (hasAttachments) shouldScanFile = true;
        else if (hasLinks) shouldScanLink = true; // graceful fallback
        else {
          await message.reply(mc.reply_no_file);
          return;
        }
      } else if (isScanAnyTrigger) {
        if (hasLinks) shouldScanLink = true;
        else if (hasAttachments) shouldScanFile = true;
        else {
          await message.reply(mc.reply_no_any);
          return;
        }
      }

      // Execute Link Scan
      if (shouldScanLink) {
        const targetUrl = urls.length > 0 ? urls[0] : invites[0].full;
        const scanStatusMsg = await message.reply(mc.scanning_link);
        const { scanUrl, formatLinkScanEmbed } = require('../services/linkScanner');
        const result = await scanUrl(targetUrl);

        if (result.noApiKey) {
          await scanStatusMsg.edit(strings.scanlink.err_no_api_key);
          return;
        }

        let embed = formatLinkScanEmbed(result, targetMsg.author.tag, lang);
        const { attachAdToEmbed } = require('../services/adService');
        embed = await attachAdToEmbed(embed, message.guild.id);

        await scanStatusMsg.edit({ content: null, embeds: [embed] });
        return;
      }

      // Execute File Scan
      if (shouldScanFile) {
        const attachment = targetMsg.attachments.first();
        const scanStatusMsg = await message.reply(mc.scanning_file);
        const { scanFileUrl } = require('../services/fileScanner');
        const result = await scanFileUrl(attachment.url, attachment.name);

        if (result.noApiKey) {
          await scanStatusMsg.edit(strings.scanfile.err_no_api_key);
          return;
        }

        const { formatScanEmbed } = require('../commands/scanfile');
        let embed = formatScanEmbed(result, attachment.name, attachment.size, targetMsg.author.tag, lang);
        const { attachAdToEmbed } = require('../services/adService');
        embed = await attachAdToEmbed(embed, message.guild.id);

        await scanStatusMsg.edit({ content: null, embeds: [embed] });
        return;
      }
    } catch (err) {
      console.error('[ReplyScan] Error:', err.message);
    }
  }

  // 2. Auto-Link Deletion from Non-Admins
  if (serverConfig.auto_delete_links) {
    const isModOrAdmin = message.member?.permissions.has('Administrator') ||
                         message.member?.permissions.has('ManageMessages');

    if (!isModOrAdmin) {
      const urls = extractUrls(message.content);
      const invites = extractDiscordInvites(message.content);

      if (urls.length > 0 || invites.length > 0) {
        try {
          if (message.deletable) {
            await message.delete();
          }
        } catch { /* ignore delete error */ }

        try {
          const warn = await message.channel.send({
            content: mc.link_deleted_warn(message.author.id),
          });
          setTimeout(() => warn.delete().catch(() => null), 5000);
        } catch { /* ignore send error */ }

        await db.addAuditLog(
          message.guild.id,
          message.author.id,
          'link_auto_deleted',
          null,
          `Channel: #${message.channel.name}`
        );

        // Notify mod log channel if configured
        const channelId = serverConfig.log_channel_id || serverConfig.team_channel_id;
        if (channelId) {
          const ch = message.guild.channels.cache.get(channelId);
          if (ch) {
            await ch.send({
              embeds: [{
                title: mc.link_deleted_log_title,
                description: mc.link_deleted_log_desc(
                  message.author.tag,
                  message.author.id,
                  message.channel.id,
                  message.content.slice(0, 500)
                ),
                color: 0xFEE75C,
                timestamp: new Date().toISOString(),
              }],
            }).catch(() => null);
          }
        }

        return; // Stop further processing for deleted message
      }
    }
  }

  // 3. Anti-Spam Check
  if (serverConfig.anti_spam !== false) {
    const wasSpam = await checkAntiSpam(message, serverConfig);
    if (wasSpam) return;
  }

  // 4. Toxic / Offensive Message Filter
  if (serverConfig.filter_toxic_messages !== false) {
    const { flagged } = await checkMessageContent(message, serverConfig);
    if (flagged) return;
  }

  // 5. Automatic File Attachment Scanner (VirusTotal) — Premium Feature (SKU 1551618168630542479)
  if (serverConfig.file_scan !== false && message.attachments && message.attachments.size > 0) {
    const canAutoScan = await hasFeature(message.guild.id, FEATURES.AUTOMATIC_FILE_SCAN, null, message.client);
    if (canAutoScan) {
      await checkMessageAttachments(message, serverConfig);
    }
  }
}

module.exports = { handleMessageCreate };
