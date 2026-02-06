import dotenv from 'dotenv';

dotenv.config();

export const config = {
    // Server Configuration
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',

    // MongoDB Configuration
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/telegram-joke-bot',

    // Telegram Bot Configuration
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',

    // Joke Delivery Configuration
    defaultJokeFrequency: parseInt(process.env.DEFAULT_JOKE_FREQUENCY || '1', 10), // in minutes
};
