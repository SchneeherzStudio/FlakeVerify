// src/commands/scanfileContext.js
const { ContextMenuCommandBuilder, ApplicationCommandType, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { scanFileUrl } = require('../services/fileScanner');
const { attachAdToEmbed } = require('../services/adService');
const { formatScanEmbed } = require('./scanfile');
const { getLocale } = require('../locales');

module.exports = {
  data: new ContextMenuCommandBuilder()
    .setName('Scan File (VirusTotal)')
    .setType(ApplicationCommandType.Message)
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const serverConfig = await db.getServerConfig(interaction.guildId);
    const lang = serverConfig.language || 'de';
    const sf = getLocale(lang).scanfile;

    const targetMessage = interaction.targetMessage;
    if (!targetMessage || !targetMessage.attachments || targetMessage.attachments.size === 0) {
      return interaction.editReply({
        content: sf.err_context_no_file,
      });
    }

    const attachment = targetMessage.attachments.first();
    const result = await scanFileUrl(attachment.url, attachment.name);

    if (result.noApiKey) {
      return interaction.editReply({
        content: sf.err_no_api_key,
      });
    }

    let embed = formatScanEmbed(result, attachment.name, attachment.size, targetMessage.author.tag, lang);
    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
