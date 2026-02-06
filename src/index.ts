import app from './app';
import { config } from './config';
import { connectDatabase, disconnectDatabase } from './database/connection';
import { TelegramJokeBot } from './bot';

let bot: TelegramJokeBot;

const startServer = async (): Promise<void> => {
    try {
        // Connect to MongoDB
        await connectDatabase();

        // Initialize and start the Telegram bot
        bot = new TelegramJokeBot();
        bot.start();

        // Start Express server
        app.listen(config.port, () => {
            console.log(`🚀 Server is running on port ${config.port}`);
            console.log(`📍 Environment: ${config.nodeEnv}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Graceful shutdown
const gracefulShutdown = async (signal: string): Promise<void> => {
    console.log(`\n${signal} received. Shutting down gracefully...`);

    if (bot) {
        bot.stop();
    }

    await disconnectDatabase();
    process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start the server
startServer();
