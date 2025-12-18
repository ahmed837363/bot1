# Complete Deployment Guide - All Functions

## ✅ Status Check

First, let's verify your **chatbot-ai** function is Active:

1. Go to Appwrite Console → **Functions**
2. Click **chatbot ai**
3. Check **Deployments** tab
4. Should show status: **Active** ✅

If it shows **Active**, great! Move to Step 2.

---

## Step 1: Deploy scheduled-crawler Function

This function runs **every day at 1 AM** to crawl all stores.

### 1.1 Create the Function

1. In Appwrite Console → **Functions**
2. Click **"+ Create function"**
3. Name: `scheduled-crawler`
4. Runtime: **Node.js 22**
5. Click **Deploy**

### 1.2 Upload Code

Create ZIP file:
```powershell
cd "c:\Users\USER\Desktop\bot\functions\scheduled-crawler"
Compress-Archive -Path package.json, src -DestinationPath scheduler.zip -Force
```

In Appwrite Console:
1. Go to **Deployments** tab
2. Click **"+ Create deployment"**
3. Upload `scheduler.zip`
4. **Entrypoint**: `src/main.js`
5. Click **Create**
6. Wait for **Active** status

### 1.3 Set Environment Variables

Go to **Settings** → **Variables**:

| Name | Value |
|------|-------|
| `APPWRITE_DATABASE_ID` | `chatbot_db` |

### 1.4 Set Daily Schedule

Go to **Settings** → **Cron**:
- **Cron Expression**: `0 1 * * *` (1 AM daily)
- Click **Save**

---

## Step 2: Deploy stock-webhook Function

This updates stock instantly when products are sold.

### 2.1 Create the Function

1. **Functions** → **"+ Create function"**
2. Name: `stock-webhook`
3. Runtime: **Node.js 22**
4. Click **Deploy**

### 2.2 Upload Code

```powershell
cd "c:\Users\USER\Desktop\bot\functions\stock-webhook"
Compress-Archive -Path package.json, src -DestinationPath webhook.zip -Force
```

In Appwrite:
1. **Deployments** → **"+ Create deployment"**
2. Upload `webhook.zip`
3. **Entrypoint**: `src/main.js`
4. **Create** → Wait for **Active**

### 2.3 Set Variables

Go to **Settings** → **Variables**:

| Name | Value |
|------|-------|
| `APPWRITE_DATABASE_ID` | `chatbot_db` |

### 2.4 Get Webhook URL

Go to **Domains** tab and copy the function URL.

**Share with stores:**
```
https://your-function-url.appwrite.global/v1/functions/stock-webhook/executions?clientId=THEIR_CLIENT_ID
```

---

## Step 3: Get Function URLs

For each function, go to **Domains** tab and copy the URL:

| Function | URL (copy this) |
|----------|-----------------|
| chatbot-ai | `https://...functions/chatbot-ai/executions` |
| scheduled-crawler | `https://...functions/scheduled-crawler/executions` |
| stock-webhook | `https://...functions/stock-webhook/executions` |

---

## Step 4: Test the System

### Test Chatbot Function:

1. Use Postman or curl:
```bash
curl -X POST "YOUR_CHATBOT_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "ما هي المنتجات المتوفرة؟",
    "history": [],
    "clientId": "store_demo123"
  }'
```

2. Should get AI response with products! ✅

---

## Next: Upload Widget to Storage

Once all functions are deployed and working:

1. Go to **Storage** → **Create Bucket** (if not exists)
2. Name: `widgets`
3. Upload `widget/widget.js` file
4. Copy file URL

---

## Summary

When done, you'll have:
- ✅ **chatbot-ai** - Responds to customers
- ✅ **scheduled-crawler** - Crawls stores daily
- ✅ **stock-webhook** - Updates stock instantly
- ✅ **widget.js** - Embeds on stores

Ready to deploy? Send screenshot of your Functions page! 👍
