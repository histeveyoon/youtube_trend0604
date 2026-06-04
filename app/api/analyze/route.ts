import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next"
import { Orchestrator } from '../../../src/agents/orchestrator';

export async function POST(req: NextRequest) {
    const session = await getServerSession();

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    try {
        const { keyword } = await req.json();

        if (!keyword) {
            return NextResponse.json({ error: 'Keyword is required' }, { status: 400 });
        }

        if (!process.env.YOUTUBE_API_KEY || !process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'API keys are not configured properly on the server.' }, { status: 500 });
        }

        const orchestrator = new Orchestrator();
        const result = await orchestrator.run(keyword, false); // false to not write to disk

        return NextResponse.json({
            success: true,
            data: {
                keyword,
                reportMarkdown: result.report,
                videos: result.videos,
            }
        });
    } catch (error: any) {
        console.error('Error during analysis:', error);
        return NextResponse.json({ error: 'An error occurred during analysis.', details: error.message }, { status: 500 });
    }
}
