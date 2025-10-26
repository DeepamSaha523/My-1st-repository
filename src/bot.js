const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const dotenv = require('dotenv');
const cron = require('node-cron');
const ValorantService = require('./services/ValorantService');
const MessageHandler = require('./utils/MessageHandler');

// Load environment variables
dotenv.config();

class ValorantWhatsAppBot {
    constructor() {
        this.client = new Client({
            authStrategy: new LocalAuth({
                dataPath: process.env.WHATSAPP_SESSION_PATH || './whatsapp-session'
            }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.valorantService = new ValorantService();
        this.messageHandler = new MessageHandler(this.valorantService);
        this.groupChat = null;
        
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        // QR Code generation for initial login
        this.client.on('qr', (qr) => {
            console.log('🔄 WhatsApp Web QR Code:');
            qrcode.generate(qr, { small: true });
            console.log('📱 Scan the QR code above with your phone to connect');
        });

        // Ready event
        this.client.on('ready', async () => {
            console.log('✅ WhatsApp bot is ready!');
            await this.findGroupChat();
            this.setupAutoFetch();
        });

        // Message handling
        this.client.on('message', async (message) => {
            try {
                await this.messageHandler.handleMessage(message, this.client, this.groupChat);
            } catch (error) {
                console.error('❌ Error handling message:', error);
            }
        });

        // Authentication events
        this.client.on('authenticated', () => {
            console.log('🔐 WhatsApp authentication successful');
        });

        this.client.on('auth_failure', (msg) => {
            console.error('❌ WhatsApp authentication failed:', msg);
        });

        this.client.on('disconnected', (reason) => {
            console.log('⚠️ WhatsApp client disconnected:', reason);
        });
    }

    async findGroupChat() {
        const groupName = process.env.GROUP_CHAT_NAME || 'Valorant Squad';
        const chats = await this.client.getChats();
        
        this.groupChat = chats.find(chat => 
            chat.isGroup && 
            chat.name.toLowerCase().includes(groupName.toLowerCase())
        );

        if (this.groupChat) {
            console.log(`🎯 Found group chat: ${this.groupChat.name}`);
        } else {
            console.log(`⚠️ Group chat "${groupName}" not found. Bot will respond to direct messages and any group.`);
        }
    }

    setupAutoFetch() {
        const autoFetchEnabled = process.env.AUTO_FETCH_ENABLED === 'true';
        const interval = process.env.AUTO_FETCH_INTERVAL || 30;

        if (autoFetchEnabled && this.groupChat) {
            // Schedule automatic stats fetching every X minutes
            cron.schedule(`*/${interval} * * * *`, async () => {
                try {
                    console.log('🔄 Running automatic stats fetch...');
                    const stats = await this.valorantService.getRecentMatchStats();
                    
                    if (stats && stats.length > 0) {
                        const message = this.formatStatsMessage(stats);
                        await this.groupChat.sendMessage(message);
                        console.log('📊 Auto-sent recent match stats');
                    }
                } catch (error) {
                    console.error('❌ Error in auto-fetch:', error);
                }
            });

            console.log(`⏰ Auto-fetch enabled: every ${interval} minutes`);
        }
    }

    formatStatsMessage(stats) {
        let message = '🎮 *VALORANT RECENT MATCH STATS* 🎮\n\n';
        
        stats.forEach((playerStats, index) => {
            message += `👤 *${playerStats.playerName}*\n`;
            message += `🗺️ Map: ${playerStats.map}\n`;
            message += `⭐ Score: ${playerStats.kills}/${playerStats.deaths}/${playerStats.assists}\n`;
            message += `💯 ACS: ${playerStats.acs}\n`;
            message += `🎯 Headshot %: ${playerStats.headshotPercentage}%\n`;
            message += `🏆 Match Result: ${playerStats.result}\n`;
            
            if (index < stats.length - 1) {
                message += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n';
            }
        });

        return message;
    }

    async start() {
        console.log('🚀 Starting Valorant WhatsApp Bot...');
        await this.client.initialize();
    }

    async stop() {
        console.log('🛑 Stopping Valorant WhatsApp Bot...');
        await this.client.destroy();
    }
}

// Start the bot
const bot = new ValorantWhatsAppBot();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT, shutting down gracefully...');
    await bot.stop();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
    await bot.stop();
    process.exit(0);
});

// Start the bot
bot.start().catch(console.error);

module.exports = ValorantWhatsAppBot;
