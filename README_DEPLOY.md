# Render.com 배포 가이드 (초간단)

## 🚀 3단계로 끝내기

### 1단계: GitHub에 업로드 (3분)

1. **GitHub 로그인**: https://github.com
2. **New repository** 클릭
   - Repository name: `aligo-relay`
   - Public 선택
   - **Create repository** 클릭

3. **파일 업로드**:
   - **uploading an existing file** 링크 클릭
   - relay-server 폴더 안의 모든 파일 드래그 앤 드롭:
     * package.json
     * server.js
     * render.yaml
     * .gitignore
   - **Commit changes** 클릭

### 2단계: Render 배포 (2분)

1. **Render 대시보드**: https://dashboard.render.com
2. **New +** 버튼 → **Web Service** 클릭
3. **Connect a repository** → GitHub 연동
4. 방금 만든 `aligo-relay` 저장소 선택
5. **Connect** 클릭

### 3단계: 환경변수 설정 (1분)

**Environment Variables** 섹션에서 추가:
- `ALIGO_API_KEY`: 알리고 API 키 입력
- `ALIGO_USER_ID`: 알리고 유저 ID 입력

**Create Web Service** 클릭!

---

## ✅ 배포 완료 후

**고정 URL**이 나옵니다:
```
https://aligo-relay-xxxx.onrender.com
```

이 URL을 복사하세요! (이게 고정 주소입니다)

---

## 🔧 알리고 설정

1. 알리고 웹사이트 로그인
2. **터미널에서 IP 확인**:
   ```bash
   nslookup aligo-relay-xxxx.onrender.com
   ```
   나오는 IP를 알리고에 등록

---

## 🎯 짐팡 서버 설정

Replit Secrets에 추가:
```
RELAY_SERVER_URL=https://aligo-relay-xxxx.onrender.com
```

끝!
