// src/deploy-commands.js
require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');

for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data) {
    commands.push(command.data.toJSON());
    console.log(`[Deploy] Registering: /${command.data.name}`);
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`\n📡 Deploying ${commands.length} slash command(s)...\n`);
    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands },
    );
    console.log(`✅ Successfully deployed ${data.length} command(s) globally.`);
    console.log('ℹ️  Note: Global commands can take up to 1 hour to propagate.');
    console.log('   For instant testing, use guild-specific deployment.');
  } catch (error) {
    console.error('❌ Deploy failed:', error);
  }
})();
