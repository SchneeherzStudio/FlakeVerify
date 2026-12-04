// src/commands/ai.js
const { SlashCommandBuilder } = require('discord.js');
const db = require('../services/database');
const { AI_LEVELS, checkAiEligibility, generateAiAnswer } = require('../services/aiService');
const { FEATURES, assertFeature } = require('../services/premium');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ai')
    .setDescription('Interact with the AI assistant (Rules, Server Guide, Free Chat)')
    .setDescriptionLocalizations({
      de: 'Mit dem KI-Assistenten interagieren (Regeln, Server-Guide, Freier Chat)',
      'es-ES': 'Interactuar con el asistente de IA (Reglas, Guía del Servidor, Chat Libre)',
      fr: 'Interagir avec l\'assistant IA (Règlement, Guide du Serveur, Chat Libre)',
    })
    .addSubcommand(sub =>
      sub
        .setName('rules')
        .setDescription('Ask a question about the server rules (Level 1: Open to all)')
        .setDescriptionLocalizations({
          de: 'Frage zu den Server-Regeln stellen (Stufe 1: Für alle)',
          'es-ES': 'Hacer una pregunta sobre las reglas del servidor (Nivel 1: Todos)',
          fr: 'Poser une question sur le règlement du serveur (Niveau 1 : Pour tous)',
        })
        .addStringOption(opt =>
          opt
            .setName('question')
            .setDescription('What do you want to know about the server rules?')
            .setDescriptionLocalizations({
              de: 'Deine Frage zu den Regeln',
              'es-ES': 'Tu pregunta sobre las reglas',
              fr: 'Votre question sur le règlement',
            })
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('server')
        .setDescription('Ask about channels, topics, FAQ, and server info (Level 2: Verified + 7d)')
        .setDescriptionLocalizations({
          de: 'Frage zu Kanälen, FAQ und Server-Themen (Stufe 2: Verifiziert + 7 Tage alt)',
          'es-ES': 'Preguntar sobre canales, FAQ y temas del servidor (Nivel 2: Verificado + 7d)',
          fr: 'Poser une question sur les salons et la FAQ du serveur (Niveau 2 : Vérifié + 7j)',
        })
        .addStringOption(opt =>
          opt
            .setName('question')
            .setDescription('What do you need help with on this server?')
            .setDescriptionLocalizations({
              de: 'Wobei brauchst du Hilfe auf diesem Server?',
              'es-ES': '¿Con qué necesitas ayuda en este servidor?',
              fr: 'Avec quoi avez-vous besoin d\'aide sur ce serveur ?',
            })
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('chat')
        .setDescription('Casual chat, coding help, brainstorming with AI (Level 3: Verified + 30d)')
        .setDescriptionLocalizations({
          de: 'Freier Chat mit der KI (Stufe 3: Verifiziert + 30 Tage alt + Kontingent)',
          'es-ES': 'Chat libre con la IA (Nivel 3: Verificado + 30 días)',
          fr: 'Chat libre avec l\'IA (Niveau 3 : Vérifié + 30 jours)',
        })
        .addStringOption(opt =>
          opt
            .setName('prompt')
            .setDescription('Your message, topic or question for the AI')
            .setDescriptionLocalizations({
              de: 'Deine Nachricht oder Frage an die KI',
              'es-ES': 'Tu mensaje o pregunta para la IA',
              fr: 'Votre message ou question pour l\'IA',
            })
            .setRequired(true)
        )
    ),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    // Require FlakeVerify Premium (SKU 1551618168630542479) for AI Support
    if (!(await assertFeature(interaction, FEATURES.AI_MODERATION))) return;

    const subcommand = interaction.options.getSubcommand();
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const aiLoc = getLocale(serverConfig.language).ai;

    // Map subcommand to AI Level
    const levelKeyMap = {
      rules: 'RULES',
      server: 'SERVER',
      chat: 'CHAT',
    };
    const levelKey = levelKeyMap[subcommand] || 'RULES';
    const levelInfo = AI_LEVELS[levelKey];
    const localizedLevel = aiLoc.levels[levelKey] || { name: levelInfo.name, desc: levelInfo.description };

    // 1. Check escalating requirements & quota
    const eligibility = await checkAiEligibility(interaction.member, levelKey, serverConfig.language);
    if (!eligibility.allowed) {
      return interaction.editReply({
        embeds: [{
          title: aiLoc.access_locked_title(localizedLevel.name),
          description: eligibility.reason,
          color: 0xED4245,
          footer: { text: aiLoc.requirement_footer(localizedLevel.desc) },
        }],
      });
    }

    // 2. Extract user input
    const userInput = subcommand === 'chat'
      ? interaction.options.getString('prompt')
      : interaction.options.getString('question');

    // 3. Generate AI Answer
    const answer = await generateAiAnswer(levelKey, userInput, interaction.member, serverConfig);

    const titleMap = {
      rules: aiLoc.title_rules,
      server: aiLoc.title_server,
      chat: aiLoc.title_chat,
    };

    let embed = {
      title: titleMap[subcommand] || aiLoc.title_default,
      description: `**${aiLoc.your_input}:**\n> *${userInput}*\n\n**${aiLoc.answer_label}:**\n${answer}`,
      color: subcommand === 'chat' ? 0x5865F2 : subcommand === 'server' ? 0x57F287 : 0xFEE75C,
      footer: { text: aiLoc.footer_level(levelInfo.level, localizedLevel.name, eligibility.quotaText) },
      timestamp: new Date().toISOString(),
    };

    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
