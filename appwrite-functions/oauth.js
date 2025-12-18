import { Client, Databases } from 'node-appwrite';

export default async ({ req, res, log, error }) => {
  try {
    const client = new Client()
      .setEndpoint(process.env.APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1')
      .setProject(process.env.APPWRITE_PROJECT_ID || '693a82020031caca9127')
      .setKey(process.env.APPWRITE_API_KEY);

    const databases = new Databases(client);
    const dbId = process.env.APPWRITE_DATABASE_ID;
    const collectionId = 'oauth_sessions';

    // Get state and code from query parameters
    const state = req.query.state;
    const code = req.query.code;
    const oauthError = req.query.error;
    const errorDescription = req.query.error_description;
    
    // Check if this is a callback (has code or error from Salla)
    const isCallback = code || oauthError;

    // ===== CODE RETRIEVAL (web/desktop app polls this) =====
    if (req.query.action === 'get' && state) {
      try {
        const doc = await databases.getDocument(dbId, collectionId, state);
        
        if (!doc) {
          return res.json({ error: 'OAuth session not found' }, 404);
        }

        // Check if expired
        const expiresAt = new Date(doc.expires_at);
        if (expiresAt < new Date()) {
          await databases.deleteDocument(dbId, collectionId, state).catch(() => {});
          return res.json({ error: 'OAuth session expired' }, 410);
        }

        // Delete after retrieval so it can't be reused
        await databases.deleteDocument(dbId, collectionId, state).catch(() => {});

        return res.json({
          code: doc.code,
          state: doc.state,
          platform: doc.platform,
        });
      } catch (err) {
        log('Error retrieving OAuth code: ' + err.message);
        return res.json({ error: 'Failed to retrieve OAuth code' }, 500);
      }
    }

    // ===== OAUTH CALLBACK (Salla redirects here) =====
    if (isCallback && state) {
      if (oauthError) {
        return res.send(
          `<!DOCTYPE html>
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
              <code>${errorDescription || oauthError || 'unknown_error'}</code>
              <p style="direction: rtl;">فشل التفويض. الرجاء العودة للتطبيق والمحاولة مرة أخرى.</p>
            </div>
            <script>setTimeout(() => window.close(), 3000);</script>
          </body>
          </html>`,
          200,
          { 'Content-Type': 'text/html; charset=utf-8' }
        );
      }

      if (!code) {
        return res.send('Missing authorization code', 400);
      }

      // Store the code with expiry (10 minutes)
      const expiryTime = Date.now() + 10 * 60 * 1000;
      try {
        await databases.createDocument(
          dbId,
          collectionId,
          state,
          {
            code,
            state,
            platform: 'salla',
            created_at: new Date().toISOString(),
            expires_at: new Date(expiryTime).toISOString(),
          }
        );
      } catch (dbErr) {
        log('Warning: Could not store OAuth code: ' + dbErr.message);
        // Continue anyway - function is working even if storage fails
      }

      // Return success page
      return res.send(
        `<!DOCTYPE html>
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
        </html>`,
        200,
        { 'Content-Type': 'text/html; charset=utf-8' }
      );
    }

    // If no callback or polling request, return 400
    return res.send('Invalid request', 400);
  } catch (err) {
    error('Unexpected error: ' + err.message);
    return res.send(
      `<!DOCTYPE html>
      <html>
      <head><title>Error</title></head>
      <body><h1>Error</h1><p>${err.message}</p></body>
      </html>`,
      500
    );
  }
};
