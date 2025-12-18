# Quick Database Setup Guide

## Step 1: Create Database
1. In Appwrite Console, go to **Databases**
2. Click **Create Database**
3. Name it: `chatbot_db`
4. Click **Create**

---

## Step 2: Create "clients" Collection

1. Inside `chatbot_db`, click **Create Collection**
2. Name: `Clients` | ID: `clients`
3. Click **Create**

### Add These Attributes (in order):

| Name | Type | Size | Required |
|------|------|------|----------|
| clientId | String | 36 | ✓ |
| storeName | String | 255 | ✓ |
| storeUrl | String | 500 |  |
| systemPrompt | String | 5000 | ✓ |
| welcomeMessage | String | 500 |  |
| language | String | 10 |  |
| isActive | Boolean | - |  |
| createdAt | DateTime | - | ✓ |
| updatedAt | DateTime | - |  |

**Click each attribute type to add them all**

### Add Indexes:
1. Click **Indexes** tab
2. Create index `clientId_index` on `clientId` (mark as Unique)
3. Create index `isActive_index` on `isActive`

### Set Permissions:
1. Click **Settings** tab
2. Under Permissions → Read: Select **Any**
3. Create/Update/Delete: Keep default (authenticated users only)

---

## Step 3: Create "products" Collection

1. Back in `chatbot_db`, click **Create Collection**
2. Name: `Products` | ID: `products`
3. Click **Create**

### Add These Attributes:

| Name | Type | Size | Required |
|------|------|------|----------|
| clientId | String | 36 | ✓ |
| productId | String | 100 | ✓ |
| productName | String | 255 | ✓ |
| productNameAr | String | 255 |  |
| description | String | 2000 |  |
| price | Float | - | ✓ |
| currency | String | 10 |  |
| stockStatus | String | 50 |  |
| stockQuantity | Integer | - |  |
| category | String | 255 |  |
| productUrl | String | 500 |  |
| imageUrl | String | 500 |  |
| isActive | Boolean | - |  |
| createdAt | DateTime | - | ✓ |

### Add Indexes:
1. `clientId_index` on `clientId`
2. `isActive_index` on `isActive`

### Set Permissions:
1. Read: **Any**
2. Create/Update/Delete: Default

---

## Step 4: Add Test Data

Once collections are created:

1. Go to **clients** collection → **Add Document**
2. Paste this:
```json
{
  "clientId": "store_demo123",
  "storeName": "متجر الإلكترونيات",
  "storeUrl": "https://demo-store.com",
  "systemPrompt": "أنت مساعد ذكي لمتجر الإلكترونيات. ساعد العملاء بلطف ومهنية.",
  "welcomeMessage": "مرحباً بك! 👋 كيف يمكنني مساعدتك اليوم؟",
  "language": "ar",
  "isActive": true,
  "createdAt": "2024-12-11T00:00:00.000Z"
}
```

3. Go to **products** collection → **Add Document**
4. Paste this:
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

## ✅ Done!

Your database is now ready. Next:
1. Deploy the Appwrite Function
2. Set environment variables (OPENAI_API_KEY)
3. Embed the widget on your store
