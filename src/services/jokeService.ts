import axios from 'axios';

interface Joke {
    id: number;
    type: string;
    setup: string;
    punchline: string;
}

const JOKE_API_URL = 'https://official-joke-api.appspot.com/random_joke';

export class JokeService {
    /**
     * Fetches a random joke from the Official Joke API
     * @returns Promise<Joke> - A random joke with setup and punchline
     */
    static async getRandomJoke(): Promise<Joke> {
        try {
            const response = await axios.get<Joke>(JOKE_API_URL);
            return response.data;
        } catch (error) {
            console.error('Error fetching joke:', error);
            throw new Error('Failed to fetch joke from API');
        }
    }

    /**
     * Formats a joke for Telegram message
     * @param joke - The joke object
     * @returns Formatted joke string
     */
    static formatJoke(joke: Joke): string {
        return `😄 *${joke.setup}*\n\n🎯 ${joke.punchline}`;
    }
}
