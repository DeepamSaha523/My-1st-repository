const ValorantService = require('../src/services/ValorantService');

// Mock test for ValorantService
async function testValorantService() {
    console.log('🧪 Testing Valorant Service...');
    
    // Create service instance with mock data
    process.env.PLAYER_USERNAMES = 'TestPlayer#1234';
    process.env.PLAYER_REGIONS = 'na';
    process.env.VALORANT_API_BASE_URL = 'https://api.henrikdev.xyz/valorant';
    
    const service = new ValorantService();
    
    // Test player configuration parsing
    console.log('Players configured:', service.players);
    
    // Test API endpoint formatting
    const testUsername = 'TestPlayer#1234';
    const [name, tag] = testUsername.split('#');
    const expectedEndpoint = `/v3/matches/na/${encodeURIComponent(name)}/${encodeURIComponent(tag)}?size=1`;
    console.log('Expected API endpoint:', expectedEndpoint);
    
    // Test stats extraction (mock data)
    const mockMatchData = {
        metadata: {
            map: 'Ascent',
            mode: 'Competitive',
            rounds_played: 24,
            game_start: Math.floor(Date.now() / 1000) - 3600 // 1 hour ago
        },
        players: {
            all_players: [{
                name: 'TestPlayer',
                tag: '1234',
                team: 'Red',
                character: 'Jett',
                stats: {
                    kills: 20,
                    deaths: 15,
                    assists: 8,
                    score: 4500,
                    headshots: 12,
                    bodyshots: 25,
                    legshots: 3,
                    first_bloods: 3
                }
            }]
        },
        teams: [
            { rounds_won: 13 }, // Red team
            { rounds_won: 11 }  // Blue team
        ]
    };
    
    const playerData = service.findPlayerInMatch(mockMatchData, 'TestPlayer#1234');
    if (playerData) {
        const stats = service.extractPlayerStats(mockMatchData, playerData);
        console.log('✅ Mock stats extraction successful:');
        console.log('Player:', stats.playerName);
        console.log('KDA:', `${stats.kills}/${stats.deaths}/${stats.assists}`);
        console.log('ACS:', stats.acs);
        console.log('Headshot %:', `${stats.headshotPercentage}%`);
        console.log('Result:', stats.result);
    } else {
        console.log('❌ Player not found in mock match data');
    }
    
    console.log('✅ ValorantService test completed');
}

// Run test if this file is executed directly
if (require.main === module) {
    testValorantService().catch(console.error);
}

module.exports = testValorantService;
