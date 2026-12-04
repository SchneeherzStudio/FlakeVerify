// src/commands/unverify.js
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../services/database');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unverify')
    .setDescription('Remove global verification from a user (admin only)')
    .setDescriptionLocalizations({
      de: 'Globale Verifizierung eines Nutzers aufheben (nur Admins)',
      'es-ES': 'Eliminar la verificación global de un usuario (solo administradores)',
      fr: 'Retirer la vérification globale d\'un utilisateur (admins uniquement)',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(o => o
      .setName('user')
      .setDescription('The user to unverify')
      .setDescriptionLocalizations({
        de: 'Der zu de-verifizierende Nutzer',
        'es-ES': 'El usuario a desverificar',
        fr: 'L\'utilisateur à dé-vérifier',
      })
      .setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const serverConfig = await db.getServerConfig(interaction.guild.id);
    const s = getLocale(serverConfig.language).unverify;

    await db.removeVerified(target.id);
    await db.addAuditLog(interaction.guild.id, target.id, 'unverified', interaction.user.id);

    try {
      const member = await interaction.guild.members.fetch(target.id).catch(() => null);
      if (member && serverConfig.verified_role_id) {
        await member.roles.remove(serverConfig.verified_role_id);
      }
    } catch { /* ignore */ }

    await interaction.reply({
      embeds: [{ description: s.success(target.tag), color: 0xFEE75C }],
      flags: 64,
    });
  },
};
