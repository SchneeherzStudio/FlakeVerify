// src/services/profileScanner.js
const axios = require('axios');
require('dotenv').config();

const SUSPICIOUS_NAME_PATTERNS = [
  /free\s*nitro/i,
  /discord\s*staff/i,
  /admin\s*bot/i,
  /mod\s*bot/i,
  /\bscam\b/i,
  /verify.*gift/i,
  /crypto.*giveaway/i,
  /support.*ticket/i,
  /official.*discord/i,
];

const SCAM_STATUS_PATTERNS = [
  /free\s*nitro/i,
  /click.*link/i,
  /dm\s*me\s*for/i,
  /make\s*money/i,
  /18\+\s*server/i,
  /nudes?/i,
  /onlyfans/i,
  /crypto.*invest/i,
];

// Known scam/NSFW server invite codes (extend as needed)
const KNOWN_BAD_INVITE_CODES = new Set([
  // Add known scam invite codes here
]);

// Suspicious server name patterns
const SUSPICIOUS_SERVER_PATTERNS = [
  /free\s*nitro/i,
  /porn/i,
  /18\+/i,
  /nudes?/i,
  /onlyfans/i,
  /nsfw/i,
  /scam/i,
  /giveaway.*crypto/i,
  /invest.*crypto/i,
];

// ── Discord Invite Link Analysis ─────────────────────────────────────────────

/**
 * Extract Discord invite codes from text.
 * Matches discord.gg/CODE, discord.com/invite/CODE, discordapp.com/invite/CODE
 */
function extractDiscordInvites(text) {
  if (!text) return [];
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/([a-zA-Z0-9\-]+)/gi;
  const codes = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    codes.push({ code: match[1], full: match[0] });
  }
  return codes;
}

/**
 * Fetch invite metadata via Discord API (no auth needed for public invites).
 * Returns null if invite is invalid/expired.
 * @param {string} code
 * @returns {Promise<object|null>}
 */
async function fetchDiscordInvite(code) {
  try {
    const res = await axios.get(
      `https://discord.com/api/v10/invites/${code}?with_counts=true`,
      { timeout: 5000, headers: { 'User-Agent': 'VerifyBot/1.0' } }
    );
    return res.data;
  } catch (err) {
    if (err.response?.status === 404 || err.response?.status === 400) {
      return null; // Invalid/expired invite
    }
    return null;
  }
}

/**
 * Analyse a Discord invite and return a risk assessment.
 * @param {string} code
 * @returns {Promise<{
 *   code: string,
 *   valid: boolean,
 *   serverName: string|null,
 *   serverAge: number|null,
 *   memberCount: number|null,
 *   flags: string[],
 *   riskScore: number
 * }>}
 */
async function analyseDiscordInvite(code) {
  const result = {
    code,
    valid: false,
    serverName: null,
    serverId: null,
    serverAge: null,
    memberCount: null,
    onlineMemberCount: null,
    flags: [],
    riskScore: 0,
  };

  // Known bad list
  if (KNOWN_BAD_INVITE_CODES.has(code)) {
    result.flags.push('invite_known_bad');
    result.riskScore += 80;
    return result;
  }

  const invite = await fetchDiscordInvite(code);
  if (!invite || !invite.guild) {
    // Invalid/expired invite — suspicious if used in a bio
    result.flags.push('invite_invalid');
    result.riskScore += 15;
    return result;
  }

  result.valid = true;
  result.serverName = invite.guild.name;
  result.serverId = invite.guild.id;
  result.memberCount = invite.approximate_member_count ?? null;
  result.onlineMemberCount = invite.approximate_presence_count ?? null;

  // Server age from Snowflake ID
  if (invite.guild.id) {
    const snowflake = BigInt(invite.guild.id);
    const createdMs = Number(snowflake >> 22n) + 1420070400000;
    result.serverAge = Math.floor((Date.now() - createdMs) / (1000 * 60 * 60 * 24)); // days
  }

  // ── Flag checks ──────────────────────────────────────────────────────────

  // Suspicious server name
  if (SUSPICIOUS_SERVER_PATTERNS.some(p => p.test(result.serverName))) {
    result.flags.push('invite_suspicious_server_name');
    result.riskScore += 40;
  }

  // Very new server (< 7 days old)
  if (result.serverAge !== null && result.serverAge < 7) {
    result.flags.push('invite_new_server');
    result.riskScore += 30;
  } else if (result.serverAge !== null && result.serverAge < 30) {
    result.flags.push('invite_new_server');
    result.riskScore += 10;
  }

  // Suspiciously low member count (ghost server / scam setup)
  if (result.memberCount !== null && result.memberCount < 5) {
    result.flags.push('invite_low_members');
    result.riskScore += 20;
  }

  // NSFW flag set by Discord
  if (invite.guild.nsfw_level && invite.guild.nsfw_level > 0) {
    result.flags.push('invite_nsfw_server');
    result.riskScore += 35;
  }

  // Server has no description and no icon — common for scam servers
  if (!invite.guild.description && !invite.guild.icon) {
    result.flags.push('invite_no_description_no_icon');
    result.riskScore += 10;
  }

  result.riskScore = Math.min(result.riskScore, 100);
  return result;
}

// ── URL Helpers ───────────────────────────────────────────────────────────────

function extractAge(bio) {
  if (!bio) return null;
  const patterns = [
    /\b(?:age|alter|años|âge)[:\s]*(\d{1,2})\b/i,
    /\b(\d{1,2})\s*(?:years?\s*old|jahre?\s*alt|años|ans)\b/i,
    /\b(\d{1,2})(?:yo|y\/o)\b/i,
    /^(\d{1,2})[|\/\s]/,
  ];
  for (const p of patterns) {
    const m = bio.match(p);
    if (m) {
      const age = parseInt(m[1]);
      if (age >= 1 && age <= 100) return age;
    }
  }
  return null;
}

function extractUrls(text) {
  if (!text) return [];
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
  return text.match(urlRegex) || [];
}

async function checkUrlScam(url) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey || apiKey === 'your_virustotal_api_key_here') return null;
  try {
    const encoded = Buffer.from(url).toString('base64').replace(/=+$/, '');
    const res = await axios.get(`https://www.virustotal.com/api/v3/urls/${encoded}`, {
      headers: { 'x-apikey': apiKey },
      timeout: 5000,
    });
    const stats = res.data?.data?.attributes?.last_analysis_stats;
    if (!stats) return null;
    const malicious = (stats.malicious || 0) + (stats.suspicious || 0);
    return malicious > 0 ? { url, malicious, total: Object.values(stats).reduce((a, b) => a + b, 0) } : null;
  } catch {
    return null;
  }
}

// ── Main Scan ─────────────────────────────────────────────────────────────────

/**
 * Full profile scan using Gateway-accessible member data (no bio dependency).
 * @param {import('discord.js').GuildMember} member
 * @param {object} serverConfig
 * @returns {Promise<{
 *   flags: string[], riskScore: number, scamUrls: string[],
 *   minorAge: number|null, autoAction: 'none'|'review'|'ban',
 *   discordInviteResults: object[]
 * }>}
 */
async function scanProfile(member, serverConfig = {}) {
  const user = member.user;
  const flags = [];
  let riskScore = 0;
  let scamUrls = [];
  let discordInviteResults = [];

  const minAccountDays = serverConfig.min_account_days ?? 30;

  // 1. Account age (from Snowflake creation timestamp)
  const accountAgeDays = (Date.now() - user.createdTimestamp) / (1000 * 60 * 60 * 24);
  if (accountAgeDays < 1) {
    flags.push('flag_new_account');
    riskScore += 40;
  } else if (accountAgeDays < minAccountDays) {
    flags.push('flag_new_account');
    riskScore += 20;
  }

  // 2. Avatar
  if (!user.avatar) {
    flags.push('flag_default_avatar');
    riskScore += 10;
  }

  // 3. Username / display name / nickname
  const nameToCheck = `${user.username} ${user.displayName || ''} ${member.nickname || ''}`;
  if (SUSPICIOUS_NAME_PATTERNS.some(p => p.test(nameToCheck))) {
    flags.push('flag_suspicious_name');
    riskScore += 30;
  }

  // 4. Presence, Custom Status & Activities
  const activities = member.presence?.activities || [];
  for (const act of activities) {
    const actText = `${act.name || ''} ${act.details || ''} ${act.state || ''}`.trim();
    if (!actText) continue;

    // Check scam keywords in custom status
    if (SCAM_STATUS_PATTERNS.some(p => p.test(actText))) {
      flags.push('flag_suspicious_status');
      riskScore += 25;
    }

    // Discord invites in status / activity
    for (const { code } of extractDiscordInvites(actText)) {
      const inviteResult = await analyseDiscordInvite(code);
      discordInviteResults.push(inviteResult);

      if (inviteResult.riskScore >= 40) {
        flags.push('flag_suspicious_discord_invite');
        riskScore += Math.round(inviteResult.riskScore * 0.6);
      }

      if (
        inviteResult.flags.includes('invite_nsfw_server') ||
        inviteResult.flags.includes('invite_known_bad')
      ) {
        scamUrls.push(`discord.gg/${code} (${inviteResult.serverName || 'unknown'})`);
        if (!flags.includes('flag_scam_link')) flags.push('flag_scam_link');
        riskScore += 50;
      }
    }

    // External URLs in status / activity
    const actUrls = extractUrls(actText).filter(u => !u.match(/discord\.(gg|com)/i));
    for (const url of actUrls) {
      const vtResult = await checkUrlScam(url);
      if (vtResult) {
        scamUrls.push(url);
        if (!flags.includes('flag_scam_link')) flags.push('flag_scam_link');
        riskScore += 50;
      }
    }
  }

  riskScore = Math.min(riskScore, 100);

  let autoAction = 'none';
  if (scamUrls.length > 0 && (serverConfig.auto_ban_scam ?? true)) {
    autoAction = 'ban';
  } else if (riskScore >= 50) {
    autoAction = 'review';
  }

  return {
    flags: [...new Set(flags)],
    riskScore,
    scamUrls,
    minorAge: null, // bots cannot access user bio
    autoAction,
    discordInviteResults,
  };
}

module.exports = {
  scanProfile,
  extractUrls,
  checkUrlScam,
  analyseDiscordInvite,
  extractDiscordInvites,
};
