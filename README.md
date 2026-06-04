# YouTube Trend Research Agent (Next.js + NextAuth)

YouTube Data API와 Gemini API를 활용하여 특정 키워드의 유튜브 트렌드를 분석하고 Markdown 리포트를 자동 생성해주는 도구입니다. Next.js 기반으로 구축되었으며, Google 소셜 로그인을 통해 인증된 사용자만 이용할 수 있습니다.

## 🚀 실행 방법

### 1. 구글 클라우드 콘솔 설정 (OAuth)
1. [Google Cloud Console](https://console.cloud.google.com/)에 접속하여 프로젝트를 생성합니다.
2. "API 및 서비스" -> "사용자 인증 정보"로 이동합니다.
3. "사용자 인증 정보 만들기" -> "OAuth 클라이언트 ID"를 선택합니다.
4. 애플리케이션 유형을 "웹 애플리케이션"으로 설정합니다.
5. **승인된 리디렉션 URI**에 다음 주소를 추가합니다.
   - 로컬 개발용: `http://localhost:3000/api/auth/callback/google`
   - 배포용: `https://[도메인]/api/auth/callback/google`
6. 클라이언트 ID와 클라이언트 보안 비밀번호(Secret)를 복사합니다.

### 2. 환경 변수 설정
프로젝트 루트 디렉토리에 있는 `.env.example` 파일을 복사하여 `.env` 파일을 생성합니다.

```bash
cp .env.example .env
```

`.env` 파일을 열고 본인의 키들을 입력합니다.
```env
YOUTUBE_API_KEY=당신의_유튜브_API_키
GEMINI_API_KEY=당신의_제미나이_API_키
GOOGLE_CLIENT_ID=발급받은_구글_클라이언트_ID
GOOGLE_CLIENT_SECRET=발급받은_구글_시크릿
NEXTAUTH_SECRET=임의의_난수_문자열
NEXTAUTH_URL=http://localhost:3000
```
*(참고: `NEXTAUTH_SECRET`은 리눅스의 경우 `openssl rand -base64 32` 명령어로 쉽게 생성할 수 있습니다.)*

### 3. 패키지 설치
```bash
npm install
```

### 4. 웹 앱 실행하기 (Next.js)
```bash
npm run dev
```
- 브라우저에서 `http://localhost:3000` 에 접속합니다.
- 구글 로그인을 진행해야 분석 기능을 사용할 수 있습니다.

---
Vercel 배포 시, Vercel Environment Variables 탭에서 위 환경 변수들을 모두 설정해주면 됩니다. (단, `NEXTAUTH_URL`은 배포된 도메인으로 설정해야 합니다.)
