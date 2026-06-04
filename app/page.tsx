'use client';

import { useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { marked } from 'marked';

export default function Home() {
    const { data: session, status } = useSession();
    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState<{ reportMarkdown: string; videos: any[] } | null>(null);
    const [copied, setCopied] = useState(false);

    const formatDuration = (duration: string) => {
        const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
        if (!match) return duration;
        const hours = (match[1] || '').replace('H', '');
        const minutes = (match[2] || '').replace('M', '') || '0';
        const seconds = (match[3] || '').replace('S', '') || '0';
        let result = '';
        if (hours) result += `${hours}:`;
        result += `${hours ? minutes.padStart(2, '0') : minutes}:${seconds.padStart(2, '0')}`;
        return result;
    };

    const handleAnalyze = async () => {
        if (!keyword.trim()) {
            setError('키워드를 입력해주세요.');
            return;
        }
        setError('');
        setLoading(true);
        setResults(null);

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ keyword }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.details || '서버 오류가 발생했습니다.');
            }
            if (data.success) {
                setResults(data.data);
            } else {
                throw new Error('분석에 실패했습니다.');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async () => {
        if (results?.reportMarkdown) {
            await navigator.clipboard.writeText(results.reportMarkdown);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (status === 'loading') {
        return <div className="flex justify-center items-center h-screen">로딩중...</div>;
    }

    if (!session) {
        return (
            <div className="flex flex-col justify-center items-center h-screen space-y-4">
                <h1 className="text-3xl font-bold text-gray-800">YouTube 트렌드 분석기</h1>
                <p className="text-gray-600">서비스를 이용하려면 로그인이 필요합니다.</p>
                <button
                    onClick={() => signIn('google')}
                    className="bg-white text-gray-700 font-semibold py-2 px-4 border border-gray-300 rounded shadow flex items-center gap-2 hover:bg-gray-50"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            fill="currentColor"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="currentColor"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                    </svg>
                    Google 계정으로 로그인
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow-xl rounded-lg overflow-hidden">
                <div className="bg-blue-600 px-6 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white">YouTube 트렌드 분석기</h1>
                        <p className="text-blue-100 mt-1">키워드를 입력하여 유튜브 최신 트렌드를 분석해보세요.</p>
                    </div>
                    <div className="flex items-center gap-4 text-white">
                        <span className="text-sm">{session.user?.name}님 환영합니다</span>
                        <button onClick={() => signOut()} className="text-sm bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded">로그아웃</button>
                    </div>
                </div>

                <div className="p-6 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <input
                            type="text"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                            disabled={loading}
                            className="flex-1 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md border p-3"
                            placeholder="예: AI 에이전트, 의료영상판독, 주식투자"
                        />
                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className="inline-flex justify-center items-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 whitespace-nowrap disabled:opacity-70"
                        >
                            {loading ? (
                                <>
                                    <span>분석 중...</span>
                                    <div className="loader ml-2 border-white"></div>
                                </>
                            ) : (
                                '분석 시작'
                            )}
                        </button>
                    </div>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                {results && (
                    <div className="flex flex-col lg:flex-row h-full">
                        <div className="w-full lg:w-1/3 border-r border-gray-200 p-6 bg-gray-50 max-h-[800px] overflow-y-auto">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">분석된 상위 영상 (Top 20)</h3>
                            <div className="space-y-4">
                                {results.videos.length > 0 ? (
                                    results.videos.map((video, idx) => (
                                        <div key={idx} className="bg-white p-3 rounded-md shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                            <div className="flex gap-3">
                                                <div className="flex-shrink-0 relative">
                                                    <a href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noopener noreferrer">
                                                        <img src={video.thumbnailUrl} alt="Thumbnail" className="w-32 h-20 object-cover rounded" />
                                                        <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
                                                            {formatDuration(video.duration)}
                                                        </div>
                                                    </a>
                                                </div>
                                                <div className="flex flex-col justify-between overflow-hidden">
                                                    <a href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gray-900 leading-tight hover:text-blue-600 line-clamp-2">
                                                        {video.title}
                                                    </a>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        <p className="truncate">{video.channelTitle}</p>
                                                        <p>조회수 {new Intl.NumberFormat('ko-KR').format(video.viewCount)}회 • 급상승: {Math.round(video.trendingScore)}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm">검색된 영상이 없습니다.</p>
                                )}
                            </div>
                        </div>

                        <div className="w-full lg:w-2/3 p-6 max-h-[800px] overflow-y-auto">
                            <div className="flex justify-between items-center mb-4 border-b pb-2">
                                <h3 className="text-lg font-bold text-gray-900">AI 트렌드 리포트</h3>
                                <button onClick={handleCopy} className="text-sm text-blue-600 hover:text-blue-800 focus:outline-none">
                                    {copied ? '복사 완료!' : '복사하기'}
                                </button>
                            </div>
                            <div
                                className="markdown-body"
                                dangerouslySetInnerHTML={{ __html: marked.parse(results.reportMarkdown) }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}