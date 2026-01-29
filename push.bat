@echo off
echo ========================================
echo GitHub 푸시 스크립트
echo ========================================
echo.
set /p TOKEN="GitHub 토큰을 붙여넣으세요 (ghp_...): "
echo.
echo 푸시 중...
"C:\Program Files\Git\cmd\git.exe" remote set-url origin https://%TOKEN%@github.com/uricle0929-afk/chatbot_1650.git
"C:\Program Files\Git\cmd\git.exe" push -u origin main
echo.
echo ========================================
echo 완료! Vercel에서 자동 배포가 시작됩니다.
echo ========================================
pause
