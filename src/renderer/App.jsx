import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [step, setStep] = useState('welcome');
  const [platform, setPlatform] = useState(null);
  const [storeDomain, setStoreDomain] = useState('');
  const [embedCode, setEmbedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const generateOAuthState = () => {
    // Salla requires state length >= 8; use a strong random value.
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  };

  // Config
  const SALLA_CLIENT_ID = 'a528b4f5-ed26-4a09-8aba-036938afa894';
  const SALLA_AUTH_URL = 'https://accounts.salla.sa/oauth2/auth';
  const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1';
  const APPWRITE_PROJECT_ID = '693a82020031caca9127';
  
  // Determine redirect URI based on environment
  const isWebApp = !window.electron && window.location.hostname !== 'localhost';
  const REDIRECT_URI = isWebApp 
    ? window.location.origin + window.location.pathname  // For web: current page
    : 'https://693d2e2800063180744f6.fra.appwrite.run';  // For desktop: Appwrite Function
  
  // OAuth Appwrite Function URL (for polling)
  const OAUTH_FUNCTION_URL = 'https://693d2e2800063180744f6.fra.appwrite.run';
  const OAUTH_BASE_URL = OAUTH_FUNCTION_URL.replace(/\/+$/, '');
  const GET_OAUTH_CODE_URL = `${OAUTH_BASE_URL}`;
  
  const REGISTER_FUNCTION_URL = `${APPWRITE_ENDPOINT}/functions/store-register/executions`;
  const WIDGET_URL = 'https://fra.cloud.appwrite.io/v1/functions/widget/executions';

  // Platforms config
  const platforms = [
    { 
      id: 'salla', 
      name: 'Salla', 
      nameAr: 'سلة',
      icon: '🛒', 
      color: '#00c48f',
    },
    { 
      id: 'shopify', 
      name: 'Shopify', 
      icon: '🛍️', 
      color: '#96bf48',
    },
    { 
      id: 'woocommerce', 
      name: 'WooCommerce', 
      icon: '🏪', 
      color: '#96588a',
    },
    { 
      id: 'custom', 
      name: 'Other', 
      nameAr: 'أخرى',
      icon: '🌐', 
      color: '#667eea',
    },
  ];

  // Listen for OAuth callback - both Electron and web-based
  useEffect(() => {
    // Check if we're returning from OAuth callback (web flow)
    const urlParams = new URLSearchParams(window.location.search);
    const callbackCode = urlParams.get('code');
    const callbackState = urlParams.get('state');
    const callbackError = urlParams.get('error');
    
    if (callbackCode && callbackState) {
      handleOAuthSuccess(callbackCode, callbackState);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (callbackError) {
      const errorDesc = urlParams.get('error_description');
      setError(decodeURIComponent(errorDesc || callbackError));
      setStep('error');
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Electron-based OAuth listener
    if (window.electron?.onOAuthCallback) {
      window.electron.onOAuthCallback((data) => {
        if (data.code) {
          handleOAuthSuccess(data.code, data.state);
        }
      });
    }
    if (window.electron?.onOAuthError) {
      window.electron.onOAuthError((data) => {
        const message = data?.error_description
          ? decodeURIComponent(String(data.error_description))
          : (data?.error ? String(data.error) : 'Authorization was denied or failed. Please try again.');
        setError(message);
        setStep('error');
      });
    }
  }, []);

  // Start OAuth for Salla
  const handleSallaOAuth = async () => {
    const scope = 'webhooks.read_write orders.read products.read offline_access';
    const state = generateOAuthState();

    localStorage.setItem('oauth_state', state);
    localStorage.setItem('oauth_platform', 'salla');

    // Use the appropriate redirect URI based on environment
    const authUrl = `${SALLA_AUTH_URL}?client_id=${SALLA_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(scope)}&response_type=code&state=${state}`;

    // If Electron is available, use openExternalLink + polling
    if (window.electron?.openExternalLink) {
      window.electron.openExternalLink(authUrl);
      setStep('waiting');
      pollOAuthCode(state);
    } else {
      // Web flow - redirect directly (no polling needed, Salla will redirect back with code in URL)
      window.location.href = authUrl;
    }
  };

  // Poll OAuth Server for the OAuth code
  const pollOAuthCode = async (state, maxAttempts = 120, delayMs = 1000) => {
    let attempts = 0;

    const poll = async () => {
      attempts++;
      
      try {
        const response = await fetch(`${GET_OAUTH_CODE_URL}?action=get&state=${encodeURIComponent(state)}`);
        
        if (response.ok) {
          const data = await response.json();
          handleOAuthSuccess(data.code, data.state);
          return;
        }
        
        if (response.status === 404 || response.status === 410) {
          // Not found or expired - continue polling
          if (attempts < maxAttempts) {
            setTimeout(poll, delayMs);
          } else {
            setError('Authorization timeout. Please try again.');
            setStep('error');
          }
          return;
        }
      } catch (err) {
        console.error('Poll error:', err);
        if (attempts < maxAttempts) {
          setTimeout(poll, delayMs);
        } else {
          setError('Failed to retrieve authorization code.');
          setStep('error');
        }
      }
    };

    poll();
  };

  // Handle OAuth success
  const handleOAuthSuccess = async (code, state) => {
    const savedState = localStorage.getItem('oauth_state');
    const savedPlatform = localStorage.getItem('oauth_platform');

    if (state !== savedState) {
      setError('Security verification failed. Please try again.');
      setStep('error');
      return;
    }

    await registerStore({ authCode: code, platform: savedPlatform });
  };

  // Register store with backend
  const registerStore = async (data) => {
    setLoading(true);
    try {
      const response = await fetch(REGISTER_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Appwrite-Project': APPWRITE_PROJECT_ID,
        },
        body: JSON.stringify({
          ...data,
          source: 'desktop-app',
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Connection failed');
      }

      const result = await response.json();
      const clientId = result.clientId || result.id;

      const embedSnippet = `<script src="${WIDGET_URL}" data-client-id="${clientId}"></script>`;
      setEmbedCode(embedSnippet);
      setStep('complete');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  // Handle manual setup
  const handleManualSetup = async (e) => {
    e.preventDefault();
    if (!storeDomain.trim()) {
      setError('Please enter your store URL');
      return;
    }
    await registerStore({ domain: storeDomain.trim(), platform: platform?.id || 'custom' });
  };

  // Copy to clipboard
  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset app
  const resetApp = () => {
    setStep('welcome');
    setPlatform(null);
    setStoreDomain('');
    setEmbedCode('');
    setError('');
    setCopied(false);
  };

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="logo">🤖</div>
        <div className="header-text">
          <h1>AI Chatbot Setup</h1>
          <p>إعداد الشات بوت الذكي</p>
        </div>
      </div>

      {/* Step 1: Welcome */}
      {step === 'welcome' && (
        <div className="card">
          <div className="step-indicator">
            <div className="step active"><span>1</span></div>
            <div className="step-line"></div>
            <div className="step"><span>2</span></div>
            <div className="step-line"></div>
            <div className="step"><span>3</span></div>
          </div>

          <h2>Choose Your Platform</h2>
          <p className="subtitle">اختر منصة متجرك</p>

          <div className="platform-grid">
            {platforms.map((p) => (
              <button
                key={p.id}
                className="platform-card"
                onClick={() => {
                  setPlatform(p);
                  if (p.id === 'salla') {
                    handleSallaOAuth();
                  } else {
                    setStep('manual');
                  }
                }}
              >
                <span className="platform-icon">{p.icon}</span>
                <span className="platform-name">{p.name}</span>
                {p.nameAr && <span className="platform-name-ar">{p.nameAr}</span>}
              </button>
            ))}
          </div>

          <div className="info-box">
            <span className="info-icon">💡</span>
            <p>Select where your store is hosted to get started</p>
          </div>
        </div>
      )}

      {/* Step 2a: OAuth Waiting */}
      {step === 'waiting' && (
        <div className="card">
          <div className="step-indicator">
            <div className="step done"><span>✓</span></div>
            <div className="step-line active"></div>
            <div className="step active"><span>2</span></div>
            <div className="step-line"></div>
            <div className="step"><span>3</span></div>
          </div>

          <div className="waiting-section">
            <div className="waiting-icon">🔐</div>
            <h2>Complete Login</h2>
            <p className="subtitle">أكمل تسجيل الدخول في المتصفح</p>
            <div className="spinner"></div>
          </div>

          <div className="help-box">
            <h4>📋 Steps / الخطوات:</h4>
            <ol>
              <li>Log in to your Salla account<br/><span className="ar">سجل دخولك في سلة</span></li>
              <li>Click "Allow" to approve<br/><span className="ar">اضغط "موافق" للسماح</span></li>
              <li>You'll return here automatically<br/><span className="ar">ستعود هنا تلقائياً</span></li>
            </ol>
          </div>

          <button onClick={resetApp} className="btn-link">
            ← Cancel and start over
          </button>
        </div>
      )}

      {/* Step 2b: Manual Setup */}
      {step === 'manual' && (
        <div className="card">
          <div className="step-indicator">
            <div className="step done"><span>✓</span></div>
            <div className="step-line active"></div>
            <div className="step active"><span>2</span></div>
            <div className="step-line"></div>
            <div className="step"><span>3</span></div>
          </div>

          <div className="platform-header">
            <span className="selected-icon">{platform?.icon}</span>
            <div>
              <h2>{platform?.name}</h2>
              <p className="subtitle">Enter your store URL / أدخل رابط متجرك</p>
            </div>
          </div>

          <form onSubmit={handleManualSetup}>
            <div className="input-group">
              <label>Store Website Address</label>
              <input
                type="text"
                value={storeDomain}
                onChange={(e) => setStoreDomain(e.target.value)}
                placeholder="yourstore.com"
                className="input-field"
                autoFocus
                disabled={loading}
              />
              <span className="input-hint">Example: myshop.com (without https://)</span>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  Connecting...
                </>
              ) : (
                <>Connect Store / ربط المتجر</>
              )}
            </button>
          </form>

          <button onClick={resetApp} className="btn-link" disabled={loading}>
            ← Choose different platform
          </button>
        </div>
      )}

      {/* Step 3: Complete */}
      {step === 'complete' && (
        <div className="card success">
          <div className="step-indicator">
            <div className="step done"><span>✓</span></div>
            <div className="step-line done"></div>
            <div className="step done"><span>✓</span></div>
            <div className="step-line done"></div>
            <div className="step done"><span>✓</span></div>
          </div>

          <div className="success-section">
            <div className="success-icon">🎉</div>
            <h2>You're All Set!</h2>
            <p className="subtitle">تم الإعداد بنجاح!</p>
          </div>

          <div className="code-section">
            <h3>📋 Copy this code:</h3>
            <p className="code-subtitle">انسخ هذا الكود</p>
            <div className="code-box">
              <code>{embedCode}</code>
            </div>
            <button onClick={copyToClipboard} className={`btn-copy ${copied ? 'copied' : ''}`}>
              {copied ? '✓ Copied! / تم النسخ' : '📋 Copy Code / نسخ الكود'}
            </button>
          </div>

          <div className="instructions-box">
            <h4>📍 Where to paste:</h4>
            
            {platform?.id === 'salla' && (
              <div className="instruction-item">
                <p><strong>Salla Dashboard:</strong></p>
                <p>Settings → Custom Code → Paste before &lt;/body&gt;</p>
                <p className="ar">الإعدادات ← الأكواد المخصصة ← قبل &lt;/body&gt;</p>
              </div>
            )}
            
            {platform?.id === 'shopify' && (
              <div className="instruction-item">
                <p><strong>Shopify Admin:</strong></p>
                <p>Online Store → Themes → Edit Code → theme.liquid</p>
                <p>Paste before &lt;/body&gt;</p>
              </div>
            )}
            
            {platform?.id === 'woocommerce' && (
              <div className="instruction-item">
                <p><strong>WordPress Admin:</strong></p>
                <p>Appearance → Theme Editor → footer.php</p>
                <p>Paste before &lt;/body&gt;</p>
              </div>
            )}
            
            {platform?.id === 'custom' && (
              <div className="instruction-item">
                <p><strong>Any HTML page:</strong></p>
                <p>Paste before the &lt;/body&gt; tag</p>
                <p className="ar">الصق الكود قبل &lt;/body&gt;</p>
              </div>
            )}
          </div>

          <div className="success-tips">
            <h4>✨ What's Next:</h4>
            <ul>
              <li>Chat button will appear on your site</li>
              <li>Customers can chat 24/7</li>
              <li>AI answers questions automatically</li>
            </ul>
          </div>

          <button onClick={resetApp} className="btn-secondary">
            + Add Another Store
          </button>
        </div>
      )}

      {/* Error State */}
      {step === 'error' && (
        <div className="card error">
          <div className="error-section">
            <div className="error-icon">⚠️</div>
            <h2>Oops! Something went wrong</h2>
            <p className="error-message">{error}</p>
          </div>

          <div className="help-box">
            <h4>💡 Try these:</h4>
            <ul>
              <li>Check your internet connection</li>
              <li>Verify the store URL is correct</li>
              <li>Try again in a moment</li>
            </ul>
          </div>

          <button onClick={resetApp} className="btn-primary">
            Try Again / حاول مرة أخرى
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="footer">
        <p>Need help? / تحتاج مساعدة؟</p>
        <a href="mailto:support@example.com">support@example.com</a>
      </div>
    </div>
  );
}
