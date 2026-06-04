import './globals.css';
import Providers from '../components/Providers';

export const metadata = {
    title: 'YouTube 트렌드 분석기',
    description: 'AI 기반 YouTube 콘텐츠 트렌드 분석',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ko">
            <body className="bg-gray-100 min-h-screen font-sans">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}