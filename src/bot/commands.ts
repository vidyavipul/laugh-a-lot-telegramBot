import TelegramBot from 'node-telegram-bot-api';
import { UserService } from '../services/userService';
import { JokeService } from '../services/jokeService';
import { config } from '../config';

export class BotCommands {
    private bot: TelegramBot;

    constructor(bot: TelegramBot) {
        this.bot = bot;
    }

    /**
     * Registers all bot command handlers
     */
    registerCommands(): void {
        // /start command - Initialize user and start joke delivery
        this.bot.onText(/\/start/, async (msg) => {
            await this.handleStart(msg);
        });

        // /enable or ENABLE - Resume joke delivery
        this.bot.onText(/^(\/enable|ENABLE)$/i, async (msg) => {
            await this.handleEnable(msg);
        });

        // /disable or DISABLE - Pause joke delivery
        this.bot.onText(/^(\/disable|DISABLE)$/i, async (msg) => {
            await this.handleDisable(msg);
        });

        // /setfrequency <n> - Set joke frequency
        this.bot.onText(/\/setfrequency\s+(\d+)/, async (msg, match) => {
            await this.handleSetFrequency(msg, match);
        });

        // /joke - Get an immediate joke
        this.bot.onText(/\/joke/, async (msg) => {
            await this.handleJoke(msg);
        });

        // /status - Check current settings
        this.bot.onText(/\/status/, async (msg) => {
            await this.handleStatus(msg);
        });

        // /help - Show help message
        this.bot.onText(/\/help/, async (msg) => {
            await this.handleHelp(msg);
        });
    }

    /**
     * Handles /start command
     */
    private async handleStart(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const user = await UserService.findOrCreateUser(chatId, {
                username: msg.from?.username,
                firstName: msg.from?.first_name,
                lastName: msg.from?.last_name,
            });

            const welcomeMessage = `
🎉 *Welcome to the Joke Bot!*

I'll send you random jokes every ${user.frequency} minute(s)!

*Available Commands:*
• \`ENABLE\` - Resume joke delivery
• \`DISABLE\` - Pause joke delivery
• \`/setfrequency <n>\` - Set jokes every n minutes
• \`/joke\` - Get a joke now
• \`/status\` - Check your settings
• \`/help\` - Show this help message

Let the fun begin! 😄
      `;

            await this.bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });

            // Send the first joke immediately
            const joke = await JokeService.getRandomJoke();
            await this.bot.sendMessage(chatId, JokeService.formatJoke(joke), { parse_mode: 'Markdown' });
            await UserService.updateLastSentAt(chatId);
        } catch (error) {
            console.error('Error handling /start:', error);
            await this.bot.sendMessage(chatId, '❌ Something went wrong. Please try again.');
        }
    }

    /**
     * Handles ENABLE command
     */
    private async handleEnable(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const user = await UserService.updateUserStatus(chatId, true);

            if (user) {
                await this.bot.sendMessage(
                    chatId,
                    `✅ Joke delivery *enabled*! You'll receive jokes every ${user.frequency} minute(s).`,
                    { parse_mode: 'Markdown' }
                );
            } else {
                await this.bot.sendMessage(chatId, '❌ Please start the bot first with /start');
            }
        } catch (error) {
            console.error('Error handling ENABLE:', error);
            await this.bot.sendMessage(chatId, '❌ Something went wrong. Please try again.');
        }
    }

    /**
     * Handles DISABLE command
     */
    private async handleDisable(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const user = await UserService.updateUserStatus(chatId, false);

            if (user) {
                await this.bot.sendMessage(
                    chatId,
                    '⏸️ Joke delivery *paused*. Send `ENABLE` to resume.',
                    { parse_mode: 'Markdown' }
                );
            } else {
                await this.bot.sendMessage(chatId, '❌ Please start the bot first with /start');
            }
        } catch (error) {
            console.error('Error handling DISABLE:', error);
            await this.bot.sendMessage(chatId, '❌ Something went wrong. Please try again.');
        }
    }

    /**
     * Handles /setfrequency command
     */
    private async handleSetFrequency(
        msg: TelegramBot.Message,
        match: RegExpExecArray | null
    ): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const frequency = parseInt(match?.[1] || '1', 10);

            if (frequency < 1) {
                await this.bot.sendMessage(chatId, '❌ Frequency must be at least 1 minute.');
                return;
            }

            const user = await UserService.updateUserFrequency(chatId, frequency);

            if (user) {
                await this.bot.sendMessage(
                    chatId,
                    `⏱️ Joke frequency set to *${frequency} minute(s)*!`,
                    { parse_mode: 'Markdown' }
                );
            } else {
                await this.bot.sendMessage(chatId, '❌ Please start the bot first with /start');
            }
        } catch (error) {
            console.error('Error handling /setfrequency:', error);
            await this.bot.sendMessage(chatId, '❌ Something went wrong. Please try again.');
        }
    }

    /**
     * Handles /joke command - sends an immediate joke
     */
    private async handleJoke(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const joke = await JokeService.getRandomJoke();
            await this.bot.sendMessage(chatId, JokeService.formatJoke(joke), { parse_mode: 'Markdown' });
        } catch (error) {
            console.error('Error handling /joke:', error);
            await this.bot.sendMessage(chatId, '❌ Failed to fetch a joke. Please try again.');
        }
    }

    /**
     * Handles /status command
     */
    private async handleStatus(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        try {
            const user = await UserService.getUserByChatId(chatId);

            if (user) {
                const statusEmoji = user.isEnabled ? '✅' : '⏸️';
                const statusText = user.isEnabled ? 'Enabled' : 'Paused';

                const statusMessage = `
📊 *Your Settings:*

• Status: ${statusEmoji} ${statusText}
• Frequency: Every ${user.frequency} minute(s)
• Last Joke: ${user.lastSentAt ? user.lastSentAt.toLocaleString() : 'Never'}
        `;

                await this.bot.sendMessage(chatId, statusMessage, { parse_mode: 'Markdown' });
            } else {
                await this.bot.sendMessage(chatId, '❌ Please start the bot first with /start');
            }
        } catch (error) {
            console.error('Error handling /status:', error);
            await this.bot.sendMessage(chatId, '❌ Something went wrong. Please try again.');
        }
    }

    /**
     * Handles /help command
     */
    private async handleHelp(msg: TelegramBot.Message): Promise<void> {
        const chatId = msg.chat.id;

        const helpMessage = `
🤖 *Joke Bot Help*

*Commands:*
• \`/start\` - Start the bot
• \`ENABLE\` - Resume joke delivery
• \`DISABLE\` - Pause joke delivery
• \`/setfrequency <n>\` - Set jokes every n minutes
• \`/joke\` - Get a joke immediately
• \`/status\` - View your current settings
• \`/help\` - Show this message

*Examples:*
• \`/setfrequency 5\` - Get jokes every 5 minutes
• \`DISABLE\` - Stop receiving jokes
• \`ENABLE\` - Start receiving jokes again
    `;

        await this.bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
    }
}
