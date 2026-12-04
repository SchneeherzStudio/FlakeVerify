// src/commands/setup.js
const { SlashCommandBuilder, PermissionFlagsBits, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../services/database');
const { getLocale } = require('../locales');
const {
  ContainerBuilder,
  SectionBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  IS_COMPONENTS_V2,
} = require('../utils/componentsV2');

const LANG_LABELS = {
  de: '🇩🇪 Deutsch (de)',
  en: '🇬🇧 English (en)',
  es: '🇪🇸 Español (es)',
  fr: '🇫🇷 Français (fr)',
};

/**
 * Builds the interactive Components V2 Setup Dashboard split into 2 grouped Containers
 * (29 total components — well below Discord's 40-component limit).
 * Automatically renders in the server's configured language (de, en, es, fr).
 * @param {import('discord.js').Guild} guild
 * @param {object} serverConfig
 * @returns {ContainerBuilder[]}
 */
function buildSetupComponents(guild, serverConfig = {}) {
  const currentLang = serverConfig.language || 'de';
  const strings = getLocale(currentLang);
  const s = strings.setup;

  // ── Container 1: Rollen, Kanäle & Sprache ─────────────────────────────────
  const coreContainer = new ContainerBuilder()
    .setAccentColor(0x5865F2)
    .addTextDisplayComponents(
      new TextDisplayBuilder(s.container1_title)
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );

  // 1. Verifizierungs-Rolle
  const roleDisplay = serverConfig.verified_role_id
    ? `<@&${serverConfig.verified_role_id}> (\`${serverConfig.verified_role_id}\`)`
    : s.not_set_required;
  coreContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.role_title}\n${s.role_desc}\n**${s.current_label}:** ${roleDisplay}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:verified_role`)
          .setLabel(s.role_btn)
          .setStyle(serverConfig.verified_role_id ? ButtonStyle.Secondary : ButtonStyle.Primary)
      )
  );

  // 2. Team-Channel
  const teamChannelDisplay = serverConfig.team_channel_id
    ? `<#${serverConfig.team_channel_id}> (\`${serverConfig.team_channel_id}\`)`
    : s.not_set_required;
  coreContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.team_title}\n${s.team_desc}\n**${s.current_label}:** ${teamChannelDisplay}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:team_channel`)
          .setLabel(s.team_btn)
          .setStyle(serverConfig.team_channel_id ? ButtonStyle.Secondary : ButtonStyle.Primary)
      )
  );

  // 3. Log-Channel
  const logChannelDisplay = serverConfig.log_channel_id
    ? `<#${serverConfig.log_channel_id}> (\`${serverConfig.log_channel_id}\`)`
    : s.log_none;
  coreContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.log_title}\n${s.log_desc}\n**${s.current_label}:** ${logChannelDisplay}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:log_channel`)
          .setLabel(s.log_btn)
          .setStyle(ButtonStyle.Secondary)
      )
  );

  // 4. Sprache
  const langDisplay = LANG_LABELS[currentLang] || currentLang;
  coreContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.lang_title}\n${s.lang_desc}\n**${s.current_label}:** **${langDisplay}**`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:language`)
          .setLabel(s.lang_btn)
          .setStyle(ButtonStyle.Secondary)
      )
  );

  // ── Container 2: Sicherheitsparameter & KI-Regeln ──────────────────────────
  const isReady = Boolean(serverConfig.verified_role_id && serverConfig.team_channel_id);
  const rulesContainer = new ContainerBuilder()
    .setAccentColor(isReady ? 0x57F287 : 0xFEE75C)
    .addTextDisplayComponents(
      new TextDisplayBuilder(s.container2_title)
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );

  // 5. Mindest-Account-Alter
  const minDays = serverConfig.min_account_days ?? 30;
  rulesContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.age_title}\n${s.age_desc}\n**${s.current_label}:** ${s.age_value(minDays)}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:min_account_days`)
          .setLabel(s.age_btn)
          .setStyle(ButtonStyle.Secondary)
      )
  );

  // 6. Verifizierungs-Timeout
  const timeoutMin = serverConfig.timeout_minutes ?? 10;
  rulesContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.timeout_title}\n${s.timeout_desc}\n**${s.current_label}:** ${s.timeout_value(timeoutMin)}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:timeout_minutes`)
          .setLabel(s.timeout_btn)
          .setStyle(ButtonStyle.Secondary)
      )
  );

  // 7. Server-Regeln (für KI-Regelassistent)
  const rulesSummary = serverConfig.rules_text
    ? (serverConfig.rules_text.length > 70 ? serverConfig.rules_text.slice(0, 70) + '...' : serverConfig.rules_text)
    : s.rules_none;
  rulesContainer.addComponent(
    new SectionBuilder()
      .addTextDisplay(
        `### ${s.rules_title}\n${s.rules_desc}\n**${s.current_label}:** ${rulesSummary}`
      )
      .setAccessory(
        new ButtonBuilder()
          .setCustomId(`setup_edit:${guild.id}:rules_text`)
          .setLabel(s.rules_btn)
          .setStyle(ButtonStyle.Secondary)
      )
  );

  rulesContainer.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
  );

  const statusText = isReady ? s.status_ready : s.status_incomplete;
  rulesContainer.addTextDisplayComponents(new TextDisplayBuilder(statusText));

  return [coreContainer, rulesContainer];
}

function buildSetupContainer(guild, serverConfig = {}) {
  return buildSetupComponents(guild, serverConfig)[0];
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Open the interactive server setup dashboard (Components V2)')
    .setDescriptionLocalizations({
      de: 'Interaktives Server-Setup Dashboard öffnen (Components V2)',
      'es-ES': 'Abrir el panel de configuración interactivo (Components V2)',
      fr: 'Ouvrir le tableau de bord de configuration interactif (Components V2)',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  buildSetupComponents,
  buildSetupContainer,

  async execute(interaction) {
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const components = buildSetupComponents(interaction.guild, serverConfig);

    await interaction.reply({
      components,
      flags: [IS_COMPONENTS_V2],
    });
  },
};
