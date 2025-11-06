# 🚀 중계 서버 배포 가이드 (완벽 단계별)

## 📋 목차
1. [AWS 계정 생성](#1-aws-계정-생성)
2. [EC2 인스턴스 생성](#2-ec2-인스턴스-생성)
3. [고정 IP 할당](#3-고정-ip-할당-elastic-ip)
4. [서버 접속 및 설정](#4-서버-접속-및-설정)
5. [중계 서버 배포](#5-중계-서버-배포)
6. [알리고 설정](#6-알리고-설정)
7. [짐팡 서버 설정](#7-짐팡-서버-설정)
8. [테스트](#8-테스트)

---

## 1. AWS 계정 생성

1. **AWS 웹사이트 접속**: https://aws.amazon.com/ko/
2. **계정 생성** 버튼 클릭
3. **이메일, 비밀번호 입력**
4. **신용카드 등록** (무료 등급 사용 시 요금 청구 안 됨)
5. **휴대폰 인증**

> 💡 **무료 등급**: t2.micro는 첫 12개월 동안 월 750시간 무료 (24시간 사용 가능)

---

## 2. EC2 인스턴스 생성

### 2.1 EC2 대시보드 이동
1. AWS Console 로그인
2. 상단 검색창에 **"EC2"** 입력
3. **EC2 대시보드** 클릭

### 2.2 인스턴스 시작
1. 좌측 메뉴에서 **"인스턴스"** 클릭
2. 우측 상단 **"인스턴스 시작"** 버튼 클릭

### 2.3 설정

#### ① 이름 입력
```
이름: aligo-relay-server
```

#### ② AMI 선택
- **Ubuntu Server 22.04 LTS** 선택
- (무료 사용 가능 표시 확인)

#### ③ 인스턴스 유형
- **t2.micro** 선택 ✅ (무료 등급)
- vCPU: 1개
- 메모리: 1GB

#### ④ 키 페어 생성
1. **"새 키 페어 생성"** 클릭
2. 키 페어 이름: `aligo-relay-key`
3. 키 페어 유형: **RSA**
4. 프라이빗 키 파일 형식: **.pem** (Mac/Linux) 또는 **.ppk** (Windows)
5. **"키 페어 생성"** 클릭
6. ⚠️ **다운로드된 파일을 안전한 곳에 보관!** (재다운로드 불가)

#### ⑤ 네트워크 설정
**"편집"** 클릭 후:

- **방화벽(보안 그룹)** - "보안 그룹 생성" 선택
  - 보안 그룹 이름: `aligo-relay-sg`
  - 설명: `Aligo relay server security group`

**인바운드 보안 그룹 규칙**:

| 유형 | 프로토콜 | 포트 | 소스 | 설명 |
|------|---------|------|------|------|
| SSH | TCP | 22 | 내 IP | SSH 접속용 |
| 사용자 지정 TCP | TCP | 3000 | 0.0.0.0/0 | 중계 서버 API |

#### ⑥ 스토리지 구성
- **8GB gp3** (기본값, 무료 등급)

#### ⑦ 인스턴스 시작
- **"인스턴스 시작"** 버튼 클릭
- ✅ 성공 메시지 확인

---

## 3. 고정 IP 할당 (Elastic IP)

### 3.1 Elastic IP 주소 할당
1. 좌측 메뉴에서 **"네트워크 및 보안" > "탄력적 IP"** 클릭
2. **"탄력적 IP 주소 할당"** 버튼 클릭
3. 기본 설정 그대로 **"할당"** 클릭
4. ✅ IP 주소 할당됨 (예: `54.180.123.456`)

### 3.2 인스턴스에 연결
1. 방금 할당된 IP 주소 선택
2. 상단 **"작업" > "탄력적 IP 주소 연결"** 클릭
3. **인스턴스**: `aligo-relay-server` 선택
4. **프라이빗 IP 주소**: 자동 선택
5. **"연결"** 클릭

### 3.3 ⭐ 중요: 이 IP 기록하기
```
고정 IP: _________________ (예: 54.180.123.456)
```
> 📌 **이 IP를 나중에 알리고에 등록합니다!**

---

## 4. 서버 접속 및 설정

### 4.1 SSH 키 권한 설정 (Mac/Linux)
```bash
chmod 400 ~/Downloads/aligo-relay-key.pem
```

### 4.2 SSH 접속
```bash
ssh -i ~/Downloads/aligo-relay-key.pem ubuntu@<고정-IP>
```

예시:
```bash
ssh -i ~/Downloads/aligo-relay-key.pem ubuntu@54.180.123.456
```

처음 접속 시 "Are you sure you want to continue connecting?" → **yes** 입력

### 4.3 시스템 업데이트
```bash
sudo apt-get update
sudo apt-get upgrade -y
```

### 4.4 Node.js 설치
```bash
# Node.js 20.x 설치
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 버전 확인
node -v    # v20.x.x
npm -v     # 10.x.x
```

### 4.5 Git 설치
```bash
sudo apt-get install -y git
```

### 4.6 PM2 설치 (프로세스 관리자)
```bash
sudo npm install -g pm2
```

---

## 5. 중계 서버 배포

### 5.1 프로젝트 파일 업로드

#### 방법 1: Git 사용 (추천)
```bash
# GitHub에 relay-server 폴더 푸시 후
git clone https://github.com/<your-username>/aligo-relay-server.git
cd aligo-relay-server
```

#### 방법 2: SCP로 직접 전송
**로컬 컴퓨터에서** (새 터미널):
```bash
cd /path/to/jimpang/project
scp -i ~/Downloads/aligo-relay-key.pem -r relay-server ubuntu@54.180.123.456:~/
```

그 후 **서버에서**:
```bash
cd ~/relay-server
```

### 5.2 의존성 설치
```bash
npm install
```

### 5.3 환경 변수 설정
```bash
nano .env
```

다음 내용 입력:
```env
# 알리고 API 인증 정보
ALIGO_API_KEY=실제_알리고_API_키
ALIGO_USER_ID=실제_알리고_유저_ID

# 서버 설정
PORT=3000

# 허용할 도메인 (짐팡 도메인)
ALLOWED_ORIGIN=https://zimpang.com
```

> 💡 **알리고 정보 확인 방법**:
> - 알리고 웹사이트 로그인
> - 설정 > API 정보에서 확인

**저장**: `Ctrl + X` → `Y` → `Enter`

### 5.4 PM2로 서버 실행
```bash
pm2 start server.js --name aligo-relay
```

### 5.5 부팅 시 자동 시작 설정
```bash
pm2 startup
# 출력된 명령어를 복사해서 실행 (sudo로 시작하는 명령어)

pm2 save
```

### 5.6 상태 확인
```bash
pm2 status
pm2 logs aligo-relay
```

출력 예시:
```
┌────┬────────────────┬─────────┬─────────┬──────────┐
│ id │ name           │ status  │ restart │ uptime   │
├────┼────────────────┼─────────┼─────────┼──────────┤
│ 0  │ aligo-relay    │ online  │ 0       │ 5s       │
└────┴────────────────┴─────────┴─────────┴──────────┘
```

---

## 6. 알리고 설정

### 6.1 알리고 웹사이트 로그인
https://smartsms.aligo.in/

### 6.2 IP 화이트리스트 등록
1. **설정 > 발송 서버 IP 등록**
2. **고정 IP 추가**: `54.180.123.456` (3단계에서 기록한 IP)
3. **저장**

✅ 이제 이 IP는 영구적으로 고정되어 알리고 API를 호출할 수 있습니다!

---

## 7. 짐팡 서버 설정

### 7.1 Replit Secrets 추가
1. Replit 프로젝트 열기
2. 좌측 **"Tools" > "Secrets"** 클릭
3. 새 Secret 추가:

```
Key: RELAY_SERVER_URL
Value: http://54.180.123.456:3000
```

> ⚠️ **주의**: `http://`로 시작 (https 아님)
> 포트 번호 `:3000` 포함

### 7.2 배포 환경 변수 설정
1. Replit **"Deployments"** 탭
2. **"Environment variables"** 클릭
3. 위와 동일하게 `RELAY_SERVER_URL` 추가

---

## 8. 테스트

### 8.1 중계 서버 헬스체크
**브라우저에서** 또는 **curl로**:
```bash
curl http://54.180.123.456:3000/health
```

응답:
```json
{
  "status": "ok",
  "message": "Aligo Relay Server is running",
  "timestamp": "2025-11-05T..."
}
```

### 8.2 짐팡 서버에서 예약 테스트
1. 짐팡 웹사이트에서 테스트 예약 생성
2. 카카오톡이 정상 발송되는지 확인
3. 로그 확인:

**중계 서버 로그**:
```bash
pm2 logs aligo-relay
```

**짐팡 서버 로그**:
Replit Console에서 확인

---

## 🎉 완료!

이제 짐팡 서버는 중계 서버를 통해 알리고 API를 호출합니다:

```
[짐팡 Replit]  →  [중계서버 EC2]  →  [알리고 API]
 (IP 계속 변경)     (IP 고정됨)      (IP 제한 있음)
```

---

## 🔧 유지보수

### 중계 서버 재시작
```bash
pm2 restart aligo-relay
```

### 로그 보기
```bash
pm2 logs aligo-relay --lines 100
```

### 중계 서버 중지
```bash
pm2 stop aligo-relay
```

### 중계 서버 삭제
```bash
pm2 delete aligo-relay
```

---

## 💰 비용

- **EC2 t2.micro**: 첫 12개월 무료, 이후 월 약 $8 (₩10,000)
- **Elastic IP**: 인스턴스가 실행 중이면 무료
- **트래픽**: 월 15GB까지 무료 (충분함)

**총 예상 비용**: 첫 12개월 무료, 이후 월 ₩10,000

---

## ❓ 문제 해결

### 카카오톡이 안 보내지는 경우
1. 중계 서버 상태 확인: `pm2 status`
2. 중계 서버 로그 확인: `pm2 logs aligo-relay`
3. 고정 IP가 알리고에 등록되어 있는지 확인
4. 짐팡 서버 환경 변수 `RELAY_SERVER_URL` 확인

### SSH 접속 안 되는 경우
1. 키 파일 권한 확인: `chmod 400 aligo-relay-key.pem`
2. 보안 그룹에서 내 IP가 허용되어 있는지 확인
3. Elastic IP가 제대로 연결되어 있는지 확인

### 중계 서버가 시작 안 되는 경우
```bash
# .env 파일 확인
cat .env

# 포트 사용 확인
sudo lsof -i :3000

# 수동 실행으로 에러 확인
node server.js
```
