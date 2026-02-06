import TelegramBot from 'node-telegram-bot-api';
import { config } from '../config';
import { BotCommands } from './commands';
import { JokeScheduler } from './scheduler';

export class TelegramJokeBot {
    private bot: TelegramBot;
    private commands: BotCommands;
    private scheduler: JokeScheduler;

    constructor() {
        if (!config.telegramBotToken) {
            throw new Error('TELEGRAM_BOT_TOKEN is required');
        }

        this.bot = new TelegramBot(config.telegramBotToken, { polling: true });
        this.commands = new BotCommands(this.bot);
        this.scheduler = new JokeScheduler(this.bot);
    }

    /**
     * Initializes and starts the bot
     */
    start(): void {
        console.log('🤖 Telegram Joke Bot starting...');

        // Register command handlers
        this.commands.registerCommands();

        // Start the joke scheduler
        this.scheduler.start();

        // Handle errors
        this.bot.on('polling_error', (error) => {
            console.error('Polling error:', error);
        });

        console.log('✅ Telegram Joke Bot is running!');
    }

    /**
     * Stops the bot
     */
    stop(): void {
        this.scheduler.stop();
        this.bot.stopPolling();
        console.log('🛑 Telegram Joke Bot stopped');
    }
}
