// src/services/aiService.js
const axios = require('axios');
const db = require('./database');
const { hasFeature, FEATURES } = require('./premium');
const { getLocale } = require('../locales');
require('dotenv').config();

const AI_LEVELS = {
  RULES: {
    level: 1,
    name: 'Server-Regeln',
    minAccountDays: 0,
    requireVerified: false,
    cooldownMs: 20 * 1000, // 20s cooldown
    dailyLimit: 25,
    description: 'Auskunft über offizielle Server-Regeln für alle Mitglieder.',
  },
  SERVER: {
    level: 2,
    name: 'Server-Assistent & FAQ',
    minAccountDays: 7, // 7 days account age required
    requireVerified: true, // Must be verified
    cooldownMs: 45 * 1000, // 45s cooldown
    dailyLimit: 15,
    description: 'Fragen zu Kanälen, Rollen, Themen und Events auf diesem Server.',
  },
  CHAT: {
    level: 3,
    name: 'Freier KI-Chat',
    minAccountDays: 30, // 30 days account age required
    requireVerified: true, // Must be verified
    cooldownMs: 60 * 1000, // 60s cooldown for standard users
    dailyLimit: 5, // 5 prompts/day for free users
    description: 'Freies Chatten, Brainstorming und Konversation mit der KI.',
  },
};

// Map: `${userId}:${levelKey}` => { count: number, resetAt: number, lastUsed: number }
const userQuotaTracker = new Map();

/**
 * Check if AI API is configured in environment
 */
function isAiConfigured() {
  const key = process.env.AI_API_KEY || process.env.ZAI_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  return Boolean(key && key !== 'your_ai_api_key_here' && key !== 'your_zai_api_key_here');
}

/**
 * Check if a member meets the escalating requirements for the specified AI level
 * @param {import('discord.js').GuildMember} member
 * @param {'RULES'|'SERVER'|'CHAT'} levelKey
 * @param {string} [lang='de']
 * @returns {Promise<{ allowed: boolean, reason: string|null, quotaText: string }>}
 */
async function checkAiEligibility(member, levelKey, lang = null) {
  const guild = member.guild;
  let resolvedLang = lang;
  if (!resolvedLang && guild?.id) {
    const cfg = await db.getServerConfig(guild.id);
    resolvedLang = cfg.language || 'de';
  }
  const aiLoc = getLocale(resolvedLang).ai;

  const levelConfig = AI_LEVELS[levelKey];
  if (!levelConfig) return { allowed: false, reason: aiLoc.invalid_level, quotaText: '' };

  const localizedLevel = aiLoc.levels[levelKey] || { name: levelConfig.name, desc: levelConfig.description };
  const user = member.user;
  const now = Date.now();

  // 1. Check Server Premium Status
  const isServerPremium = await hasFeature(guild.id, FEATURES.AI_MODERATION);
  const isBoosterOrMod = Boolean(
    member.premiumSince ||
    member.permissions.has('Administrator') ||
    member.permissions.has('ManageGuild') ||
    member.permissions.has('ModerateMembers')
  );

  const hasUnlimitedBypass = isServerPremium || isBoosterOrMod;

  // 2. Check Verification Requirement
  if (levelConfig.requireVerified && !hasUnlimitedBypass) {
    const verified = await db.isVerified(user.id);
    if (!verified) {
      return {
        allowed: false,
        reason: aiLoc.err_not_verified(localizedLevel.name),
        quotaText: '',
      };
    }
  }

  // 3. Check Account Age Requirement
  const accountAgeDays = Math.floor((now - user.createdTimestamp) / (1000 * 60 * 60 * 24));
  if (accountAgeDays < levelConfig.minAccountDays && !hasUnlimitedBypass) {
    return {
      allowed: false,
      reason: aiLoc.err_account_age(localizedLevel.name, levelConfig.minAccountDays, accountAgeDays),
      quotaText: '',
    };
  }

  // 4. Check Cooldown & Daily Quota
  const trackerKey = `${user.id}:${levelKey}`;
  const tracker = userQuotaTracker.get(trackerKey) || { count: 0, resetAt: now + 24 * 60 * 60 * 1000, lastUsed: 0 };

  // Reset daily limit if 24 hours passed
  if (now > tracker.resetAt) {
    tracker.count = 0;
    tracker.resetAt = now + 24 * 60 * 60 * 1000;
  }

  // Cooldown check
  const cooldownLeftMs = tracker.lastUsed + levelConfig.cooldownMs - now;
  if (cooldownLeftMs > 0 && !hasUnlimitedBypass) {
    const secsLeft = Math.ceil(cooldownLeftMs / 1000);
    return {
      allowed: false,
      reason: aiLoc.err_cooldown(secsLeft),
      quotaText: '',
    };
  }

  // Daily quota check
  if (!hasUnlimitedBypass && tracker.count >= levelConfig.dailyLimit) {
    return {
      allowed: false,
      reason: aiLoc.err_daily_limit(levelConfig.dailyLimit, localizedLevel.name),
      quotaText: aiLoc.quota_zero,
    };
  }

  // Consume prompt count and record timestamp
  tracker.count++;
  tracker.lastUsed = now;
  userQuotaTracker.set(trackerKey, tracker);

  const remaining = hasUnlimitedBypass
    ? aiLoc.quota_unlimited
    : `${levelConfig.dailyLimit - tracker.count}/${levelConfig.dailyLimit}`;
  return { allowed: true, reason: null, quotaText: remaining };
}

/**
 * Build dynamic server context (channels, topics, roles, rules) for Level 2 (SERVER)
 */
function buildServerContext(guild, rulesText) {
  const textChannels = guild.channels.cache
    ? guild.channels.cache
        .filter(c => c.isTextBased() && !c.isDMBased())
        .map(c => `• #${c.name}: ${c.topic || 'No description'}`)
        .slice(0, 30)
        .join('\n')
    : '';

  const importantRoles = guild.roles?.cache
    ? guild.roles.cache
        .filter(r => !r.managed && r.id !== guild.id)
        .map(r => r.name)
        .slice(0, 20)
        .join(', ')
    : '';

  return `Server Name: ${guild.name}
Member Count: ${guild.memberCount || 'Unknown'}
Text Channels:
${textChannels || 'None listed'}
Roles:
${importantRoles || 'None listed'}
Official Rules:
${rulesText || 'No specific rules stored.'}`;
}

/**
 * Generate AI response for any of the 3 tiers
 * @param {'RULES'|'SERVER'|'CHAT'} levelKey
 * @param {string} promptText
 * @param {import('discord.js').GuildMember} member
 * @param {object} serverConfig
 * @returns {Promise<string>}
 */
async function generateAiAnswer(levelKey, promptText, member, serverConfig = {}) {
  const guild = member.guild;
  const rulesText = serverConfig.rules_text || '';
  const serverLang = serverConfig.language || 'de';
  const aiLoc = getLocale(serverLang).ai;
  const apiKey = process.env.AI_API_KEY || process.env.ZAI_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  const provider = (process.env.AI_PROVIDER || 'zai').toLowerCase();

  // Fallback when no API key is provided
  if (!apiKey || apiKey === 'your_ai_api_key_here' || apiKey === 'your_zai_api_key_here') {
    if (levelKey === 'RULES') {
      const qLower = promptText.toLowerCase();
      const matchingLines = (rulesText || '').split('\n').filter(line => {
        const words = qLower.split(/\s+/).filter(w => w.length > 3);
        return words.some(w => line.toLowerCase().includes(w));
      });
      if (matchingLines.length > 0) {
        return aiLoc.fallback_rules_found(matchingLines.slice(0, 3).map(l => `> ${l}`).join('\n'));
      }
      return rulesText
        ? aiLoc.fallback_rules_general(guild.name, rulesText.slice(0, 400))
        : aiLoc.fallback_no_rules;
    }

    if (levelKey === 'SERVER') {
      const chCount = guild.channels?.cache ? guild.channels.cache.filter(c => c.isTextBased()).size : 0;
      return aiLoc.fallback_server(guild.name, guild.memberCount || 0, chCount);
    }

    return aiLoc.fallback_chat(member.displayName || 'User');
  }

  const langNames = { de: 'German (Deutsch)', en: 'English', es: 'Spanish (Español)', fr: 'French (Français)' };
  const defaultLangName = langNames[serverLang] || 'German (Deutsch)';

  // Build appropriate system prompt
  let systemPrompt = '';
  if (levelKey === 'RULES') {
    systemPrompt = `You are the official Rules Assistant for the Discord server "${guild.name}".
Default server language: ${defaultLangName}.
Official server rules:
"""
${rulesText || 'No custom server rules configured. Follow standard Discord Community Guidelines.'}
"""
Task: Answer the user's question accurately, politely, and directly reference the server rules.
Reply in the language the user writes in (or in ${defaultLangName} if unclear). Maximum 150 words.`;
  } else if (levelKey === 'SERVER') {
    const serverContext = buildServerContext(guild, rulesText);
    systemPrompt = `You are the official Server Guide & FAQ Assistant for the Discord server "${guild.name}".
Default server language: ${defaultLangName}.
Current server data and channels:
"""
${serverContext}
"""
Task: Help members find the right channel, role, or server information. Mention matching channels with #.
Reply in the language the user writes in (or in ${defaultLangName} if unclear). Maximum 160 words.`;
  } else {
    // CHAT
    systemPrompt = `You are an intelligent, friendly, and helpful AI companion on the Discord server "${guild.name}".
Default server language: ${defaultLangName}.
The user "${member.displayName || 'User'}" is chatting with you. You can discuss gaming, coding, technology, general knowledge, and everyday topics.
Stay respectful, follow Discord guidelines, and keep answers engaging (maximum 180 words).
Reply in the language the user writes in (or in ${defaultLangName} if unclear).`;
  }

  try {
    if (provider === 'zai' || provider === 'z.ai') {
      const preferredModel = process.env.ZAI_MODEL || 'glm-4.5-flash';
      // 100% Free Z.AI models in priority order (automatic failover if one is temporarily overloaded)
      const candidateModels = [...new Set([preferredModel, 'glm-4.5-flash', 'glm-4.7-flash', 'glm-4.6v-flash'])];
      let lastError = null;

      for (const model of candidateModels) {
        try {
          const resp = await axios.post(
            'https://api.z.ai/api/paas/v4/chat/completions',
            {
              model,
              thinking: { type: 'disabled' },
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: promptText },
              ],
              max_tokens: 500,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Accept-Language': 'en-US,en',
                Authorization: `Bearer ${apiKey}`,
              },
              timeout: 15000,
            }
          );

          const text = resp.data?.choices?.[0]?.message?.content?.trim();
          if (text) return text;
        } catch (err) {
          lastError = err;
          if (err.response?.status === 429) {
            console.warn(`[AiService] Z.AI model ${model} busy (429), trying fallback free model...`);
            continue;
          }
          throw err;
        }
      }

      throw lastError || new Error('All free Z.AI models are temporarily busy.');
    }

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser message: "${promptText}"` }] },
        ],
      };

      const resp = await axios.post(url, payload, { timeout: 12000 });
      return resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || aiLoc.err_no_response;
    }

    if (provider === 'openai') {
      const resp = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: promptText },
        ],
        max_tokens: 300,
      }, {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 12000,
      });

      return resp.data?.choices?.[0]?.message?.content || aiLoc.err_no_response;
    }

    return aiLoc.err_unknown_provider;
  } catch (err) {
    console.error('[AiService] Error generating answer:', err.message);
    return aiLoc.err_query_failed(err.message);
  }
}

/**
 * Backward-compatible helper for /askrules
 */
async function answerRulesQuestion(question, rulesText, guildName = 'Server', language = 'de') {
  return generateAiAnswer('RULES', question, { guild: { name: guildName } }, { rules_text: rulesText, language });
}

module.exports = {
  AI_LEVELS,
  isAiConfigured,
  checkAiEligibility,
  generateAiAnswer,
  answerRulesQuestion,
};
