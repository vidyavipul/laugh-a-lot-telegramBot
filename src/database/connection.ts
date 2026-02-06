import mongoose from 'mongoose';
import { config } from '../config';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

export const connectDatabase = async (): Promise<void> => {
    let retries = 0;

    while (retries < MAX_RETRIES) {
        try {
            await mongoose.connect(config.mongoUri, {
                // MongoDB Atlas recommended settings
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
                maxPoolSize: 10,
                minPoolSize: 2,
                retryWrites: true,
                w: 'majority',
            });

            console.log('✅ Connected to MongoDB Atlas');
            return;
        } catch (error) {
            retries++;
            console.error(`❌ MongoDB connection attempt ${retries}/${MAX_RETRIES} failed:`, error);

            if (retries === MAX_RETRIES) {
                console.error('❌ Max retries reached. Exiting...');
                process.exit(1);
            }

            console.log(`🔄 Retrying in ${RETRY_DELAY_MS / 1000} seconds...`);
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        }
    }
};

export const disconnectDatabase = async (): Promise<void> => {
    try {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB Atlas');
    } catch (error) {
        console.error('❌ MongoDB disconnection error:', error);
    }
};

// Handle connection events
mongoose.connection.on('connected', () => {
    console.log('📊 MongoDB Atlas connection established');
});

mongoose.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB Atlas disconnected');
});

mongoose.connection.on('reconnected', () => {
    console.log('🔄 MongoDB Atlas reconnected');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB Atlas connection error:', err);
});
