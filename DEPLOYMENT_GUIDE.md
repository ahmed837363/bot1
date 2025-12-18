# 🚀 AI Chatbot Widget - Deployment Guide

## Overview

This SaaS AI Chatbot Widget consists of three components:
1. **Appwrite Database** - Stores client configurations and products
2. **Appwrite Cloud Function** - Backend that connects to OpenAI
3. **Frontend Widget** - Embeddable JavaScript widget

---

## Prerequisites

- [Appwrite Cloud Account](https://cloud.appwrite.io) or Self-hosted Appwrite
- [OpenAI API Key](https://platform.openai.com/api-keys)
- Node.js 18+ (for local development)

---

## Step 1: Create Appwrite Database

### 1.1 Create a New Database

1. Go to your Appwrite Console
2. Navigate to **Databases** → **Create Database**
3. Name: `chatbot_db`
4. Database ID: `chatbot_db` (or leave auto-generated)

### 1.2 Create Collections

#### Collection 1: Clients

1. Click **Create Collection**
2. Collection Name: `Clients`
3. Collection ID: `clients`

**Add these Attributes:**

| Attribute | Type | Size | Required |
|-----------|------|------|----------|
| clientId | String | 36 | Yes |
| storeName | String | 255 | Yes |
| storeUrl | String | 500 | No |
| systemPrompt | String | 5000 | Yes |
| welcomeMessage | String | 500 | No |
| language | String | 10 | No |
| isActive | Boolean | - | No (default: true) |
| createdAt | DateTime | - | Yes |
| updatedAt | DateTime | - | No |

**Add Indexes:**
- `clientId_index`: Key index on `clientId` (Unique: Yes)
- `isActive_index`: Key index on `isActive`

**Set Permissions:**
- Read: `Any`
- Create/Update/Delete: Only your admin users

#### Collection 2: Products

1. Click **Create Collection**
2. Collection Name: `Products`
3. Collection ID: `products`

**Add these Attributes:**

| Attribute | Type | Size | Required |
|-----------|------|------|----------|
| clientId | String | 36 | Yes |
| productId | String | 100 | Yes |
| productName | String | 255 | Yes |
| productNameAr | String | 255 | No |
| description | String | 2000 | No |
| price | Float | - | Yes |
| currency | String | 10 | No (default: "SAR") |
| stockStatus | String | 50 | No (default: "in_stock") |
| stockQuantity | Integer | - | No |
| category | String | 255 | No |
| productUrl | String | 500 | No |
| imageUrl | String | 500 | No |
| isActive | Boolean | - | No (default: true) |
| createdAt | DateTime | - | Yes |

**Add Indexes:**
- `clientId_index`: Key index on `clientId`
- `isActive_index`: Key index on `isActive`

**Set Permissions:**
- Read: `Any`
- Create/Update/Delete: Only your admin users

---

## Step 2: Deploy Appwrite Function

### 2.1 Create Function in Appwrite Console

1. Go to **Functions** → **Create Function**
2. Choose **Node.js 18.0** runtime
3. Name: `chatbot-api`
4. Function ID: `chatbot-api` (or leave auto-generated)

### 2.2 Upload Function Code

**Option A: Using Appwrite CLI**

```bash
# Install Appwrite CLI
npm install -g appwrite-cli

# Login to Appwrite
appwrite login

# Navigate to the function directory
cd functions/chatbot

# Install dependencies
npm install

# Deploy the function
appwrite functions createDeployment \
  --functionId=chatbot-api \
  --entrypoint=src/main.js \
  --code=. \
  --activate=true
```

**Option B: Manual Upload via Console**

1. Zip the contents of `functions/chatbot/` folder (including `src/`, `package.json`)
2. Go to Function → **Deployments** → **Create Deployment**
3. Upload the zip file
4. Set Entrypoint: `src/main.js`
5. Click **Create**
6. Activate the deployment

### 2.3 Configure Environment Variables

Go to Function → **Settings** → **Variables** and add:

| Variable Name | Value |
|--------------|-------|
| `OPENAI_API_KEY` | Your OpenAI API key (sk-...) |
| `APPWRITE_DATABASE_ID` | `chatbot_db` (or your database ID) |
| `APPWRITE_API_KEY` | Create an API key with database read permissions |

### 2.4 Configure Function Settings

1. Go to Function → **Settings**
2. Set **HTTP** execution to **Enabled**
3. Copy the **Domain** URL - this is your `FUNCTION_URL`

Example: `https://your-project.appwrite.global/v1/functions/chatbot-api/executions`

---

## Step 3: Add Sample Data

### 3.1 Create a Test Client

Go to **Databases** → `chatbot_db` → `clients` → **Create Document**

```json
{
  "clientId": "store_demo123",
  "storeName": "متجر الإلكترونيات",
  "storeUrl": "https://demo-store.com",
  "systemPrompt": "أنت مساعد ذكي لمتجر الإلكترونيات. ساعد العملاء في العثور على المنتجات المناسبة وأجب عن أسئلتهم بلطف ومهنية.",
  "welcomeMessage": "مرحباً بك! 👋 كيف يمكنني مساعدتك اليوم؟",
  "language": "ar",
  "isActive": true,
  "createdAt": "2024-12-11T00:00:00.000Z"
}
```

### 3.2 Add Test Products

Create documents in the `products` collection:

```json
{
  "clientId": "store_demo123",
  "productId": "prod_001",
  "productName": "iPhone 15 Pro",
  "productNameAr": "آيفون 15 برو",
  "description": "أحدث هاتف من أبل مع كاميرا متطورة",
  "price": 4999,
  "currency": "SAR",
  "stockStatus": "in_stock",
  "stockQuantity": 50,
  "category": "الهواتف",
  "productUrl": "https://demo-store.com/iphone-15-pro",
  "isActive": true,
  "createdAt": "2024-12-11T00:00:00.000Z"
}
```

---

## Step 4: Deploy the Widget

### 4.1 Upload to Appwrite Storage

1. Go to **Storage** → **Create Bucket**
2. Name: `widgets`
3. Set Permissions: Read = `Any`
4. Upload `widget.js` file
5. Copy the file URL

### 4.2 Embed in Your Website

Add this code to your Salla/Zid store theme (before `</body>`):

```html
<script 
  src="YOUR_WIDGET_FILE_URL"
  data-function-url="YOUR_APPWRITE_FUNCTION_URL"
  data-client-id="store_demo123">
</script>
```

**Example with full URLs:**

```html
<script 
  src="https://cloud.appwrite.io/v1/storage/buckets/widgets/files/widget.js/view?project=YOUR_PROJECT_ID"
  data-function-url="https://YOUR_PROJECT_ID.appwrite.global/v1/functions/chatbot-api/executions"
  data-client-id="store_demo123">
</script>
```

### 4.3 Alternative: JavaScript Configuration

```html
<script>
  window.ChatbotConfig = {
    functionUrl: 'YOUR_APPWRITE_FUNCTION_URL',
    clientId: 'store_demo123',
    position: 'left',  // 'left' or 'right'
    primaryColor: '#10b981',  // Custom color
    welcomeMessage: 'مرحباً! كيف أقدر أساعدك؟',
    headerTitle: 'خدمة العملاء',
  };
</script>
<script src="YOUR_WIDGET_FILE_URL"></script>
```

---

## Step 5: Test the Integration

1. Open your website where the widget is embedded
2. You should see a chat bubble in the corner
3. Click it to open the chat window
4. Send a test message like "ما هي المنتجات المتوفرة؟"
5. The AI should respond with product information

---

## Customization Options

### Widget Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `functionUrl` | String | Required | Appwrite Function execution URL |
| `clientId` | String | Required | Your unique client identifier |
| `position` | String | `'right'` | Chat bubble position: `'left'` or `'right'` |
| `primaryColor` | String | `'#6366f1'` | Main theme color (hex) |
| `welcomeMessage` | String | `'مرحباً...'` | Initial greeting message |
| `placeholderText` | String | `'اكتب رسالتك...'` | Input placeholder text |
| `headerTitle` | String | `'المساعد الذكي'` | Chat window header title |
| `zIndex` | Number | `999999` | CSS z-index for the widget |

### JavaScript API

The widget exposes a global API for programmatic control:

```javascript
// Open the chat window
ChatbotWidget.open();

// Close the chat window
ChatbotWidget.close();

// Toggle the chat window
ChatbotWidget.toggle();

// Send a message programmatically
ChatbotWidget.sendMessage('مرحباً');

// Clear chat history and start fresh
ChatbotWidget.clearHistory();
```

---

## Troubleshooting

### CORS Errors
- Ensure the function returns proper CORS headers
- Check that the function handles OPTIONS requests

### Function Not Responding
- Check function logs in Appwrite Console
- Verify environment variables are set correctly
- Ensure OpenAI API key is valid

### Widget Not Appearing
- Check browser console for JavaScript errors
- Verify the script URL is accessible
- Ensure `functionUrl` and `clientId` are provided

### AI Not Finding Products
- Verify products exist in the database with matching `clientId`
- Ensure products have `isActive: true`
- Check that `clientId` in the request matches the database

---

## Production Checklist

- [ ] Set up proper database indexes
- [ ] Configure rate limiting on the function
- [ ] Set up monitoring and alerts
- [ ] Enable HTTPS on all endpoints
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Set appropriate database permissions
- [ ] Implement error logging (chat_logs collection)
- [ ] Set up backup for the database

---

## Support

For issues or questions, check:
- [Appwrite Documentation](https://appwrite.io/docs)
- [OpenAI API Documentation](https://platform.openai.com/docs)

---

## File Structure

```
bot/
├── DATABASE_SCHEMA.md          # Database schema documentation
├── DEPLOYMENT_GUIDE.md         # This file
├── functions/
│   └── chatbot/
│       ├── package.json        # Node.js dependencies
│       └── src/
│           └── main.js         # Appwrite Function code
└── widget/
    └── widget.js               # Frontend widget
```
