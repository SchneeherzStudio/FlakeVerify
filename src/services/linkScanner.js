// src/services/linkScanner.js
const axios = require('axios');
const { extractUrls, extractDiscordInvites, analyseDiscordInvite } = require('./profileScanner');
const { getLocale } = require('../locales');
require('dotenv').config();

/**
 * Scan a URL or Discord invite
 * @param {string} rawUrl
 * @returns {Promise<object>}
 */
async function scanUrl(rawUrl) {
  const url = rawUrl.trim();

  // 1. Check if the link is a Discord invite
  const invites = extractDiscordInvites(url);
  if (invites.length > 0) {
    const inviteInfo = invites[0];
    const analysis = await analyseDiscordInvite(inviteInfo.code);
    return {
      url,
      isInvite: true,
      inviteData: analysis,
      clean: analysis.riskScore < 40,
      riskScore: analysis.riskScore,
      malicious: analysis.riskScore >= 70 ? 1 : 0,
      suspicious: analysis.riskScore >= 40 && analysis.riskScore < 70 ? 1 : 0,
      total: 1,
      link: `https://discord.gg/${inviteInfo.code}`,
    };
  }

  // 2. External URL via VirusTotal
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey || apiKey === 'your_virustotal_api_key_here') {
    return {
      url,
      clean: true,
      malicious: 0,
      suspicious: 0,
      total: 0,
      link: null,
      noApiKey: true,
    };
  }

  try {
    const urlId = Buffer.from(url).toString('base64url');
    const vtEndpoint = `https://www.virustotal.com/api/v3/urls/${urlId}`;

    const res = await axios.get(vtEndpoint, {
      headers: { 'x-apikey': apiKey },
      timeout: 8000,
    });

    const attributes = res.data?.data?.attributes || {};
    const stats = attributes.last_analysis_stats || {};
    const malicious = stats.malicious || 0;
    const suspicious = stats.suspicious || 0;
    const harmless = stats.harmless || 0;
    const undetected = stats.undetected || 0;
    const total = malicious + suspicious + harmless + undetected;

    const finalUrl = attributes.last_final_url || url;
    const title = attributes.title || null;
    const categories = attributes.categories ? Object.values(attributes.categories).slice(0, 3) : [];
    const reputation = attributes.reputation ?? 0;

    return {
      url,
      finalUrl: finalUrl !== url ? finalUrl : null,
      title,
      categories,
      reputation,
      clean: malicious === 0 && suspicious === 0,
      malicious,
      suspicious,
      harmless,
      undetected,
      total,
      link: `https://www.virustotal.com/gui/url/${urlId}`,
    };
  } catch (err) {
    if (err.response?.status === 404) {
      return {
        url,
        clean: true,
        unknown: true,
        malicious: 0,
        suspicious: 0,
        total: 0,
        link: null,
      };
    }
    console.error('[LinkScanner] Scan error:', err.message);
    return {
      url,
      clean: true,
      error: err.message,
      malicious: 0,
      suspicious: 0,
      total: 0,
    };
  }
}

/**
 * Format link scan result into a rich localized Discord embed
 * @param {object} result
 * @param {string|null} [authorTag=null]
 * @param {string} [lang='de']
 * @returns {object} Discord embed object
 */
function formatLinkScanEmbed(result, authorTag = null, lang = 'de') {
  const sl = getLocale(lang).scanlink;

  // Case 1: Discord Invite Link
  if (result.isInvite && result.inviteData) {
    const inv = result.inviteData;
    const isClean = inv.riskScore < 40;
    const isHighRisk = inv.riskScore >= 70;

    let statusText = sl.invite_status_clean;
    let color = 0x57F287; // Green
    if (isHighRisk) {
      statusText = sl.invite_status_high;
      color = 0xED4245; // Red
    } else if (!isClean) {
      statusText = sl.invite_status_suspicious;
      color = 0xFEE75C; // Yellow
    }

    const fields = [
      { name: sl.field_invite_code, value: `\`${inv.code}\``, inline: true },
      { name: sl.field_security_status, value: `**${statusText}**`, inline: true },
      { name: sl.field_risk_score, value: `**${inv.riskScore}/100**`, inline: true },
    ];

    if (authorTag) {
      fields.push({ name: sl.field_author, value: authorTag, inline: true });
    }

    if (inv.valid) {
      fields.push(
        { name: sl.field_server_name, value: inv.serverName || sl.unknown, inline: true },
        { name: sl.field_members, value: inv.memberCount !== null ? sl.members_val(inv.memberCount, inv.onlineMemberCount || 0) : sl.unknown, inline: true },
        { name: sl.field_server_age, value: inv.serverAge !== null ? sl.age_val(inv.serverAge) : sl.unknown, inline: true }
      );
    } else {
      fields.push({ name: sl.field_server_status, value: sl.invite_expired, inline: false });
    }

    if (inv.flags && inv.flags.length > 0) {
      const flagLabels = inv.flags.map(f => sl.invite_flags[f] || f).join('\n• ');
      fields.push({ name: sl.field_flags, value: `• ${flagLabels}`, inline: false });
    }

    return {
      title: isClean ? sl.invite_title_clean : sl.invite_title_warn,
      description: isClean
        ? sl.invite_desc_clean(inv.serverName || inv.code)
        : sl.invite_desc_warn,
      fields,
      color,
      timestamp: new Date().toISOString(),
    };
  }

  // Case 2: Regular Web URL
  const isMalicious = result.malicious > 0;
  const isSuspicious = result.suspicious > 0;
  const isUnknown = result.unknown;

  let title = sl.url_title_clean;
  let color = 0x57F287; // Green
  let description = sl.url_desc_clean;

  if (isMalicious) {
    title = sl.url_title_malicious;
    color = 0xED4245; // Red
    description = sl.url_desc_malicious;
  } else if (isSuspicious) {
    title = sl.url_title_suspicious;
    color = 0xFEE75C; // Yellow
    description = sl.url_desc_suspicious;
  } else if (isUnknown) {
    title = sl.url_title_unknown;
    color = 0x5865F2; // Blurple
    description = sl.url_desc_unknown;
  }

  const fields = [
    { name: sl.field_checked_url, value: `\`${result.url.length > 80 ? result.url.slice(0, 77) + '...' : result.url}\``, inline: false },
  ];

  if (result.finalUrl) {
    fields.push({
      name: sl.field_redirect,
      value: `\`${result.finalUrl.length > 80 ? result.finalUrl.slice(0, 77) + '...' : result.finalUrl}\``,
      inline: false,
    });
  }

  if (authorTag) {
    fields.push({ name: sl.field_author, value: authorTag, inline: true });
  }

  fields.push({
    name: sl.field_detection,
    value: isUnknown ? sl.not_scanned_yet : `**${result.malicious}/${result.total}** Engines`,
    inline: true,
  });

  if (result.suspicious > 0) {
    fields.push({ name: sl.field_suspicious, value: `${result.suspicious}`, inline: true });
  }

  if (result.title) {
    fields.push({ name: sl.field_page_title, value: result.title.slice(0, 50), inline: true });
  }

  if (result.categories && result.categories.length > 0) {
    fields.push({ name: sl.field_categories, value: result.categories.join(', '), inline: true });
  }

  if (result.link) {
    fields.push({
      name: sl.field_report,
      value: sl.report_link(result.link),
      inline: false,
    });
  }

  return {
    title,
    description,
    fields,
    color,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  scanUrl,
  formatLinkScanEmbed,
  extractUrls,
  extractDiscordInvites,
};
