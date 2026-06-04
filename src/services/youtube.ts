import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

if (!YOUTUBE_API_KEY) {
    console.warn('Warning: YOUTUBE_API_KEY is not set in environment variables.');
}

export const youtubeClient = axios.create({
    baseURL: BASE_URL,
    params: {
        key: YOUTUBE_API_KEY,
    },
});
