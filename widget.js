/**
 * Universal AI Chatbot Widget
 * Drop this script tag into ANY website:
 * <script src="https://your-domain/widget.js" data-store-id="optional-id"></script>
 * 
 * Auto-detects store, registers with backend, loads chatbot
 */

(function() {
  'use strict';

  // Configuration
  const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1';
  const APPWRITE_PROJECT_ID = '693a82020031caca9127';
  const REGISTER_FUNCTION_URL = `${APPWRITE_ENDPOINT}/functions/store-register/executions`;
  const CHATBOT_FUNCTION_URL = `${APPWRITE_ENDPOINT}/functions/chatbot/executions`;

  // Get config from script tag
  const scriptTag = document.currentScript || document.querySelector('script[src*="widget.js"]');
  const storeId = scriptTag?.dataset.storeId || null;
  const position = scriptTag?.dataset.position || 'bottom-right'; // bottom-right, bottom-left, top-right, top-left
  const theme = scriptTag?.dataset.theme || 'light'; // light, dark

  // Detect domain/store automatically
  const domain = window.location.hostname;
  const storeName = document.title || 'Store';

  /**
   * Register store with backend
   */
  async function registerStore() {
    try {
      const payload = {
        domain,
        storeName,
        storeId: storeId || domain,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch(REGISTER_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Appwrite-Project': APPWRITE_PROJECT_ID,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error('Store registration failed:', response.statusText);
        return null;
      }

      const data = await response.json();
      console.log('Store registered:', data);
      return data.clientId || data.id;
    } catch (error) {
      console.error('Error registering store:', error);
      return null;
    }
  }

  /**
   * Create and inject chatbot widget
   */
  function createWidget(clientId) {
    // Create container
    const container = document.createElement('div');
    container.id = 'ai-chatbot-widget-container';
    container.style.cssText = `
      position: fixed;
      ${position === 'bottom-right' ? 'bottom: 20px; right: 20px;' : ''}
      ${position === 'bottom-left' ? 'bottom: 20px; left: 20px;' : ''}
      ${position === 'top-right' ? 'top: 20px; right: 20px;' : ''}
      ${position === 'top-left' ? 'top: 20px; left: 20px;' : ''}
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    // Create button
    const button = document.createElement('button');
    button.id = 'ai-chatbot-toggle';
    button.innerHTML = '💬 Chat';
    button.style.cssText = `
      padding: 12px 16px;
      border: none;
      border-radius: 8px;
      background: #007bff;
      color: white;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 123, 255, 0.4);
      transition: all 0.3s ease;
    `;

    button.onmouseover = () => {
      button.style.transform = 'scale(1.05)';
      button.style.boxShadow = '0 6px 16px rgba(0, 123, 255, 0.6)';
    };

    button.onmouseout = () => {
      button.style.transform = 'scale(1)';
      button.style.boxShadow = '0 4px 12px rgba(0, 123, 255, 0.4)';
    };

    // Create iframe for chatbot
    const iframe = document.createElement('iframe');
    iframe.id = 'ai-chatbot-iframe';
    iframe.style.cssText = `
      position: absolute;
      ${position === 'bottom-right' ? 'bottom: 70px; right: 0;' : ''}
      ${position === 'bottom-left' ? 'bottom: 70px; left: 0;' : ''}
      ${position === 'top-right' ? 'top: 70px; right: 0;' : ''}
      ${position === 'top-left' ? 'top: 70px; left: 0;' : ''}
      width: 400px;
      height: 500px;
      border: none;
      border-radius: 8px;
      display: none;
      box-shadow: 0 5px 40px rgba(0, 0, 0, 0.16);
    `;

    // Chat page HTML (embedded)
    const chatPageHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chat</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: ${theme === 'dark' ? '#1a1a1a' : '#f9f9f9'};
            color: ${theme === 'dark' ? '#fff' : '#333'};
            height: 100vh;
            display: flex;
            flex-direction: column;
          }
          .chat-header {
            background: #007bff;
            color: white;
            padding: 16px;
            text-align: center;
            font-weight: 600;
          }
          .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 12px;
          }
          .message {
            padding: 12px;
            border-radius: 8px;
            max-width: 85%;
            word-wrap: break-word;
          }
          .message.user {
            align-self: flex-end;
            background: #007bff;
            color: white;
          }
          .message.bot {
            align-self: flex-start;
            background: ${theme === 'dark' ? '#333' : '#e0e0e0'};
            color: ${theme === 'dark' ? '#fff' : '#333'};
          }
          .chat-input-area {
            padding: 12px;
            border-top: 1px solid ${theme === 'dark' ? '#333' : '#ddd'};
            display: flex;
            gap: 8px;
          }
          input {
            flex: 1;
            padding: 10px;
            border: 1px solid ${theme === 'dark' ? '#444' : '#ddd'};
            border-radius: 4px;
            background: ${theme === 'dark' ? '#2a2a2a' : '#fff'};
            color: ${theme === 'dark' ? '#fff' : '#333'};
          }
          button {
            padding: 10px 16px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 600;
          }
          button:hover {
            background: #0056b3;
          }
          .loading {
            text-align: center;
            padding: 20px;
            color: #999;
          }
        </style>
      </head>
      <body>
        <div class="chat-header">AI Chat Assistant</div>
        <div class="chat-messages" id="messages">
          <div class="loading">Loading chatbot...</div>
        </div>
        <div class="chat-input-area">
          <input type="text" id="input" placeholder="Ask me anything..." disabled>
          <button id="send" disabled>Send</button>
        </div>
        <script>
          const clientId = '${clientId}';
          const messagesDiv = document.getElementById('messages');
          const input = document.getElementById('input');
          const sendBtn = document.getElementById('send');

          let isReady = false;

          async function initChat() {
            try {
              // Verify client exists
              const response = await fetch('${APPWRITE_ENDPOINT}/databases/chatbot_db/collections/client/documents', {
                headers: {
                  'X-Appwrite-Project': '${APPWRITE_PROJECT_ID}',
                },
              });
              
              if (response.ok) {
                isReady = true;
                messagesDiv.innerHTML = '<div class="message bot">Hi! How can I help you today?</div>';
                input.disabled = false;
                sendBtn.disabled = false;
              } else {
                messagesDiv.innerHTML = '<div class="message bot">Sorry, the chatbot is not yet configured for this store.</div>';
              }
            } catch (error) {
              console.error('Init error:', error);
              messagesDiv.innerHTML = '<div class="message bot">Connection error. Please refresh.</div>';
            }
          }

          async function sendMessage() {
            const text = input.value.trim();
            if (!text || !isReady) return;

            // Add user message
            const userMsg = document.createElement('div');
            userMsg.className = 'message user';
            userMsg.textContent = text;
            messagesDiv.appendChild(userMsg);
            input.value = '';
            messagesDiv.scrollTop = messagesDiv.scrollHeight;

            try {
              // Send to chatbot function
              const response = await fetch('${CHATBOT_FUNCTION_URL}', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Appwrite-Project': '${APPWRITE_PROJECT_ID}',
                },
                body: JSON.stringify({
                  clientId,
                  message: text,
                }),
              });

              const data = await response.json();
              const reply = data.reply || 'I could not process your request.';

              // Add bot message
              const botMsg = document.createElement('div');
              botMsg.className = 'message bot';
              botMsg.textContent = reply;
              messagesDiv.appendChild(botMsg);
              messagesDiv.scrollTop = messagesDiv.scrollHeight;
            } catch (error) {
              console.error('Chat error:', error);
              const errMsg = document.createElement('div');
              errMsg.className = 'message bot';
              errMsg.textContent = 'Sorry, there was an error. Please try again.';
              messagesDiv.appendChild(errMsg);
            }
          }

          input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
          });
          sendBtn.addEventListener('click', sendMessage);

          initChat();
        </script>
      </body>
      </html>
    `;

    // Set iframe content
    iframe.onload = () => {
      iframe.contentDocument.write(chatPageHtml);
      iframe.contentDocument.close();
    };
    iframe.src = 'about:blank';

    // Toggle on button click
    button.onclick = () => {
      const isHidden = iframe.style.display === 'none';
      iframe.style.display = isHidden ? 'block' : 'none';
      button.innerHTML = isHidden ? '✕ Close' : '💬 Chat';
    };

    container.appendChild(button);
    container.appendChild(iframe);
    document.body.appendChild(container);
  }

  /**
   * Initialize on page load
   */
  async function init() {
    console.log('[AI Widget] Initializing for domain:', domain);
    const clientId = await registerStore();
    if (clientId) {
      console.log('[AI Widget] Registered with clientId:', clientId);
      createWidget(clientId);
    } else {
      console.error('[AI Widget] Failed to register store');
    }
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
