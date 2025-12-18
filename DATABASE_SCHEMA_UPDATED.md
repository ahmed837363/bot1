# Updated Database Schema (with Auto-Crawling Support)

## Collection: clients

Add this new column to your **client** table:

| Attribute Name | Type | Size | Required | Description |
|---------------|------|------|----------|-------------|
| `storeContext` | String | 10000 | No | Auto-crawled content from the store website |
| `lastCrawled` | DateTime | - | No | When the store was last crawled |

---

## How the Auto-Crawling Works:

### 1. Daily Crawl (1-2 AM)
- Appwrite Scheduled Function runs at 1 AM
- Crawls each client's `storeUrl`
- Extracts ALL products automatically
- Saves to database
- AI now knows all products!

### 2. What Gets Crawled:
- ✅ All product pages (names, prices, images, stock)
- ✅ About page
- ✅ Contact page
- ✅ Policies (shipping, returns)
- ✅ Categories
- ✅ Any other content

### 3. Purchase Update (Real-time)
For Salla/Zid stores, we can add webhook to update stock on each purchase.

---

## New Functions:

| Function | Purpose | Schedule |
|----------|---------|----------|
| `chatbot-ai` | Main AI chatbot | On request |
| `store-crawler` | Crawls store websites | Daily at 1 AM |
| `stock-webhook` | Updates stock on purchase | On webhook |

---

## Environment Variables for Crawler:

| Name | Value |
|------|-------|
| `APPWRITE_DATABASE_ID` | `chatbot_db` |
| `APPWRITE_API_KEY` | Your Appwrite API key (with database write access) |
