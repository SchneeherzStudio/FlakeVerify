// src/commands/scan.js
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { scanProfile } = require('../services/profileScanner');
const { sendTeamAlert } = require('../services/teamAlert');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('scan')
    .setDescription('Manually scan a user\'s profile')
    .setDescriptionLocalizations({
      de: 'Profil eines Nutzers manuell auf Risiken überprüfen',
      'es-ES': 'Escanear manualmente el perfil de un usuario',
      fr: 'Analyser manuellement le profil d\'un utilisateur',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o
      .setName('user')
      .setDescription('The user to scan')
      .setDescriptionLocalizations({
        de: 'Der zu überprüfende Nutzer',
        'es-ES': 'El usuario a escanear',
        fr: 'L\'utilisateur à analyser',
      })
      .setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const serverConfig = await db.getServerConfig(interaction.guild.id);
    const strings      = getLocale(serverConfig.language);
    const s            = strings.scan;

    const target = interaction.options.getMember('user');
    if (!target) return interaction.editReply({ content: s.user_not_found });

    const result    = await scanProfile(target, serverConfig);
    const riskEmoji = result.riskScore >= 70 ? '🔴' : result.riskScore >= 40 ? '🟡' : '🟢';

    // Format localized flags
    const formattedFlags = result.flags.map(f => {
      if (f === 'flag_bio_age' && result.minorAge) return strings.flag_bio_age(result.minorAge);
      if (f === 'flag_scam_link') return result.scamUrls.map(u => strings.flag_scam_link(u)).join('\n');
      return strings[f] || f;
    }).join('\n') || s.none_ok;

    // Summarise Discord invite results
    let inviteField = s.none;
    if (result.discordInviteResults?.length > 0) {
      inviteField = result.discordInviteResults.map(r => {
        if (!r.valid) return `\`discord.gg/${r.code}\` ${s.invalid_invite}`;
        return `\`discord.gg/${r.code}\` — **${r.serverName}** (Score: ${r.riskScore}) ${r.flags.join(', ')}`;
      }).join('\n');
    }

    await interaction.editReply({
      embeds: [{
        title: s.title(target.user.tag),
        fields: [
          { name: s.risk_score,        value: `${riskEmoji} **${result.riskScore}/100**`, inline: true },
          { name: s.auto_action,       value: result.autoAction,                           inline: true },
          { name: s.globally_verified, value: await db.isVerified(target.id) ? s.yes : s.no, inline: true },
          { name: s.flags,             value: formattedFlags,                              inline: false },
          { name: s.scam_urls,         value: result.scamUrls.join('\n') || s.none,        inline: false },
          { name: s.discord_invites,   value: inviteField,                                 inline: false },
          { name: s.custom_status,     value: target.presence?.activities?.find(a => a.state)?.state || s.none, inline: true },
        ],
        color: result.riskScore >= 70 ? 0xED4245 : result.riskScore >= 40 ? 0xFEE75C : 0x57F287,
        thumbnail: { url: target.user.displayAvatarURL() },
        timestamp: new Date().toISOString(),
      }],
    });

    if (result.riskScore >= 40) {
      await sendTeamAlert(interaction.guild, target, result, serverConfig);
    }
  },
};
