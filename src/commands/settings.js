// src/commands/settings.js
const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
} = require('discord.js');
const db = require('../services/database');
const { FEATURES, getGuildTier, createPremiumButton } = require('../services/premium');
const { getLocale } = require('../locales');
const {
  ContainerBuilder,
  SectionBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  IS_COMPONENTS_V2,
} = require('../utils/componentsV2');

const SETTINGS_METADATA = [
  // ── Page 1 / Group 1: Basis-Schutz & Moderation ────────────────────────────
  {
    key: 'enable_captcha',
    group: 'basic',
    default: true,
  },
  {
    key: 'auto_delete_links',
    group: 'basic',
    default: false,
  },
  {
    key: 'anti_spam',
    group: 'basic',
    default: true,
  },
  {
    key: 'auto_ban_scam',
    group: 'basic',
    default: true,
  },
  {
    key: 'filter_toxic_messages',
    group: 'basic',
    default: true,
  },

  // ── Page 2 / Group 2: Erweiterte Sicherheit, KI & Premium ──────────────────
  {
    key: 'anti_raid',
    group: 'premium',
    default: true,
    premiumFeature: FEATURES.ADVANCED_ANTI_RAID,
  },
  {
    key: 'file_scan',
    group: 'premium',
    default: true,
    premiumFeature: FEATURES.AUTOMATIC_FILE_SCAN,
  },
  {
    key: 'ai_moderation',
    group: 'premium',
    default: false,
    premiumFeature: FEATURES.AI_MODERATION,
  },
  {
    key: 'show_ads',
    group: 'premium',
    default: true,
    premiumFeature: FEATURES.NO_ADS,
    invertPremiumGate: true,
  },
];

/**
 * Helper to build a single setting SectionBuilder with inline toggle button
 */
function buildSettingSection(guildId, item, serverConfig, isPremium, page, st) {
  const rawEnabled = serverConfig[item.key] !== undefined
    ? Boolean(serverConfig[item.key])
    : item.default;

  const isLockedByPremium = Boolean(item.premiumFeature && !isPremium);

  let isEnabled = rawEnabled;
  if (isLockedByPremium) {
    isEnabled = item.invertPremiumGate ? true : false;
  }

  let statusLine = isEnabled ? st.status_enabled : st.status_disabled;
  if (isLockedByPremium) {
    statusLine = item.invertPremiumGate
      ? st.status_locked_invert
      : st.status_locked;
  }

  const labelSuffix = isLockedByPremium ? ' 🔒' : '';
  const toggleButton = new ButtonBuilder()
    .setCustomId(`settings_toggle:${guildId}:${item.key}:${page}`)
    .setLabel((isEnabled ? st.btn_on : st.btn_off) + labelSuffix)
    .setStyle(isEnabled ? ButtonStyle.Success : ButtonStyle.Danger);

  const itemLocale = st.items[item.key] || { name: item.key, desc: '' };

  return new SectionBuilder()
    .addTextDisplay(`### ${itemLocale.name}\n${itemLocale.desc}\n${statusLine}`)
    .setAccessory(toggleButton);
}

/**
 * Helper to build the pagination / view-mode navigation ActionRow
 */
function buildPageNavigationRow(guildId, currentPage, st) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`settings_page:${guildId}:1`)
      .setLabel(st.nav_page1)
      .setStyle(currentPage === '1' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(currentPage === '1'),
    new ButtonBuilder()
      .setCustomId(`settings_page:${guildId}:2`)
      .setLabel(st.nav_page2)
      .setStyle(currentPage === '2' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(currentPage === '2'),
    new ButtonBuilder()
      .setCustomId(`settings_page:${guildId}:all`)
      .setLabel(st.nav_all)
      .setStyle(currentPage === 'all' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(currentPage === 'all')
  );
}

/**
 * Builds the Discord Components V2 Settings UI (strictly <= 40 total components).
 * Automatically renders in the server's configured language (de, en, es, fr).
 * Supports:
 * - Page '1': Basic Security & Moderation (27 components)
 * - Page '2': Extended Security, AI & Premium (27 components)
 * - Page 'all': Compact 2-Container Grouped View (38 components)
 *
 * @param {string} guildId
 * @param {object} serverConfig
 * @param {boolean} isPremium
 * @param {'1'|'2'|'all'} [page='1']
 * @returns {ContainerBuilder[]} Array of top-level ContainerBuilders
 */
function buildSettingsComponents(guildId, serverConfig = {}, isPremium = false, page = '1') {
  const normalizedPage = ['1', '2', 'all'].includes(String(page)) ? String(page) : '1';
  const strings = getLocale(serverConfig.language);
  const st = strings.settings;

  const basicItems = SETTINGS_METADATA.filter(i => i.group === 'basic');
  const premiumItems = SETTINGS_METADATA.filter(i => i.group === 'premium');

  // ── Mode 'all': Two cleanly grouped Containers in one view (<= 38 components)
  if (normalizedPage === 'all') {
    const basicContainer = new ContainerBuilder()
      .setAccentColor(0x5865F2)
      .addTextDisplayComponents(
        new TextDisplayBuilder(st.group1_header)
      );

    for (const item of basicItems) {
      basicContainer.addComponent(buildSettingSection(guildId, item, serverConfig, isPremium, 'all', st));
    }

    const premiumContainer = new ContainerBuilder()
      .setAccentColor(isPremium ? 0xFEE75C : 0xEB459E)
      .addTextDisplayComponents(
        new TextDisplayBuilder(st.group2_header(isPremium))
      );

    if (!isPremium) {
      premiumContainer.addComponent(
        new SectionBuilder()
          .addTextDisplay(`${st.upgrade_title}\n${st.upgrade_desc_short}`)
          .setAccessory(createPremiumButton())
      );
    }

    for (const item of premiumItems) {
      premiumContainer.addComponent(buildSettingSection(guildId, item, serverConfig, isPremium, 'all', st));
    }

    premiumContainer.addActionRowComponents(buildPageNavigationRow(guildId, 'all', st));

    return [basicContainer, premiumContainer];
  }

  // ── Mode '1' or '2': Paginated Detailed View with Dividers (<= 27 components)
  const isPage2 = normalizedPage === '2';
  const itemsToShow = isPage2 ? premiumItems : basicItems;

  const container = new ContainerBuilder()
    .setAccentColor(isPage2 ? (isPremium ? 0xFEE75C : 0xEB459E) : 0x5865F2)
    .addTextDisplayComponents(
      new TextDisplayBuilder(
        isPage2 ? st.page2_header(isPremium) : st.page1_header
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );

  if (isPage2 && !isPremium) {
    const upgradeSection = new SectionBuilder()
      .addTextDisplay(`${st.upgrade_title}\n${st.upgrade_desc}`)
      .setAccessory(createPremiumButton());

    container.addComponent(upgradeSection);
    container.addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );
  }

  for (let i = 0; i < itemsToShow.length; i++) {
    const item = itemsToShow[i];
    container.addComponent(buildSettingSection(guildId, item, serverConfig, isPremium, normalizedPage, st));

    if (i < itemsToShow.length - 1) {
      container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
      );
    }
  }

  container.addSeparatorComponents(
    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
  );
  container.addActionRowComponents(buildPageNavigationRow(guildId, normalizedPage, st));

  return [container];
}

/**
 * Backward-compatible wrapper returning the first container
 */
function buildSettingsContainer(guildId, serverConfig = {}, isPremium = false, page = '1') {
  return buildSettingsComponents(guildId, serverConfig, isPremium, page)[0];
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('settings')
    .setDescription('Configure security modules and bot settings (Components V2)')
    .setDescriptionLocalizations({
      de: 'Sicherheitsmodule und Bot-Einstellungen konfigurieren (Components V2)',
      'es-ES': 'Configurar módulos de seguridad y ajustes del bot (Components V2)',
      fr: 'Configurer les modules de sécurité et les paramètres du bot (Components V2)',
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  SETTINGS_METADATA,
  buildSettingsComponents,
  buildSettingsContainer,

  async execute(interaction) {
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const { isPremium } = await getGuildTier(interaction.guildId, interaction, interaction.client);
    const components = buildSettingsComponents(interaction.guildId, serverConfig, isPremium, '1');

    await interaction.reply({
      components,
      flags: [IS_COMPONENTS_V2],
    });
  },
};
