# Salla integration (English / العربية)

## English

### 1) Create the Salla Partner App
1. Go to Salla Partners Portal: https://salla.partners/
2. Create a new App.
3. In OAuth settings choose **Easy Mode** (recommended by Salla).
4. Add required scopes (minimum recommended for this project):
   - `webhooks.read_write`
   - `orders.read` (or `orders.read_write` if you need more)
   - `products.read` (optional, if you later sync via API)
   - `offline_access` (to receive refresh tokens)

### 2) Create Appwrite collection for Salla mappings
Create a new collection:
- Collection ID: `salla_stores`
- Attributes:
  - `merchantId` (integer, required)
  - `clientId` (string, required)
  - `accessToken` (string)
  - `refreshToken` (string)
  - `expiresAt` (integer)
  - `scope` (string)
  - `createdAt` (datetime string)
  - `updatedAt` (datetime string)
- Index: unique index on `merchantId` (recommended)

### 3) Deploy the Appwrite Function: `salla-app-events`
This function receives **Salla app events**, especially:
- `app.store.authorize` (contains access/refresh tokens)

Folder:
- `functions/salla-app-events`

### 4) Configure Salla Webhook URL (App Events)
In Salla Partners Portal, set the **Webhook/Notifications URL** to the Appwrite function URL for `salla-app-events`.

Salla will send events like `app.store.authorize` to that URL.

### 5) Configure webhook security (Signature)
Salla sends:
- `X-Salla-Security-Strategy: Signature`
- `X-Salla-Signature: <sha256 hmac hex>`

Set these env vars in Appwrite Functions:
- `SALLA_WEBHOOK_SECRET` (your Salla webhook secret)

Set it on BOTH:
- `salla-app-events`
- `stock-webhook` (so store events can be verified too)

### 6) (Optional) Auto-register store webhooks
If you want the system to auto-register store webhooks after `app.store.authorize`, set:

The function will call:
for events like `order.created`, `order.updated`, `product.updated`.

---

## OAuth helper functions (what I added)

I added two Appwrite function stubs you can deploy to handle the OAuth flow:

- `salla-oauth-start` (redirects merchants to Salla's authorization URL)
- `salla-oauth-callback` (exchanges code for tokens and stores them in `salla_stores`)

Required env vars for the two functions:

- `SALLA_CLIENT_ID` — your App client id from Salla Partners
- `SALLA_CLIENT_SECRET` — your App secret (only on `salla-oauth-callback`)
- `SALLA_OAUTH_REDIRECT_URI` — the public URL of `salla-oauth-callback` (set this in Salla Partner app)
- `SALLA_OAUTH_SCOPE` — optional scopes (defaults shown in code)

Appwrite-required envs for the callback (so it can write tokens):

- `APPWRITE_FUNCTION_PROJECT_ID` and `APPWRITE_API_KEY`
- `APPWRITE_DATABASE_ID` (defaults to `chatbot_db`)
- `APPWRITE_SALLA_STORES_COLLECTION_ID` (defaults to `salla_stores`)

Deploying notes:

1. Deploy `salla-oauth-start` and set `SALLA_CLIENT_ID` and `SALLA_OAUTH_REDIRECT_URI`.
2. Deploy `salla-oauth-callback` and set `SALLA_CLIENT_ID`, `SALLA_CLIENT_SECRET`, `SALLA_OAUTH_REDIRECT_URI`, plus Appwrite project creds so it can store tokens.
3. In Salla Partners App settings, set the App's Redirect URI to the `salla-oauth-callback` URL (exact match required).

Example install flow (merchant-facing):

1. Merchant clicks your install link (you can point them to the `salla-oauth-start` function URL which redirects to Salla):

```
https://your-appwrite-domain/v1/functions/<salla-oauth-start>/execution
```

2. Merchant is redirected to Salla, logs in and approves. Salla redirects back to your callback with `?code=...`.
3. `salla-oauth-callback` exchanges the code, fetches user info, and writes the access token + mapping to your `salla_stores` collection.

If you want, I can now:

- package both functions as `.tar.gz` archives ready for Appwrite manual upload, and
- add example `curl` requests showing the token-exchange and webhook registration steps.

Tell me which and I'll do it next.

---

## العربية

### 1) إنشاء تطبيق Salla Partner
1. ادخل بوابة شركاء سلة: https://salla.partners/
2. أنشئ تطبيق جديد.
3. من إعدادات OAuth اختر **Easy Mode** (الموصى به من سلة).
4. أضف الصلاحيات (Scops) المطلوبة (الحد الأدنى المقترح للمشروع):
   - `webhooks.read_write`
   - `orders.read` (أو `orders.read_write` حسب الحاجة)
   - `products.read` (اختياري للمزامنة عبر API لاحقاً)
   - `offline_access` (للحصول على refresh token)

### 2) إنشاء جدول (Collection) في Appwrite لربط متجر سلة بالعميل
أنشئ Collection جديدة:
- Collection ID: `salla_stores`
- Attributes:
  - `merchantId` (رقم / integer, مطلوب)
  - `clientId` (نص / string, مطلوب)
  - `accessToken` (نص)
  - `refreshToken` (نص)
  - `expiresAt` (رقم / integer)
  - `scope` (نص)
  - `createdAt` (نص تاريخ/وقت)
  - `updatedAt` (نص تاريخ/وقت)
- Index: يفضل إضافة unique index على `merchantId`

### 3) نشر (Deploy) دالة Appwrite: `salla-app-events`
هذه الدالة تستقبل **أحداث التطبيق من سلة** خصوصاً:
- `app.store.authorize` (وتحتوي على access/refresh tokens)

المجلد:
- `functions/salla-app-events`

### 4) ضبط رابط Webhook لأحداث التطبيق (App Events)
في بوابة شركاء سلة، ضع **Webhook/Notifications URL** على رابط دالة Appwrite الخاصة بـ `salla-app-events`.

سلة سترسل أحداث مثل `app.store.authorize` لهذا الرابط.

### 5) أمان الويبهوك (Signature)
سلة سترسل هيدرز:
- `X-Salla-Security-Strategy: Signature`
- `X-Salla-Signature: ...`

ضع متغير البيئة في Appwrite Functions:
- `SALLA_WEBHOOK_SECRET`

وضعه على الدالتين:
- `salla-app-events`
- `stock-webhook`

### 6) (اختياري) تسجيل Webhooks للمتجر تلقائياً
إذا تريد النظام يسجل Webhooks تلقائياً بعد `app.store.authorize` ضع:
- `SALLA_AUTO_REGISTER_WEBHOOKS=true`
- `SALLA_STOCK_WEBHOOK_URL=<رابط stock-webhook العام>`

الدالة ستستدعي API سلة:
- `POST https://api.salla.dev/admin/v2/webhooks/subscribe`
وتسجل أحداث مثل `order.created` و `order.updated` و `product.updated`.
