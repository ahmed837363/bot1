# OAuth Callback Server

Simple Node.js Express server that handles Salla OAuth callbacks.

## Local Development

```bash
cd oauth-server
npm install
npm run dev
```

Server runs on `http://localhost:3000`

## Deploy to Vercel (Recommended)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts
4. Your URL will be something like: `https://your-project.vercel.app`

## Endpoints

- `GET /` - Health check
- `GET /oauth/callback?code=...&state=...` - Salla OAuth redirect
- `GET /oauth/code/:state` - Desktop app polls this to get the code

## Register in Salla

Add this as redirect URI in Salla Partner Portal:
- Local: `http://localhost:3000/oauth/callback`
- Production: `https://your-project.vercel.app/oauth/callback`
