import express from 'express';
import cors from 'cors';
import path from 'path';
import { Orchestrator } from './agents/orchestrator';
import * as dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(process.cwd(), 'public')));

app.post('/api/analyze', async (req, res) => {
    const { keyword } = req.body;

    if (!keyword) {
        return res.status(400).json({ error: 'Keyword is required' });
    }

    if (!process.env.YOUTUBE_API_KEY || !process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'API keys are not configured properly on the server.' });
    }

    try {
        const orchestrator = new Orchestrator();
        const result = await orchestrator.run(keyword, false); // false to not write to disk (for Vercel)

        res.json({
            success: true,
            data: {
                keyword,
                reportMarkdown: result.report,
                videos: result.videos,
                savedPath: result.filepath
            }
        });
    } catch (error: any) {
        console.error('Error during analysis:', error);
        res.status(500).json({ error: 'An error occurred during analysis.', details: error.message });
    }
});

if (process.env.NODE_ENV !== 'production') {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server is running at http://localhost:${port}`);
        console.log('Open your browser and navigate to this URL to use the Web UI.');
    });
}

export default app;
