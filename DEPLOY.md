# Vercel 배포 가이드

## 📋 배포 전 체크리스트

- [ ] `index.html` 파일이 프로젝트 루트에 있음
- [ ] `api/summarize.js`, `api/chat.js` 파일이 있음
- [ ] `vercel.json`, `package.json` 파일이 있음
- [ ] Google AI Studio에서 Gemini API 키 발급 완료
- [ ] Git 저장소 준비 완료 (또는 폴더 직접 업로드 준비)

---

## 🚀 Vercel 배포 방법

### 방법 1: Git 저장소 연결 (권장)

1. **Git 저장소 생성 및 푸시**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Vercel에서 배포**
   - [Vercel 대시보드](https://vercel.com/new) 접속
   - **Import Git Repository** 선택
   - GitHub 저장소 선택
   - **Framework Preset**: 자동 감지 (그대로 두기)
   - **Root Directory**: `.` (기본값)
   - **Build Settings**: 자동 (수정 불필요)
   - **Deploy** 클릭

### 방법 2: 폴더 직접 업로드

1. **Vercel 대시보드** → **Add New** → **Project**
2. **Browse** 클릭하여 `Chatbot` 폴더 선택
3. **Framework Preset**: Other 또는 자동
4. **Deploy** 클릭

---

## ⚙️ 환경 변수 설정 (필수)

배포 후 반드시 API 키를 설정해야 요약·대화 기능이 동작합니다.

1. **Vercel 프로젝트** → **Settings** → **Environment Variables**

2. **새 환경 변수 추가**
   - **Name**: `GEMINI_API_KEY`
   - **Value**: `AIzaSy...` (Google AI Studio에서 발급한 키)
   - **Environment**: 
     - ✅ Production
     - ✅ Preview
     - ✅ Development (로컬 테스트 시)

3. **Save** 클릭

4. **재배포**
   - **Deployments** 탭
   - 최신 배포 선택
   - **⋯** (점 3개) 메뉴
   - **Redeploy** 클릭
   - ✅ **Use existing Build Cache** 체크 해제
   - **Redeploy** 확인

---

## ✅ 배포 확인

배포 완료 후:
1. Vercel이 제공한 URL 접속 (예: `https://your-project.vercel.app`)
2. 키워드 검색 테스트 (예: "인공지능")
3. 뉴스 수집 → 요약 생성 확인
4. 수집된 뉴스에 대해 질문 (예: "1번 뉴스 요약")

---

## 🔧 문제 해결

### 404 오류
- **원인**: `vercel.json` 설정 오류 또는 `index.html` 위치 문제
- **해결**: `index.html`이 프로젝트 루트에 있는지 확인

### API 오류 (요약/대화 실패)
- **원인**: `GEMINI_API_KEY` 환경 변수 미설정
- **해결**:
  1. Settings → Environment Variables에서 `GEMINI_API_KEY` 확인
  2. 값이 올바른지 확인 (Google AI Studio에서 재발급 가능)
  3. 재배포 (Redeploy) 필수

### CORS 오류
- **원인**: Google News RSS 프록시(allorigins.win) 불안정
- **해결**: 잠시 후 다시 시도 (일시적 문제)

### API 키 유출 주의
- ⚠️ **절대 코드에 API 키를 직접 넣지 마세요**
- ⚠️ API 키를 공개 저장소에 올리지 마세요
- ⚠️ 키가 유출되었다면 Google AI Studio에서 즉시 삭제 후 재발급

---

## 🔄 업데이트 배포

코드 수정 후:
```bash
git add .
git commit -m "Update message"
git push
```
Vercel이 자동으로 재배포합니다.

---

## 📞 추가 도움

- [Vercel 공식 문서](https://vercel.com/docs)
- [Google Gemini API 문서](https://ai.google.dev/gemini-api/docs)
