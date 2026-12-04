// src/commands/scanlinkContext.js
const { ContextMenuCommandBuilder, ApplicationCommandType, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { scanUrl, formatLinkScanEmbed, extractUrls, extractDiscordInvites } = require('../services/linkScanner');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

module.exports = {
  data: new ContextMenuCommandBuilder()
    .setName('Scan Link (VirusTotal)')
    .setType(ApplicationCommandType.Message)
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const serverConfig = await db.getServerConfig(interaction.guildId);
    const lang = serverConfig.language || 'de';
    const sl = getLocale(lang).scanlink;

    const targetMessage = interaction.targetMessage;
    if (!targetMessage || !targetMessage.content) {
      return interaction.editReply({
        content: sl.err_context_empty,
      });
    }

    const urls = extractUrls(targetMessage.content);
    const invites = extractDiscordInvites(targetMessage.content);

    if (urls.length === 0 && invites.length === 0) {
      return interaction.editReply({
        content: sl.err_context_no_link,
      });
    }

    const targetUrl = urls.length > 0 ? urls[0] : invites[0].full;
    const result = await scanUrl(targetUrl);

    if (result.noApiKey) {
      return interaction.editReply({
        content: sl.err_no_api_key,
      });
    }

    let embed = formatLinkScanEmbed(result, targetMessage.author?.tag || null, lang);
    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
