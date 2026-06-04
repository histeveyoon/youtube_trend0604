import { youtubeClient } from '../services/youtube';

export interface SearchResult {
    videoId: string;
    title: string;
    channelTitle: string;
    publishedAt: string;
}

export class SearchAgent {
    async searchVideos(keyword: string, daysAgo: number = 7, maxResults: number = 20): Promise<SearchResult[]> {
        try {
            const publishedAfter = new Date();
            publishedAfter.setDate(publishedAfter.getDate() - daysAgo);

            const response = await youtubeClient.get('/search', {
                params: {
                    part: 'snippet',
                    q: keyword,
                    type: 'video',
                    order: 'viewCount',
                    publishedAfter: publishedAfter.toISOString(),
                    regionCode: 'KR',
                    relevanceLanguage: 'ko',
                    maxResults,
                },
            });

            const items = response.data.items || [];
            return items.map((item: any) => ({
                videoId: item.id.videoId,
                title: item.snippet.title,
                channelTitle: item.snippet.channelTitle,
                publishedAt: item.snippet.publishedAt,
            }));
        } catch (error) {
            console.error('Error in SearchAgent:', error);
            throw error;
        }
    }
}
