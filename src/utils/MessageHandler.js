class MessageHandler {
    constructor(valorantService) {
        this.valorantService = valorantService;
        this.prefix = process.env.BOT_PREFIX || '!';
        this.commands = {
            'stats': this.handleStatsCommand.bind(this),
            'recent': this.handleRecentCommand.bind(this),
            'rank': this.handleRankCommand.bind(this),
            'help': this.handleHelpCommand.bind(this),
            'players': this.handlePlayersCommand.bind(this),
            'add': this.handleAddPlayerCommand.bind(this),
            'remove': this.handleRemovePlayerCommand.bind(this)
        };
    }

    async handleMessage(message, client, groupChat) {
        // Only process text messages
        if (message.type !== 'chat') return;

        const text = message.body.trim();
        
        // Check if message starts with prefix
        if (!text.startsWith(this.prefix)) return;

        // Only respond in the designated group chat or direct messages
        const chat = await message.getChat();
        if (groupChat && chat.isGroup && chat.id._serialized !== groupChat.id._serialized) {
            return;
        }

        const args = text.slice(this.prefix.length).trim().split(/\s+/);
        const command = args.shift().toLowerCase();

        if (this.commands[command]) {
            try {
                await message.reply('⏳ Processing your request...');
                await this.commands[command](message, args, client);
            } catch (error) {
                console.error(`❌ Error executing command ${command}:`, error);
                await message.reply(`❌ Error: ${error.message}`);
            }
        }
    }

    async handleStatsCommand(message, args, client) {
        const username = args.join(' ');
        if (!username) {
            await message.reply('❌ Please provide a username. Example: !stats PlayerName#TAG');
            return;
        }

        try {
            const matches = await this.valorantService.getPlayerMatches(username, 'na', 1);
            if (matches.length === 0) {
                await message.reply('❌ No recent matches found for this player.');
                return;
            }

            const match = matches[0];
            const playerData = this.valorantService.findPlayerInMatch(match, username);
            
            if (!playerData) {
                await message.reply('❌ Player not found in the match data.');
                return;
            }

            const stats = this.valorantService.extractPlayerStats(match, playerData);
            const formattedMessage = this.formatSinglePlayerStats(stats);
            
            await message.reply(formattedMessage);
        } catch (error) {
            await message.reply(`❌ Error fetching stats: ${error.message}`);
        }
    }

    async handleRecentCommand(message, args, client) {
        try {
            const stats = await this.valorantService.getRecentMatchStats();
            
            if (stats.length === 0) {
                await message.reply('❌ No recent match data found for configured players.');
                return;
            }

            const formattedMessage = this.formatMultiplePlayerStats(stats);
            await message.reply(formattedMessage);
        } catch (error) {
            await message.reply(`❌ Error fetching recent stats: ${error.message}`);
        }
    }

    async handleRankCommand(message, args, client) {
        const username = args.join(' ');
        if (!username) {
            await message.reply('❌ Please provide a username. Example: !rank PlayerName#TAG');
            return;
        }

        try {
            const rankData = await this.valorantService.getPlayerRank(username);
            
            const currentRank = rankData.current_data;
            const peakRank = rankData.highest_rank;

            let rankMessage = `🏆 *RANK INFO FOR ${username}*\n\n`;
            
            if (currentRank.currenttierpatched) {
                rankMessage += `📊 Current Rank: ${currentRank.currenttierpatched}\n`;
                rankMessage += `🎯 RR: ${currentRank.ranking_in_tier}\n`;
                rankMessage += `📈 MMR: ${currentRank.elo}\n`;
            }
            
            if (peakRank.patched_tier) {
                rankMessage += `🏔️ Peak Rank: ${peakRank.patched_tier} (${peakRank.season})\n`;
            }

            await message.reply(rankMessage);
        } catch (error) {
            await message.reply(`❌ Error fetching rank: ${error.message}`);
        }
    }

    async handlePlayersCommand(message, args, client) {
        const players = this.valorantService.players;
        
        if (players.length === 0) {
            await message.reply('❌ No players configured. Add players using !add PlayerName#TAG');
            return;
        }

        let playersMessage = '👥 *CONFIGURED PLAYERS*\n\n';
        players.forEach((player, index) => {
            playersMessage += `${index + 1}. ${player.username} (${player.region.toUpperCase()})\n`;
        });

        await message.reply(playersMessage);
    }

    async handleAddPlayerCommand(message, args, client) {
        const username = args[0];
        const region = args[1] || 'na';

        if (!username || !username.includes('#')) {
            await message.reply('❌ Please provide a valid username. Example: !add PlayerName#TAG na');
            return;
        }

        // This is a simplified version - in a real implementation, you'd want to persist this data
        this.valorantService.players.push({ username, region: region.toLowerCase() });
        
        await message.reply(`✅ Added ${username} (${region.toUpperCase()}) to the player list!`);
    }

    async handleRemovePlayerCommand(message, args, client) {
        const username = args.join(' ');
        
        if (!username) {
            await message.reply('❌ Please provide a username to remove. Example: !remove PlayerName#TAG');
            return;
        }

        const initialLength = this.valorantService.players.length;
        this.valorantService.players = this.valorantService.players.filter(
            player => player.username.toLowerCase() !== username.toLowerCase()
        );

        if (this.valorantService.players.length < initialLength) {
            await message.reply(`✅ Removed ${username} from the player list!`);
        } else {
            await message.reply(`❌ Player ${username} not found in the list.`);
        }
    }

    async handleHelpCommand(message, args, client) {
        const helpMessage = `🤖 *VALORANT BOT COMMANDS*

${this.prefix}stats <PlayerName#TAG> - Get recent match stats for a player
${this.prefix}recent - Get recent stats for all configured players
${this.prefix}rank <PlayerName#TAG> - Get rank information for a player
${this.prefix}players - List all configured players
${this.prefix}add <PlayerName#TAG> [region] - Add a player to track
${this.prefix}remove <PlayerName#TAG> - Remove a player from tracking
${this.prefix}help - Show this help message

*Examples:*
${this.prefix}stats PlayerName#1234
${this.prefix}add NewPlayer#5678 eu
${this.prefix}recent

*Note:* The bot automatically fetches recent stats for configured players.`;

        await message.reply(helpMessage);
    }

    formatSinglePlayerStats(stats) {
        return `🎮 *VALORANT MATCH STATS* 🎮

👤 *${stats.playerName}*
🗺️ Map: ${stats.map}
🎭 Agent: ${stats.agent}
⭐ Score: ${stats.kills}/${stats.deaths}/${stats.assists}
💯 ACS: ${stats.acs}
🎯 Headshot %: ${stats.headshotPercentage}%
🩸 First Bloods: ${stats.firstBloods}
🏆 Result: ${stats.result}
📊 Rounds: ${stats.roundsWon}-${stats.roundsLost}
📅 ${stats.matchDate}`;
    }

    formatMultiplePlayerStats(statsArray) {
        let message = '🎮 *VALORANT RECENT MATCH STATS* 🎮\n\n';
        
        statsArray.forEach((stats, index) => {
            message += `👤 *${stats.playerName}*\n`;
            message += `🗺️ ${stats.map} | 🎭 ${stats.agent}\n`;
            message += `⭐ ${stats.kills}/${stats.deaths}/${stats.assists} | 💯 ${stats.acs} ACS\n`;
            message += `🎯 ${stats.headshotPercentage}% HS | 🏆 ${stats.result}\n`;
            message += `📊 ${stats.roundsWon}-${stats.roundsLost}\n`;
            
            if (index < statsArray.length - 1) {
                message += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
            }
        });

        return message;
    }
}

module.exports = MessageHandler;
