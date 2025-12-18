# Complete Salla Integration Checklist & Deployment Guide

## What You Have Ready

**Code & Functions (all written):**
- ✅ `functions/chatbot` — Gemini AI chatbot
- ✅ `functions/widget` — Embeddable JS widget
- ✅ `functions/crawler` — Web scraper for products
- ✅ `functions/scheduled-crawler` — Daily auto-sync
- ✅ `functions/stock-webhook` — Real-time stock updates
- ✅ `functions/onboard` — Auto-provisioning (creates clients)
- ✅ `functions/salla-app-events` — Receives OAuth tokens
- ✅ `functions/salla-oauth-start` — Redirects to Salla login (packaged)
- ✅ `functions/salla-oauth-callback` — Exchanges code for tokens (packaged)

**Archives ready for Appwrite upload:**
- `functions/salla-app-events/salla-app-events.tar.gz`
- `functions/salla-oauth-start/salla-oauth-start.tar.gz`
- `functions/salla-oauth-callback/salla-oauth-callback.tar.gz`

---

## Step-by-Step Deployment

### Phase 1: Salla Partner Setup

#### 1.1 Create Partner App
1. Go to https://salla.partners/ → **My Apps**
2. Click **Create App**
3. Fill in:
   - **App Name:** (e.g., "AI Chatbot Assistant")
   - **App Type:** Select "Partner App" or "Integration App"
   - **Description:** "AI-powered chatbot for Salla stores with automatic product learning"

#### 1.2 Configure OAuth
1. In app settings, find **OAuth / Authorization**
2. Choose **Easy Mode** (recommended by Salla)
3. Set **Redirect URI** to: `https://<your-appwrite-domain>/v1/functions/<salla-oauth-callback-id>/executions`
   - Replace `<your-appwrite-domain>` with your Appwrite cloud URL
   - Replace `<salla-oauth-callback-id>` with the function ID after deploying

#### 1.3 Set App Scopes
Enable these scopes:
- ✅ `webhooks.read_write` (to register webhooks for stock updates)
- ✅ `orders.read` (to read order data)
- ✅ `offline_access` (to get refresh tokens — **important!**)
- ✅ `products.read` (optional, for future product API sync)

Click **Save/Update Scope**

#### 1.4 Get Your Credentials
Find and copy:
- **Client ID**
- **Client Secret**

Store these securely — you'll add them to Appwrite env vars.

---

### Phase 2: Appwrite Setup

#### 2.1 Create `salla_stores` Collection
1. In Appwrite Console → **Databases** → `chatbot_db`
2. Create new collection: **ID:** `salla_stores`
3. Add these attributes:

| Attribute | Type | Required | Notes |
|-----------|------|----------|-------|
| `merchantId` | Integer | Yes | Salla merchant ID from OAuth |
| `clientId` | String | No | Links to your internal client |
| `accessToken` | String | Yes | Bearer token for API calls |
| `refreshToken` | String | No | Token to refresh access token |
| `expiresAt` | Integer | No | Unix timestamp when token expires |
| `scope` | String | No | OAuth scopes granted |
| `createdAt` | String | Yes | ISO datetime |
| `updatedAt` | String | Yes | ISO datetime |

4. Optional: Create a **unique index** on `merchantId` (for faster lookups)

#### 2.2 Deploy Functions

Upload these `.tar.gz` files to Appwrite (manual deploy):

**Function 1: `salla-app-events`**
- Upload: `functions/salla-app-events/salla-app-events.tar.gz`
- Function ID: `salla-app-events` (or custom)
- Runtime: Node.js 18+
- Execute Access: `Any` (or restricted to your domain)

Set env vars on this function:
```
APPWRITE_DATABASE_ID = chatbot_db
APPWRITE_SALLA_STORES_COLLECTION_ID = salla_stores
APPWRITE_API_KEY = (your Appwrite API key)
SALLA_WEBHOOK_SECRET = (get from Salla Partner App → Webhooks section)
SALLA_AUTO_REGISTER_WEBHOOKS = false (set true later if you want auto-webhook)
```

**Function 2: `salla-oauth-start`**
- Upload: `functions/salla-oauth-start/salla-oauth-start.tar.gz`
- Function ID: `salla-oauth-start`
- Runtime: Node.js 18+
- Execute Access: `Any`

Set env vars:
```
SALLA_CLIENT_ID = (from Salla Partner app)
SALLA_OAUTH_REDIRECT_URI = https://<your-appwrite-domain>/v1/functions/<salla-oauth-callback-id>/executions
SALLA_OAUTH_SCOPE = webhooks.read_write orders.read products.read offline_access
```

**Function 3: `salla-oauth-callback`**
- Upload: `functions/salla-oauth-callback/salla-oauth-callback.tar.gz`
- Function ID: `salla-oauth-callback`
- Runtime: Node.js 18+
- Execute Access: `Any`

Set env vars:
```
APPWRITE_FUNCTION_PROJECT_ID = (your project ID)
APPWRITE_API_KEY = (your API key with full access)
APPWRITE_DATABASE_ID = chatbot_db
APPWRITE_SALLA_STORES_COLLECTION_ID = salla_stores
SALLA_CLIENT_ID = (from Salla Partner app)
SALLA_CLIENT_SECRET = (from Salla Partner app — keep secret!)
SALLA_OAUTH_REDIRECT_URI = https://<your-appwrite-domain>/v1/functions/<salla-oauth-callback-id>/executions
```

#### 2.3 Update Other Functions

Set env vars on `stock-webhook`:
```
SALLA_WEBHOOK_SECRET = (same as salla-app-events)
APPWRITE_SALLA_STORES_COLLECTION_ID = salla_stores
```

---

### Phase 3: Salla Partner Portal Configuration

#### 3.1 Set Webhook URL (App Events)
1. In Salla Partners → Your App → **Webhooks/Notifications**
2. Set the **App Events Webhook URL** to:
   ```
   https://<your-appwrite-domain>/v1/functions/<salla-app-events-id>/executions
   ```
3. Save

#### 3.2 Set Store Webhook URL (Orders/Products)
1. In Salla Partners → Your App → **Webhooks/Notifications**
2. Set the **Store Events Webhook URL** to:
   ```
   https://<your-appwrite-domain>/v1/functions/<stock-webhook-id>/executions
   ```
3. Select events:
   - ✅ `order.created`
   - ✅ `order.updated`
   - ✅ `product.updated`
4. Click **Save** or **Add Events**

#### 3.3 Test with Demo Store
1. In your app page → **App Testing**
2. Click **Install App** on a demo store
3. You should see a redirect to Salla login
4. After authorization, you should see a success message
5. Check Appwrite → `salla_stores` collection — should have a new document with your access token

---

### Phase 4: Test the OAuth Flow

#### 4.1 Merchant Install URL
Give merchants this URL to install your app:
```
https://<your-appwrite-domain>/v1/functions/<salla-oauth-start-id>/executions
```

When they click it:
1. They're redirected to Salla login
2. They approve your app's scopes
3. Salla redirects back to your callback
4. Your callback exchanges the code for a token
5. Token is stored in `salla_stores` collection
6. Merchant sees "Installation completed" message

#### 4.2 Verify Token Storage
After a merchant installs:
1. Go to Appwrite Console → `salla_stores` collection
2. You should see a new document with:
   - `merchantId` (Salla merchant number)
   - `accessToken` (to use in API calls)
   - `refreshToken` (for token refresh)
   - `scope` (what permissions were granted)

---

### Phase 5: Use the Token (Next Steps)

Once you have the `accessToken`, you can:

**Register webhooks automatically:**
```bash
curl -X POST https://api.salla.dev/admin/v2/webhooks/subscribe \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Order Stock Update",
    "event": "order.created",
    "url": "https://<your-stock-webhook-url>",
    "version": 2
  }'
```

**Fetch orders:**
```bash
curl -X GET https://api.salla.dev/admin/v2/orders \
  -H "Authorization: Bearer <accessToken>"
```

**Fetch products:**
```bash
curl -X GET https://api.salla.dev/admin/v2/products \
  -H "Authorization: Bearer <accessToken>"
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Invalid redirect URI" in Salla | Make sure it exactly matches what you set in Salla Partner app settings (case-sensitive, no trailing slash) |
| Callback URL returns 404 | Check function ID in URL; deploy callback function first and get its ID from Appwrite console |
| Token not saving to Appwrite | Check `APPWRITE_API_KEY` and `APPWRITE_SALLA_STORES_COLLECTION_ID` env vars on callback function |
| Merchant sees blank page after login | Check browser console for errors; logs in Appwrite function execution history |
| "Missing merchantId" when webhook comes | `app.store.authorize` event payload might not include it; check Salla's response in function logs |

---

## Quick Reference: All URLs You'll Need

| Purpose | URL |
|---------|-----|
| Merchant install link | `https://<appwrite>/v1/functions/<salla-oauth-start>/executions` |
| Salla OAuth authorize | `https://accounts.salla.sa/oauth2/auth` |
| Salla token exchange | `https://accounts.salla.sa/oauth2/token` |
| Salla user info | `https://accounts.salla.sa/oauth2/user/info` |
| Salla Merchant API base | `https://api.salla.dev/admin/v2` |
| Register webhook | `POST https://api.salla.dev/admin/v2/webhooks/subscribe` |

---

Done! Follow this guide step-by-step and you'll have a complete Salla integration. 🚀
