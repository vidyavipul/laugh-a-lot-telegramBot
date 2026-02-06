import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    chatId: number;
    isEnabled: boolean;
    frequency: number;
    lastSentAt: Date | null;
    username?: string;
    firstName?: string;
    lastName?: string;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        chatId: {
            type: Number,
            required: true,
            unique: true,
            index: true,
        },
        isEnabled: {
            type: Boolean,
            default: true,
        },
        frequency: {
            type: Number,
            default: 1,
            min: 1,
        },
        lastSentAt: {
            type: Date,
            default: null,
        },
        username: {
            type: String,
            default: null,
        },
        firstName: {
            type: String,
            default: null,
        },
        lastName: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

export const User = mongoose.model<IUser>('User', userSchema);
