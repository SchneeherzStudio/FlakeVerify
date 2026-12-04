// src/commands/premium.js
const { SlashCommandBuilder } = require('discord.js');
const db = require('../services/database');
const { getGuildTier, PREMIUM_SKU_ID, createPremiumActionRow } = require('../services/premium');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('premium')
    .setDescription('View premium status, exclusive features and upgrade options')
    .setDescriptionLocalizations({
      de: 'Premium-Status, exklusive Funktionen und Upgrade-Optionen einsehen',
      'es-ES': 'Ver estado Premium, funciones exclusivas y opciones de mejora',
      fr: 'Voir le statut Premium, les fonctionnalités exclusives et les options',
    }),

  async execute(interaction) {
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const p = getLocale(serverConfig.language).premium;

    const { tier, isPremium, expiresAt } = await getGuildTier(
      interaction.guildId,
      interaction,
      interaction.client
    );

    const expiryText = expiresAt
      ? `<t:${Math.floor(expiresAt / 1000)}:R>`
      : (isPremium ? p.expires_unlimited : '—');

    let embed = {
      title: p.title,
      description: isPremium ? p.desc_active(tier) : p.desc_free,
      fields: [
        { name: p.field_plan, value: `\`${tier}\``, inline: true },
        { name: p.field_expires, value: expiryText, inline: true },
        { name: p.field_status, value: isPremium ? p.status_active : p.status_free, inline: true },
        {
          name: p.features_title,
          value: p.features_list,
          inline: false,
        },
      ],
      color: isPremium ? 0xFEE75C : 0x5865F2,
      footer: { text: `SKU: ${PREMIUM_SKU_ID}` },
      timestamp: new Date().toISOString(),
    };

    embed = await attachAdToEmbed(embed, interaction.guildId, interaction.client);

    const components = isPremium ? [] : [createPremiumActionRow()];

    await interaction.reply({
      embeds: [embed],
      components,
      flags: 64,
    });
  },
};
