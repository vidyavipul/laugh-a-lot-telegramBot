# Telegram Joke Bot 🤖😄

A Telegram bot that delivers random jokes to users at configurable intervals. Built with TypeScript, Express, and MongoDB.

## Features

- 🎭 **Random Jokes**: Fetches jokes from the Official Joke API
- ⏱️ **Configurable Frequency**: Users can set how often they receive jokes
- ▶️ **Enable/Disable**: Users can pause and resume joke delivery
- 📊 **Status Tracking**: Tracks last sent time and user preferences
- 🔄 **Automatic Delivery**: Scheduled joke delivery system

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Bot API**: node-telegram-bot-api
- **Joke API**: [Official Joke API](https://github.com/15Dkatz/official_joke_api)

## Project Structure

```
telegram-bot/
├── src/
│   ├── bot/
│   │   ├── index.ts        # Main bot initialization
│   │   ├── commands.ts     # Command handlers
│   │   └── scheduler.ts    # Joke scheduling logic
│   ├── config/
│   │   └── index.ts        # Configuration management
│   ├── database/
│   │   └── connection.ts   # MongoDB connection
│   ├── models/
│   │   └── User.ts         # User model
│   ├── routes/
│   │   └── health.ts       # Health check endpoint
│   ├── services/
│   │   ├── jokeService.ts  # Joke API integration
│   │   └── userService.ts  # User data operations
│   ├── app.ts              # Express app setup
│   └── index.ts            # Entry point
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── PROMPTS.md              # LLM prompts documentation
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Telegram Bot Token (from [@BotFather](https://t.me/botfather))

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd telegram-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Configure your Telegram Bot Token**
   - Message [@BotFather](https://t.me/botfather) on Telegram
   - Create a new bot with `/newbot`
   - Copy the token and add it to `.env`

## Running the Bot

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

## Bot Commands

| Command | Description |
|---------|-------------|
| `/start` | Start the bot and receive welcome message |
| `ENABLE` | Resume joke delivery |
| `DISABLE` | Pause joke delivery |
| `/setfrequency <n>` | Set jokes every n minutes |
| `/joke` | Get an immediate joke |
| `/status` | View your current settings |
| `/help` | Show help message |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API info |
| `/health` | GET | Health check |

## User Model

```typescript
{
  chatId: number,        // Telegram chat reference
  isEnabled: boolean,    // Whether jokes are being sent
  frequency: number,     // Minutes between jokes (default: 1)
  lastSentAt: Date,      // Timestamp of last joke sent
  username?: string,
  firstName?: string,
  lastName?: string,
  createdAt: Date,
  updatedAt: Date
}
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT
