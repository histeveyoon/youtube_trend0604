# YouTube Trend Research Agent (CLI & Web UI)

YouTube Data API와 Gemini API를 활용하여 특정 키워드의 유튜브 트렌드를 분석하고 Markdown 리포트를 자동 생성해주는 도구입니다. CLI 방식과 웹 UI 방식 모두 지원합니다.

## 🚀 실행 방법

### 1. 환경 변수 설정
프로젝트 루트 디렉토리에 있는 `.env.example` 파일을 복사하여 `.env` 파일을 생성합니다.

```bash
cp .env.example .env
```

`.env` 파일을 열고 본인의 API 키를 입력합니다.
```env
YOUTUBE_API_KEY=당신의_유튜브_API_키
GEMINI_API_KEY=당신의_제미나이_API_키
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 웹 UI로 실행하기 (추천)
브라우저 화면에서 키워드를 입력하고 분석 결과를 깔끔하게 보고 싶다면 웹 서버를 실행하세요.

```bash
npm run serve
```
- 서버가 실행되면 브라우저에서 `http://localhost:3000` 에 접속합니다.
- 화면에서 키워드를 입력하고 "분석 시작"을 누르면 로딩 후 리포트와 영상 목록이 표시됩니다.

### 4. CLI(터미널)로 실행하기
기존처럼 터미널 환경에서 마크다운 파일만 생성하고 싶다면 아래 명령어를 사용합니다.

```bash
npm run start -- analyze -k "AI 에이전트"
```
*(주의: `npm run start --` 뒤에 띄어쓰기를 꼭 넣어주세요.)*

분석이 완료되면 프로젝트 폴더 내에 `trend_report_AI_에이전트_YYYY-MM-DD.md` 형태의 파일이 저장됩니다.
