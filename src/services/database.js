// src/services/database.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// ── Schema Init ──────────────────────────────────────────────────────────────
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS verified_users (
      user_id     TEXT PRIMARY KEY,
      verified_at BIGINT NOT NULL,
      method      TEXT DEFAULT 'captcha'
    );

    CREATE TABLE IF NOT EXISTS server_configs (
      guild_id          TEXT PRIMARY KEY,
      verified_role_id  TEXT,
      team_channel_id   TEXT,
      log_channel_id    TEXT,
      min_account_days  INTEGER DEFAULT 30,
      min_age           INTEGER DEFAULT 18,
      language          TEXT DEFAULT 'de',
      auto_ban_scam     BOOLEAN DEFAULT TRUE,
      timeout_minutes   INTEGER DEFAULT 10
    );

    CREATE TABLE IF NOT EXISTS pending_verifications (
      user_id     TEXT NOT NULL,
      guild_id    TEXT NOT NULL,
      captcha     TEXT NOT NULL,
      attempts    INTEGER DEFAULT 0,
      created_at  BIGINT NOT NULL,
      flags       JSONB DEFAULT '[]',
      risk_score  INTEGER DEFAULT 0,
      PRIMARY KEY (user_id, guild_id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id          SERIAL PRIMARY KEY,
      guild_id    TEXT NOT NULL,
      user_id     TEXT NOT NULL,
      action      TEXT NOT NULL,
      moderator   TEXT,
      reason      TEXT,
      timestamp   BIGINT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_audit_guild  ON audit_log (guild_id);
    CREATE INDEX IF NOT EXISTS idx_audit_user   ON audit_log (user_id);
    CREATE INDEX IF NOT EXISTS idx_pending_time ON pending_verifications (created_at);

    -- Non-destructive migrations for new security & moderation features
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS auto_delete_links BOOLEAN DEFAULT FALSE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS anti_spam BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS anti_raid BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS filter_toxic_messages BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS file_scan BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS ai_moderation BOOLEAN DEFAULT FALSE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS enable_captcha BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS show_ads BOOLEAN DEFAULT TRUE;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS premium_tier TEXT DEFAULT 'FREE';
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS premium_expires_at BIGINT;
    ALTER TABLE server_configs ADD COLUMN IF NOT EXISTS rules_text TEXT;
    ALTER TABLE pending_verifications ADD COLUMN IF NOT EXISTS language TEXT;
  `);
  console.log('[DB] PostgreSQL schema ready with modern security features.');
}

// ── Verified Users ────────────────────────────────────────────────────────────
async function isVerified(userId) {
  const { rows } = await pool.query(
    'SELECT 1 FROM verified_users WHERE user_id = $1', [userId]
  );
  return rows.length > 0;
}

async function setVerified(userId, method = 'captcha') {
  await pool.query(`
    INSERT INTO verified_users (user_id, verified_at, method)
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id) DO UPDATE SET verified_at = $2, method = $3
  `, [userId, Date.now(), method]);
}

async function removeVerified(userId) {
  await pool.query('DELETE FROM verified_users WHERE user_id = $1', [userId]);
}

// ── Server Config ─────────────────────────────────────────────────────────────
async function getServerConfig(guildId) {
  const { rows } = await pool.query(
    'SELECT * FROM server_configs WHERE guild_id = $1', [guildId]
  );
  return rows[0] || {};
}

async function setServerConfig(guildId, config) {
  const existing = await getServerConfig(guildId);
  const merged = { ...existing, ...config };
  await pool.query(`
    INSERT INTO server_configs
      (guild_id, verified_role_id, team_channel_id, log_channel_id,
       min_account_days, min_age, language, auto_ban_scam, timeout_minutes,
       auto_delete_links, anti_spam, anti_raid, filter_toxic_messages,
       file_scan, ai_moderation, enable_captcha, show_ads,
       premium_tier, premium_expires_at, rules_text)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
    ON CONFLICT (guild_id) DO UPDATE SET
      verified_role_id = $2, team_channel_id = $3, log_channel_id = $4,
      min_account_days = $5, min_age = $6, language = $7,
      auto_ban_scam = $8, timeout_minutes = $9,
      auto_delete_links = $10, anti_spam = $11, anti_raid = $12,
      filter_toxic_messages = $13, file_scan = $14, ai_moderation = $15,
      enable_captcha = $16, show_ads = $17,
      premium_tier = $18, premium_expires_at = $19, rules_text = $20
  `, [
    guildId,
    merged.verified_role_id ?? null,
    merged.team_channel_id ?? null,
    merged.log_channel_id ?? null,
    merged.min_account_days ?? 30,
    merged.min_age ?? 18,
    merged.language ?? 'de',
    merged.auto_ban_scam ?? true,
    merged.timeout_minutes ?? 10,
    merged.auto_delete_links ?? false,
    merged.anti_spam ?? true,
    merged.anti_raid ?? true,
    merged.filter_toxic_messages ?? true,
    merged.file_scan ?? true,
    merged.ai_moderation ?? false,
    merged.enable_captcha ?? true,
    merged.show_ads ?? true,
    merged.premium_tier ?? 'FREE',
    merged.premium_expires_at ?? null,
    merged.rules_text ?? null,
  ]);
}

const VALID_TOGGLE_SETTINGS = [
  'auto_delete_links',
  'anti_spam',
  'anti_raid',
  'filter_toxic_messages',
  'file_scan',
  'ai_moderation',
  'enable_captcha',
  'show_ads',
  'auto_ban_scam',
];

async function updateServerConfigFields(guildId, fields) {
  const keys = Object.keys(fields);
  if (keys.length === 0) return;

  // Make sure row exists first
  await pool.query(
    'INSERT INTO server_configs (guild_id) VALUES ($1) ON CONFLICT (guild_id) DO NOTHING',
    [guildId]
  );

  const setClauses = keys.map((k, i) => `"${k}" = $${i + 2}`).join(', ');
  const values = [guildId, ...keys.map(k => fields[k])];
  await pool.query(`UPDATE server_configs SET ${setClauses} WHERE guild_id = $1`, values);
}

async function toggleServerSetting(guildId, settingKey) {
  if (!VALID_TOGGLE_SETTINGS.includes(settingKey)) {
    throw new Error(`Invalid toggle setting: ${settingKey}`);
  }
  const config = await getServerConfig(guildId);
  const defaultTrue = ['anti_spam', 'anti_raid', 'filter_toxic_messages', 'file_scan', 'enable_captcha', 'show_ads', 'auto_ban_scam'];
  const currentVal = config[settingKey] !== undefined ? Boolean(config[settingKey]) : defaultTrue.includes(settingKey);
  const newVal = !currentVal;
  await updateServerConfigFields(guildId, { [settingKey]: newVal });
  return newVal;
}

// ── Pending Verifications ─────────────────────────────────────────────────────
async function getPending(userId, guildId) {
  const { rows } = await pool.query(
    'SELECT * FROM pending_verifications WHERE user_id = $1 AND guild_id = $2',
    [userId, guildId]
  );
  if (!rows[0]) return null;
  // Normalise: flags may come as array already (JSONB) or string
  const row = rows[0];
  if (typeof row.flags === 'string') row.flags = JSON.parse(row.flags);
  return row;
}

async function setPending(userId, guildId, captcha, flags = [], riskScore = 0, language = null) {
  await pool.query(`
    INSERT INTO pending_verifications
      (user_id, guild_id, captcha, attempts, created_at, flags, risk_score, language)
    VALUES ($1,$2,$3,0,$4,$5,$6,$7)
    ON CONFLICT (user_id, guild_id) DO UPDATE SET
      captcha = $3,
      attempts = 0,
      created_at = $4,
      flags = $5,
      risk_score = $6,
      language = COALESCE($7, pending_verifications.language)
  `, [userId, guildId, captcha, Date.now(), JSON.stringify(flags), riskScore, language]);
}

async function setPendingLanguage(userId, guildId, language) {
  await pool.query(
    'UPDATE pending_verifications SET language = $3 WHERE user_id = $1 AND guild_id = $2',
    [userId, guildId, language]
  );
}

async function updatePendingCaptcha(userId, guildId, captcha) {
  await pool.query(
    'UPDATE pending_verifications SET captcha = $3 WHERE user_id = $1 AND guild_id = $2',
    [userId, guildId, captcha]
  );
}

async function incrementAttempts(userId, guildId) {
  await pool.query(
    'UPDATE pending_verifications SET attempts = attempts + 1 WHERE user_id = $1 AND guild_id = $2',
    [userId, guildId]
  );
}

async function deletePending(userId, guildId) {
  await pool.query(
    'DELETE FROM pending_verifications WHERE user_id = $1 AND guild_id = $2',
    [userId, guildId]
  );
}

async function getExpiredPending(timeoutMs) {
  const cutoff = Date.now() - timeoutMs;
  const { rows } = await pool.query(
    'SELECT * FROM pending_verifications WHERE created_at < $1', [cutoff]
  );
  return rows;
}

// ── Audit Log ─────────────────────────────────────────────────────────────────
async function addAuditLog(guildId, userId, action, moderator = null, reason = null) {
  await pool.query(
    'INSERT INTO audit_log (guild_id, user_id, action, moderator, reason, timestamp) VALUES ($1,$2,$3,$4,$5,$6)',
    [guildId, userId, action, moderator, reason, Date.now()]
  );
}

module.exports = {
  initDb, pool,
  isVerified, setVerified, removeVerified,
  getServerConfig, setServerConfig, updateServerConfigFields, toggleServerSetting, VALID_TOGGLE_SETTINGS,
  getPending, setPending, setPendingLanguage, updatePendingCaptcha, incrementAttempts, deletePending, getExpiredPending,
  addAuditLog,
};
