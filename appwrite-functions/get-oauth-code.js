import { Client, Databases } from 'node-appwrite';

export default async ({ req, res, log, error }) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

  const databases = new Databases(client);

  try {
    const state = req.query.state;

    if (!state) {
      return res.send({ error: 'Missing state parameter' }, 400);
    }

    // Retrieve the OAuth code using state as document ID
    const doc = await databases.getDocument(
      process.env.APPWRITE_DATABASE_ID,
      'oauth_sessions',
      state
    );

    if (!doc) {
      return res.send({ error: 'OAuth session not found' }, 404);
    }

    // Check if expired
    const expiresAt = new Date(doc.expires_at);
    if (expiresAt < new Date()) {
      return res.send({ error: 'OAuth session expired' }, 410);
    }

    return res.json({
      code: doc.code,
      state: doc.state,
      platform: doc.platform,
    });
  } catch (err) {
    log('Error retrieving OAuth code: ' + err.message);
    return res.send({ error: 'Failed to retrieve OAuth code' }, 500);
  }
};
