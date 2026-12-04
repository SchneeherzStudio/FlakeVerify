// src/services/adService.js
const db = require('./database');
const { hasFeature, FEATURES } = require('./premium');
const { getLocale } = require('../locales');

let adIndex = 0;

/**
 * Get the next advertisement in rotation for a given language
 * @param {string} [lang='de']
 */
function getNextAd(lang = 'de') {
  const ads = getLocale(lang).ads || getLocale('de').ads;
  const ad = ads[adIndex % ads.length];
  adIndex++;
  return ad;
}

/**
 * Check if ads should be shown on this server
 * @param {string} guildId
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<boolean>}
 */
async function shouldShowAds(guildId, client = null) {
  if (!guildId) return true;

  // Check if server has the NO_ADS premium feature (SKU 1551618168630542479)
  const hasNoAdsFeature = await hasFeature(guildId, FEATURES.NO_ADS, null, client);
  if (!hasNoAdsFeature) {
    // Free servers cannot disable ads
    return true;
  }

  // Premium servers get an ad-free experience unless explicitly toggled ON in /settings
  const config = await db.getServerConfig(guildId);
  return config.show_ads === true;
}

/**
 * Attach a promotional footer or field to an embed if enabled
 * @param {object} embed
 * @param {string} guildId
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<object>}
 */
async function attachAdToEmbed(embed, guildId, client = null) {
  const show = await shouldShowAds(guildId, client);
  if (!show) return embed;

  const config = guildId ? await db.getServerConfig(guildId) : {};
  const ad = getNextAd(config.language || 'de');
  const modified = { ...embed };

  // Append sponsor note to footer
  if (modified.footer && modified.footer.text) {
    modified.footer.text += ` • ⚡ Ad: ${ad.title}`;
  } else {
    modified.footer = { text: `⚡ Ad: ${ad.title} — ${ad.text}` };
  }

  return modified;
}

/**
 * Get ad text line formatted in markdown
 * @param {string} guildId
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<string|null>}
 */
async function getAdFooterText(guildId, client = null) {
  const show = await shouldShowAds(guildId, client);
  if (!show) return null;

  const config = guildId ? await db.getServerConfig(guildId) : {};
  const ad = getNextAd(config.language || 'de');
  return `\n\n- - -\n*📢 [${ad.title}](${ad.url}): ${ad.text}*`;
}

module.exports = {
  shouldShowAds,
  attachAdToEmbed,
  getAdFooterText,
  getNextAd,
};
