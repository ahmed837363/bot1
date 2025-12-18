# Appwrite Deployment: Quick Start (Your Credentials)

## Your Salla Credentials (Save these securely)
```
Client ID:     a528b4f5-ed26-4a09-8aba-036938afa894
Client Secret: 148151133bbcfab7589a35da9e69158ff4a18cbdc0212627165b22226bbc6614
```

---

## Step 1: Create `salla_stores` Collection in Appwrite

1. Go to **Appwrite Console** → **Databases** → **chatbot_db**
2. Click **Create Collection**
3. **Collection ID:** `salla_stores`
4. Click **Create**

Add these attributes:

| Attribute Name | Type | Required | Notes |
|---|---|---|---|
| `merchantId` | Integer | ✅ | Salla merchant ID |
| `clientId` | String | ❌ | Your internal client ID |
| `accessToken` | String | ✅ | OAuth bearer token |
| `refreshToken` | String | ❌ | Token refresh value |
| `expiresAt` | Integer | ❌ | Unix timestamp |
| `scope` | String | ❌ | OAuth scopes |
| `createdAt` | String | ✅ | ISO datetime |
| `updatedAt` | String | ✅ | ISO datetime |

---

## Step 2: Deploy Functions to Appwrite

### Function 1: `salla-app-events`
1. Go to **Functions** → **Create Function**
2. **Function ID:** `salla-app-events`
3. **Runtime:** Node.js 18 (or 22)
4. **Execute Access:** `Any`
5. Upload file: `functions/salla-app-events/salla-app-events.tar.gz`

**Set these env vars:**
```
APPWRITE_DATABASE_ID=chatbot_db
APPWRITE_SALLA_STORES_COLLECTION_ID=salla_stores
APPWRITE_API_KEY=<your-appwrite-api-key>
SALLA_WEBHOOK_SECRET=<leave-empty-for-now>
SALLA_AUTO_REGISTER_WEBHOOKS=false
```

---

### Function 2: `salla-oauth-start`
1. Go to **Functions** → **Create Function**
2. **Function ID:** `salla-oauth-start`
3. **Runtime:** Node.js 18
4. **Execute Access:** `Any`
5. Upload file: `functions/salla-oauth-start/salla-oauth-start.tar.gz`

**Set these env vars:**
```
SALLA_CLIENT_ID=a528b4f5-ed26-4a09-8aba-036938afa894
SALLA_OAUTH_REDIRECT_URI=https://<your-appwrite-cloud-url>/v1/functions/<salla-oauth-callback-id>/executions
SALLA_OAUTH_SCOPE=webhooks.read_write orders.read products.read offline_access
```

**Note:** Don't have `<salla-oauth-callback-id>` yet? Deploy that function first, then come back and update this env var.

---

### Function 3: `salla-oauth-callback`
1. Go to **Functions** → **Create Function**
2. **Function ID:** `salla-oauth-callback`
3. **Runtime:** Node.js 18
4. **Execute Access:** `Any`
5. Upload file: `functions/salla-oauth-callback/salla-oauth-callback.tar.gz`

**Set these env vars:**
```
APPWRITE_FUNCTION_PROJECT_ID=<your-project-id>
APPWRITE_API_KEY=<your-appwrite-api-key>
APPWRITE_DATABASE_ID=chatbot_db
APPWRITE_SALLA_STORES_COLLECTION_ID=salla_stores
SALLA_CLIENT_ID=a528b4f5-ed26-4a09-8aba-036938afa894
SALLA_CLIENT_SECRET=148151133bbcfab7589a35da9e69158ff4a18cbdc0212627165b22226bbc6614
SALLA_OAUTH_REDIRECT_URI=https://<your-appwrite-cloud-url>/v1/functions/<salla-oauth-callback-id>/executions
```

**Where to find these values:**
- `<your-appwrite-cloud-url>` → Appwrite Console top URL (e.g., `https://cloud.appwrite.io`)
- `<your-project-id>` → Settings → Project ID
- `<your-appwrite-api-key>` → Settings → API Keys (create one if needed)
- `<salla-oauth-callback-id>` → After deploying this function, copy from the URL or function settings

---

## Step 3: Update Salla Partners Portal

1. Go to https://salla.partners/ → **My Apps** → Your App
2. Find **Webhooks/Notifications** section
3. Set **App Events Webhook URL** to:
   ```
   https://<your-appwrite-cloud-url>/v1/functions/salla-app-events/executions
   ```
4. Set **Store Events Webhook URL** to:
   ```
   https://<your-appwrite-cloud-url>/v1/functions/stock-webhook/executions
   ```
5. Select events: `order.created`, `order.updated`, `product.updated`
6. Click **Save**

---

## Step 4: Test OAuth Flow

1. In Appwrite, go to **salla-oauth-start** function
2. Click **Execute** (in the console or test tab)
3. You should be redirected to Salla login
4. Log in and approve the app
5. You should see "Installation completed" message
6. Check Appwrite → `salla_stores` collection — should have a new document with your access token ✅

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| "Invalid redirect URI" | Make sure `SALLA_OAUTH_REDIRECT_URI` exactly matches what you set in Salla Partner Portal (case-sensitive, trailing slash matters) |
| Callback returns 404 | Deploy `salla-oauth-callback` first and use the correct function ID in the URL |
| Token not saving | Check that `APPWRITE_API_KEY` is valid and `salla_stores` collection exists with correct attributes |
| "Method not allowed" | Make sure function **Execute Access** is set to `Any` (not restricted) |

---

**Next:** Let me know when functions are deployed and I'll help you test the full flow!
