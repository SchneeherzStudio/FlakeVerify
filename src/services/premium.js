// src/services/premium.js
const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const db = require('./database');
const { getLocale } = require('../locales');

const PREMIUM_SKU_ID = process.env.PREMIUM_SKU_ID || '1551618168630542479';

const TIERS = {
  FREE: 'FREE',
  PREMIUM: 'PREMIUM',
  ENTERPRISE: 'ENTERPRISE',
};

const FEATURES = {
  AI_MODERATION: 'AI_MODERATION',
  AUTOMATIC_FILE_SCAN: 'AUTOMATIC_FILE_SCAN',
  ADVANCED_ANTI_RAID: 'ADVANCED_ANTI_RAID',
  NO_ADS: 'NO_ADS',
  CUSTOM_BRANDING: 'CUSTOM_BRANDING',
  EXTENDED_AUDIT_LOG: 'EXTENDED_AUDIT_LOG',
};

const FEATURE_LABELS = {
  [FEATURES.AI_MODERATION]: '🤖 KI-Unterstützung & Regel-Assistent (/ai & /askrules)',
  [FEATURES.AUTOMATIC_FILE_SCAN]: '☣️ Automatischer VirusTotal Datei-Scan',
  [FEATURES.ADVANCED_ANTI_RAID]: '🛡️ Erweiterter Anti-Raid Schutz',
  [FEATURES.NO_ADS]: '🚫 Werbefreiheit (Werbehinweise deaktivieren)',
  [FEATURES.CUSTOM_BRANDING]: '🎨 Eigenes Branding',
  [FEATURES.EXTENDED_AUDIT_LOG]: '📋 Erweitertes Audit-Log',
};

// Which features are enabled per tier
const TIER_FEATURES = {
  [TIERS.FREE]: [],
  [TIERS.PREMIUM]: [
    FEATURES.AI_MODERATION,
    FEATURES.AUTOMATIC_FILE_SCAN,
    FEATURES.ADVANCED_ANTI_RAID,
    FEATURES.NO_ADS,
    FEATURES.EXTENDED_AUDIT_LOG,
  ],
  [TIERS.ENTERPRISE]: Object.values(FEATURES),
};

// Lightweight cache for Discord SKU entitlements per guild (guildId => { active, expiresAt, checkedAt })
const entitlementCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Create a native Discord Premium Upgrade Button for the configured SKU
 * @returns {ButtonBuilder}
 */
function createPremiumButton() {
  return new ButtonBuilder()
    .setStyle(ButtonStyle.Premium)
    .setSKUId(PREMIUM_SKU_ID);
}

/**
 * Create an ActionRow containing the native Discord Premium Upgrade Button
 * @returns {ActionRowBuilder}
 */
function createPremiumActionRow() {
  return new ActionRowBuilder().addComponents(createPremiumButton());
}

/**
 * Invalidate or update the in-memory entitlement cache for a guild
 * @param {string} guildId
 * @param {{ active: boolean, expiresAt: number|null }|null} data
 */
function setEntitlementCache(guildId, data = null) {
  if (!guildId) return;
  if (!data) {
    entitlementCache.delete(guildId);
  } else {
    entitlementCache.set(guildId, { ...data, checkedAt: Date.now() });
  }
}

/**
 * Check if a guild has an active Discord Entitlement for PREMIUM_SKU_ID
 * @param {string} guildId
 * @param {import('discord.js').BaseInteraction|null} [interaction]
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<{ active: boolean, expiresAt: number|null }>}
 */
async function checkSkuEntitlement(guildId, interaction = null, client = null) {
  if (!guildId) return { active: false, expiresAt: null };

  // 1. Check live entitlements attached directly to the interaction payload
  if (interaction?.entitlements && interaction.entitlements.size > 0) {
    const matching = interaction.entitlements.find(
      e => e.skuId === PREMIUM_SKU_ID && (typeof e.isActive === 'function' ? e.isActive() : !e.deleted)
    );
    if (matching) {
      const result = { active: true, expiresAt: matching.endsTimestamp || null };
      setEntitlementCache(guildId, result);
      return result;
    }
  }

  // 2. Check in-memory cache
  const cached = entitlementCache.get(guildId);
  if (cached && Date.now() - cached.checkedAt < CACHE_TTL_MS) {
    if (!cached.expiresAt || cached.expiresAt > Date.now()) {
      return { active: cached.active, expiresAt: cached.expiresAt };
    }
    entitlementCache.delete(guildId);
  }

  // 3. Query Discord Application Entitlements manager if client is available
  const resolvedClient = client || interaction?.client;
  if (resolvedClient?.application?.entitlements) {
    try {
      const entitlements = await resolvedClient.application.entitlements.fetch({
        guild: guildId,
        skus: [PREMIUM_SKU_ID],
        excludeEnded: true,
        excludeDeleted: true,
      });

      const activeEnt = entitlements.find(
        e => e.skuId === PREMIUM_SKU_ID && (typeof e.isActive === 'function' ? e.isActive() : !e.deleted)
      );

      if (activeEnt) {
        const result = { active: true, expiresAt: activeEnt.endsTimestamp || null };
        setEntitlementCache(guildId, result);
        // Sync to DB in background
        db.updateServerConfigFields(guildId, {
          premium_tier: TIERS.PREMIUM,
          premium_expires_at: activeEnt.endsTimestamp || null,
        }).catch(() => null);
        return result;
      } else {
        setEntitlementCache(guildId, { active: false, expiresAt: null });
      }
    } catch (err) {
      console.warn('[Premium] Could not fetch SKU entitlements from Discord:', err.message);
    }
  }

  return { active: false, expiresAt: null };
}

/**
 * Sync all active Discord SKU entitlements into the database on startup
 * @param {import('discord.js').Client} client
 */
async function syncApplicationEntitlements(client) {
  if (!client?.application?.entitlements) return;
  try {
    const entitlements = await client.application.entitlements.fetch({
      skus: [PREMIUM_SKU_ID],
      excludeEnded: true,
      excludeDeleted: true,
    });

    let activeCount = 0;
    for (const [, ent] of entitlements) {
      if (ent.skuId === PREMIUM_SKU_ID && ent.guildId && ent.isActive()) {
        activeCount++;
        setEntitlementCache(ent.guildId, { active: true, expiresAt: ent.endsTimestamp || null });
        await db.updateServerConfigFields(ent.guildId, {
          premium_tier: TIERS.PREMIUM,
          premium_expires_at: ent.endsTimestamp || null,
        });
      }
    }
    console.log(`[Premium] Synced ${activeCount} active SKU entitlement(s) (SKU: ${PREMIUM_SKU_ID}).`);
  } catch (err) {
    console.warn('[Premium] Entitlement startup sync skipped:', err.message);
  }
}

/**
 * Get current tier of a guild (accounting for Discord SKU entitlement and DB expiration)
 * @param {string} guildId
 * @param {import('discord.js').BaseInteraction|null} [interaction]
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<{ tier: string, isPremium: boolean, expiresAt: number|null, skuId: string }>}
 */
async function getGuildTier(guildId, interaction = null, client = null) {
  // 1. Check Discord Native SKU Entitlement
  const skuCheck = await checkSkuEntitlement(guildId, interaction, client);
  if (skuCheck.active) {
    return {
      tier: TIERS.PREMIUM,
      isPremium: true,
      expiresAt: skuCheck.expiresAt,
      skuId: PREMIUM_SKU_ID,
    };
  }

  // 2. Fallback to Database configuration
  const config = await db.getServerConfig(guildId);
  const tier = config.premium_tier || TIERS.FREE;
  const expiresAt = config.premium_expires_at ? Number(config.premium_expires_at) : null;

  // Check expiration if set
  if (expiresAt && Date.now() > expiresAt) {
    // Expired -> revert to FREE
    await db.updateServerConfigFields(guildId, { premium_tier: TIERS.FREE, premium_expires_at: null });
    return { tier: TIERS.FREE, isPremium: false, expiresAt: null, skuId: PREMIUM_SKU_ID };
  }

  const isPremium = tier === TIERS.PREMIUM || tier === TIERS.ENTERPRISE;
  return { tier, isPremium, expiresAt, skuId: PREMIUM_SKU_ID };
}

/**
 * Check if a guild has access to a specific feature
 * @param {string} guildId
 * @param {string} featureKey
 * @param {import('discord.js').BaseInteraction|null} [interaction]
 * @param {import('discord.js').Client|null} [client]
 * @returns {Promise<boolean>}
 */
async function hasFeature(guildId, featureKey, interaction = null, client = null) {
  const { tier } = await getGuildTier(guildId, interaction, client);
  const allowedFeatures = TIER_FEATURES[tier] || [];
  return allowedFeatures.includes(featureKey);
}

/**
 * Middleware/Guard: If guild lacks feature, reply with upgrade notice + native SKU button and return false
 * @param {import('discord.js').BaseInteraction} interaction
 * @param {string} featureKey
 * @returns {Promise<boolean>}
 */
async function assertFeature(interaction, featureKey) {
  const allowed = await hasFeature(interaction.guildId, featureKey, interaction, interaction.client);
  if (!allowed) {
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const p = getLocale(serverConfig.language).premium;
    const label = p.feature_labels?.[featureKey] || FEATURE_LABELS[featureKey] || featureKey;
    const payload = {
      embeds: [{
        title: p.gate_title,
        description: p.gate_desc(label),
        color: 0xFEE75C,
        footer: { text: `SKU: ${PREMIUM_SKU_ID}` },
      }],
      components: [createPremiumActionRow()],
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(payload);
    } else {
      await interaction.reply({ ...payload, flags: 64 });
    }
    return false;
  }
  return true;
}

/**
 * Set guild tier (e.g. from webhook, entitlement event or admin grant)
 */
async function setGuildTier(guildId, tier = TIERS.PREMIUM, durationDays = 30) {
  const expiresAt = durationDays ? Date.now() + (durationDays * 24 * 60 * 60 * 1000) : null;
  await db.updateServerConfigFields(guildId, {
    premium_tier: tier,
    premium_expires_at: expiresAt,
  });
  setEntitlementCache(guildId, {
    active: tier === TIERS.PREMIUM || tier === TIERS.ENTERPRISE,
    expiresAt,
  });
  return { tier, expiresAt };
}

module.exports = {
  PREMIUM_SKU_ID,
  TIERS,
  FEATURES,
  FEATURE_LABELS,
  TIER_FEATURES,
  createPremiumButton,
  createPremiumActionRow,
  setEntitlementCache,
  checkSkuEntitlement,
  syncApplicationEntitlements,
  getGuildTier,
  hasFeature,
  assertFeature,
  setGuildTier,
};
