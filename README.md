# Salla OAuth Wizard - Desktop App

A cross-platform Electron application that allows merchants to:
1. Connect their Salla store via OAuth
2. Auto-register with the AI chatbot backend
3. Get a simple embed code to add to their website

## Features

- ✅ Cross-platform (Windows, Mac, Linux)
- ✅ Salla OAuth integration
- ✅ One-click setup wizard
- ✅ Auto-embed code generation
- ✅ Zero-config for merchants

## Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Development mode
npm run electron-dev

# Build for distribution
npm run dist
```

## Building

### Windows
```bash
npm run dist -- --win
```

### macOS
```bash
npm run dist -- --mac
```

### Linux
```bash
npm run dist -- --linux
```

## Project Structure

```
.
├── electron/
│   ├── main.js          # Electron main process
│   └── preload.cjs      # IPC preload script
├── src/renderer/
│   ├── App.jsx          # Main UI component
│   ├── App.css          # Styles
│   ├── main.jsx         # React entry
│   └── index.html       # HTML template
├── package.json         # Project config + build settings
├── vite.config.js       # Vite config
└── README.md
```

## Architecture

1. **Main Process** (Electron): Window management, OAuth callbacks
2. **Renderer Process** (React): UI wizard
3. **Backend** (Appwrite): Store registration

## Flow

1. User launches app
2. Clicks "Connect with Salla"
3. Browser opens Salla OAuth login
4. User approves access
5. OAuth redirect triggers Appwrite `store-register` function
6. Function stores credentials, returns `clientId`
7. App displays embed code
8. User copies and pastes into website

## OAuth Flow

```
User → App → Browser (Salla OAuth) → Appwrite (store-register) → App → Embed Code
```

## Testing

```bash
npm run electron-dev
# App opens with hot-reload
# Click "Connect with Salla"
# Complete OAuth in browser
# Embed code appears
```

## Packaging

Run `npm run dist` to build installers for all platforms:
- **Windows**: .exe installer + portable
- **Mac**: .dmg + .zip
- **Linux**: AppImage + .deb

## License

MIT
