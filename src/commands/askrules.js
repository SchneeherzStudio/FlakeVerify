// src/commands/askrules.js
const { SlashCommandBuilder } = require('discord.js');
const db = require('../services/database');
const { answerRulesQuestion } = require('../services/aiService');
const { FEATURES, assertFeature } = require('../services/premium');
const { attachAdToEmbed } = require('../services/adService');
const { getLocale } = require('../locales');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('askrules')
    .setDescription('Ask an AI question about server rules')
    .setDescriptionLocalizations({
      de: 'Stelle eine KI-Frage zu den Serverregeln',
      'es-ES': 'Hacer una pregunta a la IA sobre las reglas del servidor',
      fr: 'Poser une question à l\'IA sur le règlement du serveur',
    })
    .addStringOption(option =>
      option
        .setName('question')
        .setDescription('What do you want to know about the server rules?')
        .setDescriptionLocalizations({
          de: 'Was möchtest du zu den Serverregeln wissen?',
          'es-ES': '¿Qué quieres saber sobre las reglas del servidor?',
          fr: 'Que voulez-vous savoir sur le règlement du serveur ?',
        })
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    // Require FlakeVerify Premium (SKU 1551618168630542479) for AI Rules Support
    if (!(await assertFeature(interaction, FEATURES.AI_MODERATION))) return;

    const question = interaction.options.getString('question');
    const serverConfig = await db.getServerConfig(interaction.guildId);
    const rulesText = serverConfig.rules_text || '';
    const aiLoc = getLocale(serverConfig.language).ai;

    const answer = await answerRulesQuestion(question, rulesText, interaction.guild.name, serverConfig.language);

    let embed = {
      title: aiLoc.title_askrules,
      description: `**${aiLoc.question_label}:** *${question}*\n\n**${aiLoc.answer_label}:**\n${answer}`,
      color: 0x5865F2,
      timestamp: new Date().toISOString(),
    };

    embed = await attachAdToEmbed(embed, interaction.guildId);

    await interaction.editReply({ embeds: [embed] });
  },
};
