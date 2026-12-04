// src/commands/scanlink.js
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { scanUrl, formatLinkScanEmbed, extractUrls, extractDiscordInvites } = require('../services/linkScanner');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('scanlink')
    .setDescription('Scan a posted URL or Discord invite with VirusTotal before clicking')
    .setDescriptionLocalizations({
      de: 'Überprüfe einen geposteten Link oder Discord-Einladung mit VirusTotal',
      'es-ES': 'Escanear un enlace o invitación de Discord con VirusTotal',
      fr: 'Analyser un lien ou une invitation Discord avec VirusTotal',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addStringOption(opt =>
      opt
        .setName('url')
        .setDescription('Direct link / URL or Discord invite to scan')
        .setDescriptionLocalizations({
          de: 'Direkte URL oder Discord-Einladung zum Überprüfen',
          'es-ES': 'URL directa o invitación de Discord para escanear',
          fr: 'URL directe ou invitation Discord à analyser',
        })
        .setRequired(false)
    )
    .addStringOption(opt =>
      opt
        .setName('message')
        .setDescription('Message link or ID of the chat message containing the link')
        .setDescriptionLocalizations({
          de: 'Link oder ID der Chat-Nachricht mit dem Link (leer = letzter Chat-Link)',
          'es-ES': 'Enlace o ID del mensaje con el enlace (vacío = último enlace)',
          fr: 'Lien ou ID du message contenant le lien (vide = dernier lien)',
        })
        .setRequired(false)
    ),

  formatLinkScanEmbed,

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const serverConfig = await db.getServerConfig(interaction.guildId);
    const lang = serverConfig.language || 'de';
    const sl = getLocale(lang).scanlink;

    const directUrl = interaction.options.getString('url');
    const messageInput = interaction.options.getString('message');

    let targetUrl = directUrl;
    let authorTag = null;

    // Case 1: Message link or ID specified
    if (!targetUrl && messageInput) {
      const match = messageInput.match(/\d{17,20}$/);
      const messageId = match ? match[0] : messageInput.trim();

      try {
        const msg = await interaction.channel.messages.fetch(messageId);
        if (msg) {
          const urls = extractUrls(msg.content);
          const invites = extractDiscordInvites(msg.content);
          if (urls.length > 0) {
            targetUrl = urls[0];
            authorTag = msg.author.tag;
          } else if (invites.length > 0) {
            targetUrl = invites[0].full;
            authorTag = msg.author.tag;
          }
        }
      } catch {
        return interaction.editReply({
          content: sl.err_msg_not_found(messageInput),
        });
      }
    }

    // Case 2: No input -> auto-search the last message containing a link or invite in the channel
    if (!targetUrl) {
      try {
        const recentMessages = await interaction.channel.messages.fetch({ limit: 25 });
        const msgWithLink = recentMessages.find(m => {
          const urls = extractUrls(m.content);
          const invites = extractDiscordInvites(m.content);
          return urls.length > 0 || invites.length > 0;
        });

        if (msgWithLink) {
          const urls = extractUrls(msgWithLink.content);
          const invites = extractDiscordInvites(msgWithLink.content);
          targetUrl = urls.length > 0 ? urls[0] : invites[0].full;
          authorTag = msgWithLink.author.tag;
        }
      } catch (err) {
        console.error('[ScanLink] Error fetching recent messages:', err.message);
      }
    }

    if (!targetUrl) {
      return interaction.editReply({
        content: sl.err_no_link,
      });
    }

    const result = await scanUrl(targetUrl);

    if (result.noApiKey) {
      return interaction.editReply({
        content: sl.err_no_api_key,
      });
    }

    let embed = formatLinkScanEmbed(result, authorTag, lang);
    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
