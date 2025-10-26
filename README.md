# Valorant WhatsApp Bot 🎮

A WhatsApp bot that integrates with the Valorant API to provide match statistics for your gaming group. Perfect for tracking your squad's performance after each game!

## Features

- 📊 **Automatic Match Stats**: Fetches recent match statistics for all configured players
- 🎯 **Individual Player Stats**: Get detailed stats for any player
- 🏆 **Rank Information**: Check current and peak ranks
- ⚡ **Real-time Updates**: Automatic periodic updates in your WhatsApp group
- 🤖 **Interactive Commands**: Easy-to-use bot commands
- 👥 **Multi-player Support**: Track multiple players in your group

## Prerequisites

- Node.js (v16 or higher)
- A WhatsApp account for the bot
- Valorant API access (optional, uses free tier by default)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd valorant-whatsapp-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit the `.env` file with your configuration:
   ```env
   # Valorant API Configuration (optional - uses free tier if not provided)
   VALORANT_API_KEY=your_api_key_here
   VALORANT_API_BASE_URL=https://api.henrikdev.xyz/valorant

   # Bot Configuration
   BOT_PREFIX=!
   GROUP_CHAT_NAME=Valorant Squad
   AUTO_FETCH_ENABLED=true
   AUTO_FETCH_INTERVAL=30

   # Player Configuration (comma-separated)
   PLAYER_USERNAMES=Player1#1234,Player2#5678,Player3#9012
   PLAYER_REGIONS=na,na,eu
   ```

4. **Start the bot**
   ```bash
   npm start
   ```

5. **Scan QR Code**
   - A QR code will appear in your terminal
   - Scan it with your WhatsApp mobile app to connect the bot
   - The bot will automatically find your group chat

## Commands

All commands start with `!` (or your configured prefix):

| Command | Description | Example |
|---------|-------------|---------|
| `!stats <PlayerName#TAG>` | Get recent match stats for a player | `!stats Shroud#1234` |
| `!recent` | Get recent stats for all configured players | `!recent` |
| `!rank <PlayerName#TAG>` | Get rank information for a player | `!rank TenZ#1234` |
| `!players` | List all configured players | `!players` |
| `!add <PlayerName#TAG> [region]` | Add a player to track | `!add NewPlayer#5678 eu` |
| `!remove <PlayerName#TAG>` | Remove a player from tracking | `!remove OldPlayer#1234` |
| `!help` | Show help message | `!help` |

## Sample Output

```
🎮 VALORANT RECENT MATCH STATS 🎮

👤 Shroud#1234
🗺️ Ascent | 🎭 Jett
⭐ 24/15/8 | 💯 289 ACS
🎯 32% HS | 🏆 Victory
📊 13-8

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 TenZ#5678
🗺️ Ascent | 🎭 Reyna  
⭐ 31/12/5 | 💯 321 ACS
🎯 28% HS | 🏆 Victory
📊 13-8
```

## Configuration

### Player Management
- Configure players in the `.env` file for automatic tracking
- Add/remove players dynamically using bot commands
- Support for different regions (na, eu, ap, kr, etc.)

### Auto-fetch Settings
- `AUTO_FETCH_ENABLED`: Enable/disable automatic stats fetching
- `AUTO_FETCH_INTERVAL`: How often to check for new matches (in minutes)

### API Configuration
- The bot uses the free Henrik Dev Valorant API by default
- You can obtain an API key for higher rate limits at [Henrik Dev API](https://docs.henrikdev.xyz/)

## Troubleshooting

### Common Issues

1. **QR Code not appearing**: Make sure your terminal supports displaying images
2. **Group chat not found**: Update the `GROUP_CHAT_NAME` in your `.env` file to match exactly
3. **API rate limits**: Consider getting an API key if you're hitting rate limits
4. **Player not found**: Ensure the username format is correct (`PlayerName#TAG`)

### Logs
The bot provides detailed console logs for debugging:
- ✅ Success messages (green)
- ⚠️ Warning messages (yellow)  
- ❌ Error messages (red)
- 🔄 Processing messages (blue)

## Development

### Project Structure
```
src/
├── bot.js              # Main bot application
├── services/
│   └── ValorantService.js  # Valorant API integration
└── utils/
    └── MessageHandler.js   # WhatsApp message processing
```

### Running in Development
```bash
npm run dev  # Uses nodemon for auto-restart
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This bot is not affiliated with Riot Games. Valorant is a trademark of Riot Games, Inc.

## Support

If you encounter issues or have feature requests, please open an issue on GitHub.

---

**Happy Gaming! 🎮**
