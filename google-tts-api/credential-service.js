const express = require('express');
const { GoogleAuth } = require('google-auth-library');

const app = express();
app.use(express.json());

// Path ของ Service Account JSON
const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || '/app/credentials/n8n-tts-sa.json';

// สร้าง Google Auth client
const auth = new GoogleAuth({
  keyFile: keyPath,
  scopes: ['https://www.googleapis.com/auth/cloud-platform'] // scope สำหรับ TTS
});

app.get('/token', async (req, res) => {
  try {
    const client = await auth.getClient();
    const accessTokenResponse = await client.getAccessToken();

    // ส่ง access token กลับ
    res.json({
      access_token: accessTokenResponse.token,
      expires_in: 3600 // 1 ชั่วโมง
    });
  } catch (err) {
    console.error('Error generating access token:', err);
    res.status(500).json({ error: 'Failed to generate token', details: err.message });
  }
});

// ใช้ port จาก env หรือ default 8080
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Credential token server running on port ${PORT}`));
