# Appwrite Database Schema

## Database Setup

Create a new database in Appwrite Console called: `chatbot_db`

---

## Collection 1: Clients

**Collection ID:** `clients`  
**Collection Name:** Clients

### Attributes:

| Attribute Name | Type | Size | Required | Default | Description |
|---------------|------|------|----------|---------|-------------|
| `clientId` | String | 36 | Yes | - | Unique identifier for the client (use UUID) |
| `storeName` | String | 255 | Yes | - | Name of the e-commerce store |
| `storeUrl` | String | 500 | No | - | URL of the store (Salla/Zid) |
| `systemPrompt` | String | 5000 | Yes | - | Custom AI system prompt for this client |
| `welcomeMessage` | String | 500 | No | "مرحباً! كيف يمكنني مساعدتك اليوم؟" | Initial greeting message |
| `language` | String | 10 | No | "ar" | Primary language (ar/en) |
| `isActive` | Boolean | - | No | true | Whether the chatbot is active |
| `createdAt` | DateTime | - | Yes | - | Timestamp of creation |
| `updatedAt` | DateTime | - | No | - | Timestamp of last update |

### Indexes:
- `clientId_index` - Key Index on `clientId` (unique)
- `isActive_index` - Key Index on `isActive`

---

## Collection 2: Products

**Collection ID:** `products`  
**Collection Name:** Products

### Attributes:

| Attribute Name | Type | Size | Required | Default | Description |
|---------------|------|------|----------|---------|-------------|
| `clientId` | String | 36 | Yes | - | Reference to the client who owns this product |
| `productId` | String | 100 | Yes | - | Product ID from the e-commerce platform |
| `productName` | String | 255 | Yes | - | Name of the product |
| `productNameAr` | String | 255 | No | - | Arabic name of the product |
| `description` | String | 2000 | No | - | Product description |
| `price` | Float | - | Yes | - | Product price |
| `currency` | String | 10 | No | "SAR" | Currency code |
| `stockStatus` | String | 50 | No | "in_stock" | Stock status: in_stock, out_of_stock, limited |
| `stockQuantity` | Integer | - | No | 0 | Available quantity |
| `category` | String | 255 | No | - | Product category |
| `productUrl` | String | 500 | No | - | Direct link to the product |
| `imageUrl` | String | 500 | No | - | Product image URL |
| `isActive` | Boolean | - | No | true | Whether product is visible to chatbot |
| `createdAt` | DateTime | - | Yes | - | Timestamp of creation |

### Indexes:
- `clientId_index` - Key Index on `clientId`
- `productId_clientId_index` - Key Index on `productId` + `clientId` (unique)
- `category_index` - Key Index on `category`
- `isActive_index` - Key Index on `isActive`

---

## Collection 3: ChatLogs (Optional - for analytics)

**Collection ID:** `chat_logs`  
**Collection Name:** Chat Logs

### Attributes:

| Attribute Name | Type | Size | Required | Default | Description |
|---------------|------|------|----------|---------|-------------|
| `clientId` | String | 36 | Yes | - | Reference to the client |
| `sessionId` | String | 36 | Yes | - | Unique session identifier |
| `userMessage` | String | 2000 | Yes | - | User's message |
| `aiResponse` | String | 5000 | Yes | - | AI's response |
| `timestamp` | DateTime | - | Yes | - | Timestamp of the interaction |
| `userAgent` | String | 500 | No | - | Browser user agent |
| `pageUrl` | String | 500 | No | - | Page where chat occurred |

### Indexes:
- `clientId_index` - Key Index on `clientId`
- `sessionId_index` - Key Index on `sessionId`
- `timestamp_index` - Key Index on `timestamp`

---

## Permissions Setup

### For `clients` collection:
- **Read:** Any (for the function to read)
- **Create/Update/Delete:** Only authenticated admin users

### For `products` collection:
- **Read:** Any (for the function to read)
- **Create/Update/Delete:** Only authenticated admin users

### For `chat_logs` collection:
- **Read:** Only authenticated admin users
- **Create:** Any (for the function to write logs)
- **Update/Delete:** Only authenticated admin users

---

## Sample Data

### Sample Client Document:
```json
{
  "clientId": "store_abc123",
  "storeName": "متجر الإلكترونيات",
  "storeUrl": "https://electronics-store.salla.sa",
  "systemPrompt": "أنت مساعد ذكي لمتجر الإلكترونيات. ساعد العملاء في العثور على المنتجات المناسبة وأجب عن أسئلتهم حول المواصفات والأسعار. كن ودوداً ومهنياً. إذا سأل العميل عن منتج غير متوفر، اقترح بدائل مشابهة.",
  "welcomeMessage": "مرحباً بك في متجر الإلكترونيات! 👋 كيف يمكنني مساعدتك اليوم؟",
  "language": "ar",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

### Sample Product Document:
```json
{
  "clientId": "store_abc123",
  "productId": "prod_001",
  "productName": "iPhone 15 Pro Max",
  "productNameAr": "آيفون 15 برو ماكس",
  "description": "أحدث هاتف من أبل مع شريحة A17 Pro وكاميرا متطورة",
  "price": 5499,
  "currency": "SAR",
  "stockStatus": "in_stock",
  "stockQuantity": 25,
  "category": "الهواتف الذكية",
  "productUrl": "https://electronics-store.salla.sa/products/iphone-15-pro-max",
  "imageUrl": "https://electronics-store.salla.sa/images/iphone-15.jpg",
  "isActive": true,
  "createdAt": "2024-01-15T11:00:00.000Z"
}
```
