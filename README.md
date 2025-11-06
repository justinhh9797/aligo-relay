# 알리고 API 중계 서버

짐팡 서비스를 위한 고정 IP 중계 서버입니다.

## 🎯 목적

Replit의 동적 IP 문제를 해결하기 위해, 고정 IP를 가진 서버에서 알리고 API를 호출합니다.

## 📋 설치 방법

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env` 파일 생성:
```bash
cp .env.example .env
```

`.env` 파일 수정:
```
ALIGO_API_KEY=실제_API_키
ALIGO_USER_ID=실제_유저_ID
PORT=3000
```

### 3. 서버 실행
```bash
# 개발 모드 (자동 재시작)
npm run dev

# 프로덕션 모드
npm start
```

## 🚀 AWS EC2 배포 가이드

### 1. EC2 인스턴스 생성
1. AWS Console → EC2 → Launch Instance
2. **AMI 선택**: Ubuntu Server 22.04 LTS
3. **인스턴스 타입**: t2.micro (무료 등급)
4. **키 페어**: 새로 생성하거나 기존 것 선택
5. **보안 그룹 설정**:
   - SSH (22) - 내 IP만
   - Custom TCP (3000) - 0.0.0.0/0
6. **Launch!**

### 2. Elastic IP 할당 (고정 IP)
1. EC2 → Elastic IPs → Allocate Elastic IP address
2. 생성된 IP → Actions → Associate Elastic IP address
3. 인스턴스 선택하여 연결
4. **이 IP를 알리고에 등록하세요!**

### 3. 서버 접속 및 설정
```bash
# SSH 접속
ssh -i your-key.pem ubuntu@<Elastic-IP>

# Node.js 설치
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Git 설치
sudo apt-get install -y git

# PM2 설치 (프로세스 관리자)
sudo npm install -g pm2

# 프로젝트 업로드 (방법 1: Git)
git clone <your-repo-url>
cd relay-server

# 또는 (방법 2: 직접 파일 업로드)
# scp -i your-key.pem -r relay-server ubuntu@<Elastic-IP>:~/

# 의존성 설치
npm install

# 환경 변수 설정
nano .env
# (위에서 설정한 내용 입력)

# PM2로 서버 실행
pm2 start server.js --name aligo-relay

# 부팅시 자동 시작 설정
pm2 startup
pm2 save

# 서버 상태 확인
pm2 status
pm2 logs aligo-relay
```

### 4. 방화벽 설정 (Ubuntu)
```bash
sudo ufw allow 22
sudo ufw allow 3000
sudo ufw enable
```

### 5. 테스트
```bash
# 헬스체크
curl http://<Elastic-IP>:3000/health
```

## 🔒 보안 설정

### Nginx 리버스 프록시 (선택사항)
HTTPS를 위해 Nginx 사용:

```bash
sudo apt-get install -y nginx certbot python3-certbot-nginx

# Nginx 설정
sudo nano /etc/nginx/sites-available/relay
```

```nginx
server {
    listen 80;
    server_name <your-domain-or-ip>;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/relay /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 📊 모니터링

### PM2 모니터링
```bash
pm2 monit            # 실시간 모니터링
pm2 logs aligo-relay # 로그 보기
pm2 restart aligo-relay # 재시작
```

## 🔧 트러블슈팅

### 서버가 시작되지 않는 경우
```bash
# 포트 사용 확인
sudo lsof -i :3000

# 로그 확인
pm2 logs aligo-relay --lines 100
```

### 방화벽 문제
```bash
# 보안 그룹 확인 (AWS Console)
# UFW 상태 확인
sudo ufw status
```

## 📞 API 엔드포인트

### 헬스체크
```
GET /health
```

### 카카오톡 발송
```
POST /api/kakao/send
Content-Type: application/json

{
  "receiver_1": "01012345678",
  "tpl_code": "UD_2531",
  "message_1": "메시지 내용",
  ...
}
```

### 발송 결과 조회
```
POST /api/kakao/history
Content-Type: application/json

{
  "mid": "메시지ID",
  "page": "1",
  "limit": "50"
}
```
