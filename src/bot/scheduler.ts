import TelegramBot from 'node-telegram-bot-api';
import { UserService } from '../services/userService';
import { JokeService } from '../services/jokeService';

export class JokeScheduler {
    private bot: TelegramBot;
    private intervalId: NodeJS.Timeout | null = null;
    private readonly checkIntervalMs = 30000; // Check every 30 seconds

    constructor(bot: TelegramBot) {
        this.bot = bot;
    }

    /**
     * Starts the joke scheduler
     * Checks every 30 seconds for users who are due for a joke
     */
    start(): void {
        console.log('🚀 Joke scheduler started');

        this.intervalId = setInterval(async () => {
            await this.sendDueJokes();
        }, this.checkIntervalMs);

        // Run immediately on start
        this.sendDueJokes();
    }

    /**
     * Stops the joke scheduler
     */
    stop(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
            console.log('🛑 Joke scheduler stopped');
        }
    }

    /**
     * Sends jokes to all users who are due
     */
    private async sendDueJokes(): Promise<void> {
        try {
            const usersDue = await UserService.getUsersDueForJoke();

            if (usersDue.length === 0) {
                return;
            }

            console.log(`📤 Sending jokes to ${usersDue.length} user(s)`);

            for (const user of usersDue) {
                try {
                    const joke = await JokeService.getRandomJoke();
                    await this.bot.sendMessage(
                        user.chatId,
                        JokeService.formatJoke(joke),
                        { parse_mode: 'Markdown' }
                    );
                    await UserService.updateLastSentAt(user.chatId);
                    console.log(`✅ Joke sent to chat ${user.chatId}`);
                } catch (error: any) {
                    // Handle blocked users or other errors
                    if (error?.response?.statusCode === 403) {
                        console.log(`⚠️ User ${user.chatId} has blocked the bot, disabling...`);
                        await UserService.updateUserStatus(user.chatId, false);
                    } else {
                        console.error(`❌ Error sending joke to ${user.chatId}:`, error);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error in joke scheduler:', error);
        }
    }
}
