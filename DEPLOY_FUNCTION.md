# Deploy Chatbot Function Code

## Option 1: Using Appwrite CLI (Recommended)

### Step 1: Install Appwrite CLI
Open PowerShell and run:
```powershell
npm install -g appwrite-cli
```

### Step 2: Login to Appwrite
```powershell
appwrite login
```
- Choose your region
- Enter your Appwrite endpoint
- Enter your API key (from Appwrite Console → Settings → API Keys)

### Step 3: Deploy Function
Navigate to your function folder:
```powershell
cd "c:\Users\USER\Desktop\bot\functions\chatbot"
npm install
```

Then deploy:
```powershell
appwrite deploy function --functionId=chatbot-ai
```

---

## Option 2: Manual Upload via Appwrite Console

### Step 1: Prepare Code
1. Open folder: `c:\Users\USER\Desktop\bot\functions\chatbot\`
2. Select all files: `package.json` and `src/` folder
3. Create a ZIP file called `chatbot.zip`

### Step 2: Upload via Console
1. Go back to Appwrite Console
2. Wait for current deployment to finish
3. Click **"+ Create deployment"** button
4. Upload the `chatbot.zip` file
5. Set Entrypoint: `src/main.js`
6. Click **Create** and **Activate**

---

## Step 3: Add Environment Variables

Once deployment is active:

1. Go to Function → **Settings** tab
2. Scroll to **Variables** section
3. Click **"+ Add Variable"**

Add these variables:

| Name | Value |
|------|-------|
| `GOOGLE_GEMINI_API_KEY` | Your Gemini API key (from aistudio.google.com) |
| `APPWRITE_DATABASE_ID` | `chatbot_db` |

4. Click **Save**

---

## Step 4: Get Your Function URL

1. Go to **Domains** tab
2. Copy the function URL (looks like: `https://your-project.appwrite.global/v1/functions/chatbot-ai/executions`)

Save this URL - you'll need it for the widget! 📋

---

## ✅ Done!
Your function is now deployed and ready to receive requests from the widget.
