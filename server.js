require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS 설정 (짐팡 서버에서만 접근 허용)
const allowedOrigins = [
  'https://zimpang.com',
  'http://localhost:5000',
  process.env.ALLOWED_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    // origin이 없으면 (같은 서버에서 호출) 허용
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Not allowed'));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 헬스체크
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Aligo Relay Server is running',
    timestamp: new Date().toISOString()
  });
});

// 카카오톡 알림톡 발송
app.post('/api/kakao/send', async (req, res) => {
  try {
    console.log('[중계서버] 카카오톡 발송 요청 받음:', {
      receiver: req.body.receiver_1,
      template: req.body.tpl_code
    });

    // 알리고 API 호출
    const response = await axios.post(
      'https://kakaoapi.aligo.in/akv10/alimtalk/send/',
      new URLSearchParams({
        ...req.body,
        apikey: process.env.ALIGO_API_KEY,
        userid: process.env.ALIGO_USER_ID
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      }
    );

    console.log('[중계서버] 알리고 응답:', response.data);
    res.json(response.data);

  } catch (error) {
    console.error('[중계서버] 카카오톡 발송 오류:', error.message);
    res.status(500).json({ 
      error: '카카오톡 발송 실패',
      message: error.message 
    });
  }
});

// 카카오톡 발송 결과 조회
app.post('/api/kakao/history', async (req, res) => {
  try {
    console.log('[중계서버] 카카오톡 결과 조회 요청:', req.body);

    const response = await axios.post(
      'https://kakaoapi.aligo.in/akv10/history/detail/',
      new URLSearchParams({
        ...req.body,
        apikey: process.env.ALIGO_API_KEY,
        userid: process.env.ALIGO_USER_ID
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      }
    );

    console.log('[중계서버] 조회 결과:', response.data);
    res.json(response.data);

  } catch (error) {
    console.error('[중계서버] 결과 조회 오류:', error.message);
    res.status(500).json({ 
      error: '결과 조회 실패',
      message: error.message 
    });
  }
});

// 서버 시작
app.listen(PORT, '0.0.0.0', () => {
  console.log(`=================================`);
  console.log(`🚀 알리고 중계 서버 시작됨`);
  console.log(`📍 포트: ${PORT}`);
  console.log(`🔐 알리고 User ID: ${process.env.ALIGO_USER_ID || '미설정'}`);
  console.log(`✅ 허용된 도메인: ${allowedOrigins.join(', ')}`);
  console.log(`=================================`);
});
