// src/index.js
require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

const { handleGuildMemberAdd } = require('./handlers/guildMemberAdd');
const { handleInteraction } = require('./handlers/interactionCreate');
const { handleMessageCreate } = require('./handlers/messageCreate');
const db = require('./services/database');
const {
  PREMIUM_SKU_ID,
  TIERS,
  setEntitlementCache,
  syncApplicationEntitlements,
} = require('./services/premium');

// ── Client Setup ─────────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember],
});

// ── Load Commands ─────────────────────────────────────────────────────────────
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
    console.log(`[Commands] Loaded: /${command.data.name}`);
  }
}

// ── Events ────────────────────────────────────────────────────────────────────
client.once('clientReady', async () => {
  console.log(`\n✅ Bot online as ${client.user.tag}`);
  console.log(`📦 Serving ${client.guilds.cache.size} server(s)\n`);
  client.user.setActivity('Verifying members 🔐', { type: 3 });
  await syncApplicationEntitlements(client);
});

client.on('guildMemberAdd', handleGuildMemberAdd);
client.on('interactionCreate', handleInteraction);
client.on('messageCreate', handleMessageCreate);

// ── Discord App Monetization / SKU Entitlement Events ─────────────────────────
client.on('entitlementCreate', async entitlement => {
  if (entitlement.skuId === PREMIUM_SKU_ID && entitlement.guildId) {
    console.log(`[Premium] SKU ${PREMIUM_SKU_ID} activated for guild ${entitlement.guildId}`);
    setEntitlementCache(entitlement.guildId, {
      active: true,
      expiresAt: entitlement.endsTimestamp || null,
    });
    await db.updateServerConfigFields(entitlement.guildId, {
      premium_tier: TIERS.PREMIUM,
      premium_expires_at: entitlement.endsTimestamp || null,
    }).catch(err => console.error('[Premium] DB update error:', err.message));
  }
});

client.on('entitlementUpdate', async (_oldEntitlement, newEntitlement) => {
  if (newEntitlement.skuId === PREMIUM_SKU_ID && newEntitlement.guildId) {
    const isActive = newEntitlement.isActive();
    console.log(`[Premium] SKU ${PREMIUM_SKU_ID} updated for guild ${newEntitlement.guildId} (active=${isActive})`);
    setEntitlementCache(newEntitlement.guildId, {
      active: isActive,
      expiresAt: newEntitlement.endsTimestamp || null,
    });
    await db.updateServerConfigFields(newEntitlement.guildId, {
      premium_tier: isActive ? TIERS.PREMIUM : TIERS.FREE,
      premium_expires_at: isActive ? (newEntitlement.endsTimestamp || null) : null,
    }).catch(err => console.error('[Premium] DB update error:', err.message));
  }
});

client.on('entitlementDelete', async entitlement => {
  if (entitlement.skuId === PREMIUM_SKU_ID && entitlement.guildId) {
    console.log(`[Premium] SKU ${PREMIUM_SKU_ID} removed for guild ${entitlement.guildId}`);
    setEntitlementCache(entitlement.guildId, { active: false, expiresAt: null });
    await db.updateServerConfigFields(entitlement.guildId, {
      premium_tier: TIERS.FREE,
      premium_expires_at: null,
    }).catch(err => console.error('[Premium] DB update error:', err.message));
  }
});

client.on('error', err => console.error('[Client Error]', err));
client.on('warn',  warn => console.warn('[Warn]', warn));

// ── Verification Timeout Cleanup (every minute) ───────────────────────────────
cron.schedule('* * * * *', async () => {
  try {
    for (const [guildId] of client.guilds.cache) {
      const serverConfig = await db.getServerConfig(guildId);
      const timeoutMs   = (serverConfig.timeout_minutes || 10) * 60 * 1000;
      const expired     = await db.getExpiredPending(timeoutMs);
      const forThisGuild = expired.filter(p => p.guild_id === guildId);

      for (const pending of forThisGuild) {
        await db.deletePending(pending.user_id, guildId);
        await db.addAuditLog(guildId, pending.user_id, 'timeout_expired');

        try {
          const user    = await client.users.fetch(pending.user_id);
          const strings = require('./locales').getLocale(pending.language || serverConfig.language || 'de');
          await user.send({ embeds: [{ description: strings.verify_timeout, color: 0xED4245 }] });
        } catch { /* DMs closed or user already left */ }
      }
    }
  } catch (err) {
    console.error('[Cron] Timeout cleanup error:', err);
  }
});

// ── Init DB → Login ───────────────────────────────────────────────────────────
(async () => {
  try {
    await db.initDb();
    await client.login(process.env.DISCORD_TOKEN);
  } catch (err) {
    console.error('❌ Startup failed:', err.message);
    process.exit(1);
  }
})();
