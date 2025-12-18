# Universal Widget Setup Guide

## Overview
A single JavaScript snippet that works on **ANY website** (Salla, Shopify, WooCommerce, custom HTML, etc.).

Merchants add ONE line:
```html
<script src="https://your-domain.com/widget.js" data-store-id="optional-store-id"></script>
```

The widget auto-registers the store and loads the AI chatbot.

---

## Architecture

1. **widget.js** (client-side)
   - Detects domain automatically
   - Registers store with backend
   - Shows chat button
   - Loads embedded chat interface

2. **store-register** function (Appwrite)
   - Receives domain from widget
   - Creates/updates store in `stores` collection
   - Returns `clientId` to widget

3. **Chatbot function** (updated)
   - Now accepts `clientId` query param
   - Retrieves client config + products
   - Responds to messages

4. **stores** collection (Appwrite database)
   - Tracks all registered stores
   - Maps domain → clientId

---

## Step-by-Step Setup

### 1. Create `stores` Collection in Appwrite

1. Go to **Appwrite Console** → **Databases** → **chatbot_db**
2. Click **Create Collection** → name it **stores**
3. Add these attributes:

| Attribute | Type | Size | Required |
|-----------|------|------|----------|
| domain | string | 255 | ✅ |
| storeName | string | 255 | ❌ |
| storeId | string | 255 | ❌ |
| clientId | string | 255 | ✅ |
| url | string | 500 | ❌ |
| createdAt | string | 255 | ✅ |
| updatedAt | string | 255 | ✅ |
| active | boolean | - | ✅ |

4. Create an index on `domain` for fast lookups:
   - Click **Indexes** → **Create Index**
   - Key: `domain`
   - Type: Unique (optional, prevents duplicate domains)

### 2. Deploy `store-register` Function

Option A: Via Git
```bash
# Navigate to repo and push
cd c:\Users\USER\Desktop\bot
git add functions/store-register/
git commit -m "Add universal store-register function"
git push -u origin main
```

Option B: Manual Upload
1. Go to **Appwrite Console** → **Functions** → **Create Function**
2. Name: `store-register`
3. Runtime: Node.js 18+
4. Upload folder: `functions/store-register/`

### 3. Set Environment Variables for `store-register`

**In Appwrite Console → Functions → store-register → Settings → Environment Variables:**

Add:
```
APPWRITE_API_ENDPOINT = https://fra.cloud.appwrite.io/v1
APPWRITE_FUNCTION_PROJECT_ID = 693a82020031caca9127
APPWRITE_DATABASE_ID = chatbot_db
APPWRITE_STORES_COLLECTION_ID = stores
APPWRITE_API_KEY = <your-api-key>
```

### 4. Update `chatbot` Function

Modify the `chatbot` function to accept `clientId` from widget:

**In the function**, change:
```javascript
// OLD:
const clientId = req.query.clientId || 'default-client';

// NEW (keep this, it already works):
const clientId = req.query.clientId || req.body?.clientId || 'default-client';
```

Actually, the chatbot function likely already handles this. Just verify it accepts `clientId` as a parameter.

### 5. Host `widget.js`

**Option A: Serve from your domain**
```bash
# If you have a Node.js server or simple HTTP server:
# Place widget.js in your public folder and serve it
```

**Option B: CDN (easiest)**
Upload `widget.js` to any CDN (Cloudflare, AWS S3, etc.) and get the public URL.

Example: `https://your-cdn.com/widget.js`

### 6. Merchants Add the Widget

Merchants paste this **ONE line** into their website's `<head>` or before `</body>`:

**Basic:**
```html
<script src="https://your-domain.com/widget.js"></script>
```

**With options:**
```html
<script 
  src="https://your-domain.com/widget.js" 
  data-store-id="my-store-123"
  data-position="bottom-right"
  data-theme="light"
></script>
```

**Options:**
- `data-store-id`: Optional store ID (else uses domain)
- `data-position`: `bottom-right`, `bottom-left`, `top-right`, `top-left`
- `data-theme`: `light` or `dark`

---

## Testing

### Test 1: Manual Registration
1. Add widget to your dad's site: `mayasahstyle.me`
2. Open site in browser
3. Check Appwrite → **stores** collection
4. A new document should appear with domain = `mayasahstyle.me`

### Test 2: Chat Widget
1. Click the **💬 Chat** button
2. Type a message
3. Bot should respond (if products are linked to clientId)

### Test 3: Multiple Domains
Add widget to another test site → should auto-register with a new clientId

---

## Troubleshooting

**Widget doesn't appear:**
- Open browser console (F12)
- Check for errors in the Console tab
- Verify widget.js URL is correct

**Store not registering:**
- Check Appwrite API Key is correct
- Verify `stores` collection exists
- Check browser Network tab (should see POST to store-register)

**Chat not responding:**
- Verify `chatbot` function has products linked to this clientId
- Check that clientId is being passed correctly

---

## Files Created

- `widget.js` → Universal client-side script
- `functions/store-register/` → Appwrite function for registration
- `stores` collection → Tracks all registered stores

---

## Next Steps

1. ✅ Deploy `store-register` function
2. ✅ Create `stores` collection
3. ✅ Set environment variables
4. ✅ Host `widget.js` on a public URL
5. ✅ Add widget to mayasahstyle.me for testing
6. ✅ Verify store registration + chat works
7. → Ready to roll out to other merchants!
