import { youtubeClient } from '../services/youtube';
import { SearchResult } from './searchAgent';

export interface VideoStats extends SearchResult {
    viewCount: number;
    likeCount: number;
    commentCount: number;
    duration: string;
    thumbnailUrl: string;
    trendingScore: number;
}

export class VideoStatsAgent {
    async getVideoStats(searchResults: SearchResult[]): Promise<VideoStats[]> {
        if (searchResults.length === 0) return [];

        const videoIds = searchResults.map((v) => v.videoId).join(',');
        const resultsMap = new Map(searchResults.map((v) => [v.videoId, v]));
        const videoStats: VideoStats[] = [];

        try {
            const response = await youtubeClient.get('/videos', {
                params: {
                    part: 'statistics,snippet,contentDetails',
                    id: videoIds,
                },
            });

            const items = response.data.items || [];

            for (const item of items) {
                const videoId = item.id;
                const baseInfo = resultsMap.get(videoId);
                if (!baseInfo) continue;

                const viewCount = parseInt(item.statistics.viewCount || '0', 10);
                const likeCount = parseInt(item.statistics.likeCount || '0', 10);
                const commentCount = parseInt(item.statistics.commentCount || '0', 10);
                const duration = item.contentDetails.duration;
                const thumbnailUrl = item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url || '';

                // Calculate trending score
                const publishedAt = new Date(baseInfo.publishedAt);
                const now = new Date();
                const diffMs = now.getTime() - publishedAt.getTime();
                const hoursSincePublished = Math.max(1, diffMs / (1000 * 60 * 60));
                const trendingScore = viewCount / hoursSincePublished;

                videoStats.push({
                    ...baseInfo,
                    viewCount,
                    likeCount,
                    commentCount,
                    duration,
                    thumbnailUrl,
                    trendingScore,
                });
            }

            // Sort by trending score descending
            return videoStats.sort((a, b) => b.trendingScore - a.trendingScore);
        } catch (error) {
            console.error('Error in VideoStatsAgent:', error);
            throw error;
        }
    }
}
