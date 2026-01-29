# 뉴스 요약 챗봇

키워드로 구글 뉴스 10건을 검색하고, **Gemini API**로 요약·대화하는 챗봇입니다.

## 🚀 빠른 배포 (Vercel)

### 1단계: 프로젝트 푸시
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### 2단계: Vercel 배포
1. [Vercel](https://vercel.com)에 로그인
2. **New Project** 클릭
3. Git 저장소 선택 (또는 폴더 업로드)
4. **Framework Preset**: 그대로 두기 (자동 감지)
5. **Root Directory**: `.` (기본값)
6. **Deploy** 클릭

### 3단계: 환경 변수 설정 ⚠️ 필수
배포 후 반드시 설정해야 합니다:
1. Vercel 프로젝트 → **Settings** → **Environment Variables**
2. 변수 추가:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: [Google AI Studio](https://aistudio.google.com/apikey)에서 발급한 API 키
   - **Environment**: Production, Preview, Development 모두 체크
3. **Save** 후 **Deployments** → 최신 배포 → **⋯** → **Redeploy**

완료! 배포된 URL로 접속하면 챗봇이 동작합니다.

---

## Vercel 웹 배포 (상세)

### 1. 저장소 연결

- [Vercel](https://vercel.com)에 로그인 후 **Add New → Project**
- 이 프로젝트(Git 저장소 또는 업로드) 선택

### 2. 환경 변수 설정 (필수)

**API 키는 반드시 Vercel 환경 변수로만 넣고, 코드에는 절대 넣지 마세요.**

1. Vercel 프로젝트 → **Settings** → **Environment Variables**
2. 변수 추가:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: (Google AI Studio에서 발급한 Gemini API 키)
   - **Environment**: Production, Preview, Development 모두 체크 권장

3. **Save** 후 재배포(Deployments → … → Redeploy)

### 3. Gemini API 키 발급

- [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키 발급
- **주의**: API 키를 채팅, 코드, 공개 저장소에 올리지 마세요. 유출 시 AI Studio에서 해당 키를 **삭제·재발급**하세요.

---

## 로컬에서 실행

- **정적만**: `npx serve .` 또는 Live Server로 `index.html` 열기  
  → 요약·대화는 **Vercel API가 없으면** 동작하지 않으며, API 실패 시 클라이언트 요약/간단 답변으로 대체됩니다.
- **API 포함**: Vercel CLI로 로컬 실행 시 환경 변수 사용 가능:
  ```bash
  npm i -g vercel
  vercel dev
  ```
  로컬에서도 **Environment Variables**에 `GEMINI_API_KEY`를 넣어 두거나, `.env.local`에 `GEMINI_API_KEY=...` 로 설정하세요.

---

## 동작 방식

| 기능 | 설명 |
|------|------|
| 뉴스 검색 | 브라우저에서 Google News RSS + CORS 프록시로 10건 수집 |
| **요약** | 수집한 뉴스를 **Vercel 서버리스 `/api/summarize`** 로 보내고, 서버에서 **Gemini API**로 한 줄 요약 생성 (API 키는 서버 환경 변수만 사용) |
| **대화** | 사용자 질문 + 수집 뉴스 내용을 **Vercel `/api/chat`** 로 보내고, 서버에서 **Gemini API**로 답변 생성 |
| 저장 | 키워드·뉴스 목록은 브라우저 **localStorage**에만 저장 |

- API 키는 **서버(환경 변수)** 에만 있고, 클라이언트 코드·번들에는 포함되지 않습니다.

---

## 파일 구성

| 파일/폴더 | 설명 |
|-----------|------|
| **index.html** | 프론트엔드 (검색, 요약 표시, 대화 입력) |
| **api/summarize.js** | Vercel 서버리스: Gemini로 뉴스 요약 (환경 변수 `GEMINI_API_KEY` 사용) |
| **api/chat.js** | Vercel 서버리스: 수집 뉴스 기준 Gemini 대화 |
| **vercel.json** | Vercel 설정 |

---

## 참고

- 뉴스 수집은 Google News RSS + 공개 CORS 프록시를 사용하므로, 프록시 불안정 시 검색이 실패할 수 있습니다.
- **API 키를 한 번이라도 채팅·코드·공개 장소에 올렸다면** Google AI Studio에서 해당 키를 삭제하고 새 키를 발급해 사용하세요.
