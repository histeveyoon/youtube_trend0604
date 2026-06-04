import { SearchAgent } from './searchAgent';
import { VideoStatsAgent, VideoStats } from './videoStatsAgent';
import { geminiClient } from '../services/gemini';
import * as fs from 'fs';
import * as path from 'path';

export class Orchestrator {
    private searchAgent: SearchAgent;
    private videoStatsAgent: VideoStatsAgent;

    constructor() {
        this.searchAgent = new SearchAgent();
        this.videoStatsAgent = new VideoStatsAgent();
    }

    async run(keyword: string, saveToFile: boolean = true): Promise<{ report: string; videos: VideoStats[]; filepath?: string }> {
        console.log(`[Orchestrator] Starting research for keyword: "${keyword}"`);

        // 1. Search for videos
        console.log(`[Orchestrator] Searching for recent videos...`);
        const searchResults = await this.searchAgent.searchVideos(keyword, 7, 50);
        console.log(`[Orchestrator] Found ${searchResults.length} videos.`);

        // 2. Get video stats and calculate trending score
        console.log(`[Orchestrator] Fetching video statistics and calculating trending scores...`);
        const videoStats = await this.videoStatsAgent.getVideoStats(searchResults);

        // Top 20 for analysis as per spec
        const topVideos = videoStats.slice(0, 20);
        console.log(`[Orchestrator] Extracted top ${topVideos.length} trending videos.`);

        // 3. Request Gemini API for analysis
        console.log(`[Orchestrator] Requesting trend analysis from Gemini...`);
        const reportMarkdown = await this.generateReport(keyword, topVideos);

        let filepath;
        if (saveToFile) {
            // 4. Save report
            const dateStr = new Date().toISOString().split('T')[0];
            const safeKeyword = keyword.replace(/[^a-zA-Z0-9가-힣]/g, '_');
            const filename = `trend_report_${safeKeyword}_${dateStr}.md`;
            filepath = path.join(process.cwd(), filename);

            try {
                fs.writeFileSync(filepath, reportMarkdown, 'utf-8');
                console.log(`[Orchestrator] Report saved to ${filepath}`);
            } catch (err) {
                console.warn(`[Orchestrator] Could not save file to disk (might be read-only file system): ${err}`);
            }
        }

        return { report: reportMarkdown, videos: topVideos, filepath };
    }

    private async generateReport(keyword: string, videos: VideoStats[]): Promise<string> {
        const today = new Date().toISOString().split('T')[0];

        // Create data summary for Gemini
        const videoDataForGemini = videos.map((v, i) => ({
            rank: i + 1,
            title: v.title,
            channel: v.channelTitle,
            views: v.viewCount,
            trendingScore: Math.round(v.trendingScore),
            publishedAt: v.publishedAt
        }));

        const systemPrompt = `당신은 YouTube 콘텐츠 트렌드 분석 전문가입니다. 주어진 데이터를 바탕으로 트렌드 리포트를 마크다운 형식으로 작성해주세요.`;

        const userPrompt = `
다음은 '${keyword}' 키워드에 대한 최근 7일간의 YouTube 상위 영상 데이터입니다. (조회수 속도 기반 급상승 스코어 순 정렬)

\`\`\`json
${JSON.stringify(videoDataForGemini, null, 2)}
\`\`\`

위 데이터를 바탕으로 다음 구조에 맞춰 마크다운 리포트를 작성해주세요:

# YouTube 트렌드 리포트
생성일: ${today} | 분석 키워드: ${keyword}

## 🔥 이번 주 급상승 토픽
(상위 영상들을 묶어서 현재 급부상 중인 토픽 3~5개를 도출하고, 각 토픽에 대한 2~3줄 해설을 작성하세요)

## 📊 상위 영상 분석 (Top 10)
(제공된 데이터에서 상위 10개만 표 형식으로 출력하세요. 컬럼: 순위, 제목, 채널, 조회수, 게시일, 급상승 스코어)

## 💡 제목 패턴 인사이트
(상위 영상 제목들의 자주 등장하는 패턴(숫자형, 의문형, 특정 키워드 등)을 분석하고 추천 제목 공식 2~3개를 제시하세요)

## 🚀 채널별 콘텐츠 아이디어
(도출된 트렌드를 바탕으로 즉시 활용 가능한 콘텐츠 아이디어와 추천 제목을 작성하세요)
### 정보성 블로그/텍스트 콘텐츠
(아이디어 1~2개)
### 쇼츠 (Shorts)
(아이디어 1~2개)
### 기획형 롱폼 영상
(아이디어 1~2개)
`;

        const response = await geminiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: userPrompt,
            config: {
                systemInstruction: systemPrompt,
            }
        });

        return response.text || '';
    }
}
