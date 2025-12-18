import { Client, Databases, Query } from 'node-appwrite';

export default async ({ req, res, log, error }) => {
  // Initialize Appwrite
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

  const databases = new Databases(client);

  try {
    const code = req.query.code;
    const state = req.query.state;
    const err = req.query.error;
    const error_description = req.query.error_description;

    // If there's an error, return error page
    if (err) {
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
            <code>${error_description || err || 'unknown_error'}</code>
            <p style="direction: rtl;">فشل التفويض. الرجاء العودة للتطبيق والمحاولة مرة أخرى.</p>
          </div>
          <script>setTimeout(() => window.close(), 3000);</script>
        </body>
        </html>`,
        200,
        { 'Content-Type': 'text/html; charset=utf-8' }
      );
    }

    // Store the OAuth code temporarily (expires in 10 minutes)
    if (code && state) {
      const expiryTime = Date.now() + 10 * 60 * 1000; // 10 minutes from now

      try {
        // Try to create a new document in the oauth_sessions collection
        await databases.createDocument(
          process.env.APPWRITE_DATABASE_ID,
          'oauth_sessions',
          state, // Use state as document ID for easy retrieval
          {
            code,
            state,
            platform: 'salla',
            created_at: new Date().toISOString(),
            expires_at: new Date(expiryTime).toISOString(),
          }
        );
      } catch (dbErr) {
        log('Error storing OAuth code: ' + dbErr.message);
        // Continue anyway - we'll try to return success to the browser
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

    // If we get here without code or error, return 400
    return res.send(
      { error: 'Missing code or error parameter' },
      400
    );
  } catch (err) {
    error('Unexpected error: ' + err.message);
    return res.send(
      { error: 'Internal server error' },
      500
    );
  }
};
