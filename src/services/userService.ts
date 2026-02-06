import { User, IUser } from '../models/User';
import { config } from '../config';

export class UserService {
    /**
     * Creates a new user or returns existing user
     * @param chatId - Telegram chat ID
     * @param userData - Additional user data (username, firstName, lastName)
     */
    static async findOrCreateUser(
        chatId: number,
        userData?: { username?: string; firstName?: string; lastName?: string }
    ): Promise<IUser> {
        let user = await User.findOne({ chatId });

        if (!user) {
            user = await User.create({
                chatId,
                isEnabled: true,
                frequency: config.defaultJokeFrequency,
                lastSentAt: null,
                ...userData,
            });
        }

        return user;
    }

    /**
     * Updates user's joke delivery status
     * @param chatId - Telegram chat ID
     * @param isEnabled - Whether joke delivery is enabled
     */
    static async updateUserStatus(chatId: number, isEnabled: boolean): Promise<IUser | null> {
        return User.findOneAndUpdate(
            { chatId },
            { isEnabled },
            { new: true }
        );
    }

    /**
     * Updates user's joke frequency
     * @param chatId - Telegram chat ID
     * @param frequency - Frequency in minutes
     */
    static async updateUserFrequency(chatId: number, frequency: number): Promise<IUser | null> {
        return User.findOneAndUpdate(
            { chatId },
            { frequency },
            { new: true }
        );
    }

    /**
     * Updates the lastSentAt timestamp for a user
     * @param chatId - Telegram chat ID
     */
    static async updateLastSentAt(chatId: number): Promise<IUser | null> {
        return User.findOneAndUpdate(
            { chatId },
            { lastSentAt: new Date() },
            { new: true }
        );
    }

    /**
     * Gets all users who are due for a joke
     * Returns users where isEnabled is true and lastSentAt + frequency minutes <= now
     */
    static async getUsersDueForJoke(): Promise<IUser[]> {
        const now = new Date();

        return User.find({
            isEnabled: true,
            $or: [
                { lastSentAt: null },
                {
                    $expr: {
                        $lte: [
                            { $add: ['$lastSentAt', { $multiply: ['$frequency', 60000] }] },
                            now,
                        ],
                    },
                },
            ],
        });
    }

    /**
     * Gets a user by chat ID
     * @param chatId - Telegram chat ID
     */
    static async getUserByChatId(chatId: number): Promise<IUser | null> {
        return User.findOne({ chatId });
    }
}
