// src/commands/verifystatus.js
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verifystatus')
    .setDescription('Check the verification status of a user')
    .setDescriptionLocalizations({
      de: 'Verifizierungsstatus eines Nutzers prüfen',
      'es-ES': 'Comprobar el estado de verificación de un usuario',
      fr: 'Vérifier le statut de vérification d\'un utilisateur',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o
      .setName('user')
      .setDescription('The user to check (leave empty = yourself)')
      .setDescriptionLocalizations({
        de: 'Der zu prüfende Nutzer (leer = du selbst)',
        'es-ES': 'El usuario a comprobar (vacío = tú mismo)',
        fr: 'L\'utilisateur à vérifier (vide = vous-même)',
      })
      .setRequired(false)),

  async execute(interaction) {
    const serverConfig = await db.getServerConfig(interaction.guild.id);
    const s = getLocale(serverConfig.language).verifystatus;

    const target   = interaction.options.getUser('user') || interaction.user;
    const verified = await db.isVerified(target.id);
    const pending  = await db.getPending(target.id, interaction.guild.id);

    await interaction.reply({
      embeds: [{
        title: s.title(target.tag),
        fields: [
          { name: s.global_verified, value: verified ? s.yes : s.no, inline: true },
          { name: s.pending, value: pending ? s.pending_yes(pending.risk_score) : s.pending_no, inline: true },
          { name: s.attempts, value: pending ? `${pending.attempts}/3` : '—', inline: true },
        ],
        color: verified ? 0x57F287 : 0xED4245,
        thumbnail: { url: target.displayAvatarURL() },
      }],
      flags: 64,
    });
  },
};
