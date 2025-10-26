const axios = require('axios');

class ValorantService {
    constructor() {
        this.apiKey = process.env.VALORANT_API_KEY;
        this.baseUrl = process.env.VALORANT_API_BASE_URL || 'https://api.henrikdev.xyz/valorant';
        this.players = this.parsePlayerConfig();
    }

    parsePlayerConfig() {
        const usernames = (process.env.PLAYER_USERNAMES || '').split(',').map(u => u.trim());
        const regions = (process.env.PLAYER_REGIONS || '').split(',').map(r => r.trim());
        
        return usernames.map((username, index) => ({
            username: username,
            region: regions[index] || 'na'
        })).filter(p => p.username);
    }

    async makeApiRequest(endpoint) {
        try {
            const headers = {};
            if (this.apiKey) {
                headers['Authorization'] = this.apiKey;
            }

            const response = await axios.get(`${this.baseUrl}${endpoint}`, {
                headers,
                timeout: 10000
            });

            return response.data;
        } catch (error) {
            console.error('❌ Valorant API Error:', error.response?.data || error.message);
            throw new Error(`Failed to fetch data from Valorant API: ${error.message}`);
        }
    }

    async getPlayerMatches(username, region = 'na', count = 1) {
        const [name, tag] = username.split('#');
        if (!name || !tag) {
            throw new Error('Invalid username format. Use: PlayerName#TAG');
        }

        const endpoint = `/v3/matches/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}?size=${count}`;
        const data = await this.makeApiRequest(endpoint);
        
        return data.data || [];
    }

    async getRecentMatchStats() {
        const allStats = [];

        for (const player of this.players) {
            try {
                console.log(`📊 Fetching stats for ${player.username}...`);
                const matches = await this.getPlayerMatches(player.username, player.region, 1);
                
                if (matches.length > 0) {
                    const match = matches[0];
                    const playerData = this.findPlayerInMatch(match, player.username);
                    
                    if (playerData) {
                        const stats = this.extractPlayerStats(match, playerData);
                        allStats.push(stats);
                    }
                }
            } catch (error) {
                console.error(`❌ Error fetching stats for ${player.username}:`, error.message);
            }
        }

        return allStats;
    }

    findPlayerInMatch(match, username) {
        const [name, tag] = username.split('#');
        
        for (const player of match.players.all_players) {
            if (player.name.toLowerCase() === name.toLowerCase() && 
                player.tag.toLowerCase() === tag.toLowerCase()) {
                return player;
            }
        }
        
        return null;
    }

    extractPlayerStats(match, playerData) {
        const stats = playerData.stats;
        const playerTeam = playerData.team.toLowerCase();
        const matchResult = this.getMatchResult(match, playerTeam);

        return {
            playerName: `${playerData.name}#${playerData.tag}`,
            map: match.metadata.map,
            mode: match.metadata.mode,
            kills: stats.kills,
            deaths: stats.deaths,
            assists: stats.assists,
            score: stats.score,
            acs: Math.round(stats.score / match.metadata.rounds_played),
            headshotPercentage: Math.round((stats.headshots / (stats.headshots + stats.bodyshots + stats.legshots)) * 100) || 0,
            firstBloods: stats.first_bloods || 0,
            result: matchResult,
            agent: playerData.character,
            matchDate: new Date(match.metadata.game_start * 1000).toLocaleString(),
            roundsWon: matchResult === 'Victory' ? match.teams[playerTeam === 'red' ? 0 : 1].rounds_won : match.teams[playerTeam === 'red' ? 1 : 0].rounds_won,
            roundsLost: matchResult === 'Victory' ? match.teams[playerTeam === 'red' ? 1 : 0].rounds_won : match.teams[playerTeam === 'red' ? 0 : 1].rounds_won
        };
    }

    getMatchResult(match, playerTeam) {
        const redRounds = match.teams[0].rounds_won;
        const blueRounds = match.teams[1].rounds_won;
        
        let winningTeam;
        if (redRounds > blueRounds) {
            winningTeam = 'red';
        } else if (blueRounds > redRounds) {
            winningTeam = 'blue';
        } else {
            return 'Draw';
        }
        
        return playerTeam === winningTeam ? 'Victory' : 'Defeat';
    }

    async getPlayerRank(username, region = 'na') {
        const [name, tag] = username.split('#');
        if (!name || !tag) {
            throw new Error('Invalid username format. Use: PlayerName#TAG');
        }

        const endpoint = `/v2/mmr/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`;
        const data = await this.makeApiRequest(endpoint);
        
        return data.data;
    }

    async getMatchById(matchId) {
        const endpoint = `/v2/match/${matchId}`;
        const data = await this.makeApiRequest(endpoint);
        
        return data.data;
    }
}

module.exports = ValorantService;
