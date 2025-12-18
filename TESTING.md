# Testing the chatbot function and widget locally

This file shows quick steps to:

- create a sample `client` document in Appwrite
- call the chatbot function endpoint to verify it responds

Prerequisites
- Node 18+ (for `fetch` builtin)
- `node` on PATH

1) Create a client document (Appwrite)

Run (replace placeholders):

```powershell
node tools/create-client.js --endpoint="https://cloud.appwrite.io/v1" --project="YOUR_PROJECT_ID" --apiKey="YOUR_API_KEY" --database="chatbot_db" --collection="client" --storeUrl="https://mystore.example" --storeName="My Store"
```

This prints the created document and the `clientId` to use.

2) Test the chatbot function

Run (replace your function URL and clientId):

```powershell
node tools/test-chatbot.js --url="https://693bf3bb000e67f2e6bd.fra.appwrite.run" --clientId="client_xxx" --message="Hello"
```

Expected: JSON response with `success: true` and `response` text from the AI, or an error message explaining missing configuration.

3) Local widget-site test

Serve `widget-site` and open the setup page:

```powershell
npx http-server widget-site -p 8085
# open in browser:
# http://localhost:8085/setup.html?onboardUrl=<URL_ENCODED_ONBOARD_FUNCTION_EXECUTION_URL>
```

Notes
- If you see `{"success":false,"error":"Use POST"}` when opening the function URL in a browser, it means the function expects POST (normal). Use the scripts above.
- Do not put secrets inside `widget.js` — keep them in Appwrite env vars only.
