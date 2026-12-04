// src/commands/scanfile.js
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { scanFileUrl } = require('../services/fileScanner');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

/**
 * Format VirusTotal scan result into a clean localized Discord embed
 */
function formatScanEmbed(result, attachmentName, attachmentSize, authorTag = null, lang = 'de') {
  const sf = getLocale(lang).scanfile;
  const isClean = result.clean;
  return {
    title: isClean ? sf.title_clean : sf.title_malicious,
    description: isClean
      ? sf.desc_clean(attachmentName)
      : sf.desc_malicious(attachmentName),
    fields: [
      { name: sf.field_filename, value: `\`${attachmentName}\``, inline: true },
      { name: sf.field_size, value: `${(attachmentSize / 1024).toFixed(1)} KB`, inline: true },
      { name: sf.field_author, value: authorTag ? authorTag : sf.author_direct, inline: true },
      { name: sf.field_detection, value: `**${result.malicious}/${result.total}** Engines`, inline: true },
      { name: sf.field_suspicious, value: `${result.suspicious}`, inline: true },
      { name: sf.field_hash, value: result.hash ? `\`${result.hash.slice(0, 16)}...\`` : sf.hash_unknown, inline: true },
      { name: sf.field_report, value: result.link ? sf.report_link(result.link) : sf.report_none, inline: false },
    ],
    color: isClean ? 0x57F287 : 0xED4245,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('scanfile')
    .setDescription('Scan a message attachment or uploaded file with VirusTotal')
    .setDescriptionLocalizations({
      de: 'Überprüfe eine Chat-Datei oder einen Anhang mit VirusTotal',
      'es-ES': 'Escanear un archivo adjunto del chat con VirusTotal',
      fr: 'Analyser une pièce jointe ou un fichier avec VirusTotal',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addStringOption(opt =>
      opt
        .setName('message')
        .setDescription('Message link or ID of the chat message containing the file')
        .setDescriptionLocalizations({
          de: 'Link oder ID der Chat-Nachricht mit der Datei (leer = letzte Chat-Datei)',
          'es-ES': 'Enlace o ID del mensaje con el archivo (vacío = último archivo)',
          fr: 'Lien ou ID du message contenant le fichier (vide = dernier fichier)',
        })
        .setRequired(false)
    )
    .addAttachmentOption(opt =>
      opt
        .setName('file')
        .setDescription('Direct file attachment to scan')
        .setDescriptionLocalizations({
          de: 'Direkter Dateianhang zum Überprüfen',
          'es-ES': 'Archivo adjunto directo para escanear',
          fr: 'Fichier joint direct à analyser',
        })
        .setRequired(false)
    ),

  formatScanEmbed,

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const serverConfig = await db.getServerConfig(interaction.guildId);
    const lang = serverConfig.language || 'de';
    const sf = getLocale(lang).scanfile;

    const directAttachment = interaction.options.getAttachment('file');
    const messageInput = interaction.options.getString('message');

    let targetAttachment = directAttachment;
    let authorTag = null;

    // Case 1: Message link or ID specified
    if (!targetAttachment && messageInput) {
      const match = messageInput.match(/\d{17,20}$/);
      const messageId = match ? match[0] : messageInput.trim();

      try {
        const msg = await interaction.channel.messages.fetch(messageId);
        if (msg && msg.attachments.size > 0) {
          targetAttachment = msg.attachments.first();
          authorTag = msg.author.tag;
        }
      } catch {
        return interaction.editReply({
          content: sf.err_msg_not_found(messageInput),
        });
      }
    }

    // Case 2: No input -> auto-search the last message with attachment in the channel
    if (!targetAttachment) {
      try {
        const recentMessages = await interaction.channel.messages.fetch({ limit: 20 });
        const msgWithFile = recentMessages.find(m => m.attachments.size > 0);
        if (msgWithFile) {
          targetAttachment = msgWithFile.attachments.first();
          authorTag = msgWithFile.author.tag;
        }
      } catch (err) {
        console.error('[ScanFile] Error fetching recent messages:', err.message);
      }
    }

    if (!targetAttachment) {
      return interaction.editReply({
        content: sf.err_no_file,
      });
    }

    const result = await scanFileUrl(targetAttachment.url, targetAttachment.name);

    if (result.noApiKey) {
      return interaction.editReply({
        content: sf.err_no_api_key,
      });
    }

    let embed = formatScanEmbed(result, targetAttachment.name, targetAttachment.size, authorTag, lang);
    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
