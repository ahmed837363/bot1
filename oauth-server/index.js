import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage for OAuth codes (expires automatically after 10 minutes)
const oauthCodes = new Map();

// Clean up expired codes every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of oauthCodes.entries()) {
    if (value.expiresAt < now) {
      oauthCodes.delete(key);
    }
  }
}, 60000);

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.send('OAuth Callback Server is running ✅');
});

// OAuth callback endpoint (receives redirect from Salla)
app.get('/oauth/callback', (req, res) => {
  const { code, state, error, error_description } = req.query;

  if (error) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Authorization Failed</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-align: center;
          }
          .container {
            background: white;
            padding: 40px;
            border-radius: 16px;
            color: #333;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 520px;
          }
          h1 { color: #dc3545; }
          p { color: #666; }
          code { display: block; background: #f6f8fa; padding: 10px 12px; border-radius: 8px; color: #111; text-align: left; overflow-wrap: anywhere; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>⚠️ Authorization Failed</h1>
          <p>Please return to the app to try again.</p>
          <code>${error_description || error || 'unknown_error'}</code>
          <p style="direction: rtl;">فشل التفويض. الرجاء العودة للتطبيق والمحاولة مرة أخرى.</p>
        </div>
        <script>setTimeout(() => window.close(), 3000);</script>
      </body>
      </html>
    `);
  }

  if (!code || !state) {
    return res.status(400).send('Missing code or state parameter');
  }

  // Store the code with expiry (10 minutes)
  const expiresAt = Date.now() + 10 * 60 * 1000;
  oauthCodes.set(state, {
    code,
    state,
    platform: 'salla',
    createdAt: new Date().toISOString(),
    expiresAt,
  });

  // Return success page
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Authorization Complete</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 16px;
          color: #333;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 { color: #28a745; }
        p { color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>✅ Authorization Successful!</h1>
        <p>You can close this window and return to the app.</p>
        <p style="direction: rtl;">تم التفويض بنجاح! يمكنك إغلاق هذه النافذة والعودة للتطبيق.</p>
      </div>
      <script>setTimeout(() => window.close(), 3000);</script>
    </body>
    </html>
  `);
});

// Get OAuth code endpoint (desktop app polls this)
app.get('/oauth/code/:state', (req, res) => {
  const { state } = req.params;

  const oauthData = oauthCodes.get(state);

  if (!oauthData) {
    return res.status(404).json({ error: 'OAuth session not found' });
  }

  if (oauthData.expiresAt < Date.now()) {
    oauthCodes.delete(state);
    return res.status(410).json({ error: 'OAuth session expired' });
  }

  // Don't delete yet - let it expire naturally or after first retrieval
  oauthCodes.delete(state);

  return res.json({
    code: oauthData.code,
    state: oauthData.state,
    platform: oauthData.platform,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 OAuth Callback Server running on http://localhost:${PORT}`);
  console.log(`📍 Callback endpoint: http://localhost:${PORT}/oauth/callback`);
  console.log(`📡 Code retrieval: http://localhost:${PORT}/oauth/code/:state`);
});
