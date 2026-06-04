import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    console.warn('Warning: GEMINI_API_KEY is not set in environment variables.');
}

export const geminiClient = new GoogleGenAI({
    apiKey: GEMINI_API_KEY || '',
});
