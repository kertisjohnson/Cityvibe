# CityVibe PWA Setup Guide

This guide walks you through completing the PWA setup for CityVibe.

## ✅ What's Already Done

- [x] `vite.config.ts` updated with PWA plugin configuration
- [x] `package.json` updated with PWA dependencies
- [x] `index.html` updated with PWA meta tags and service worker registration
- [x] `src/components/PWAUpdatePrompt.tsx` created for update notifications
- [x] `src/serviceWorkerHandler.ts` created for service worker logic
- [x] `public/robots.txt` created

## 📦 Next Steps

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `vite-plugin-pwa` - PWA plugin for Vite
- `workbox-window` - Workbox window client library

### 2. Create App Icons

You need to generate app icons and place them in `public/img/`:

**Required files:**
- `icon-192x192.png` - App icon (192×192px)
- `icon-512x512.png` - App icon (512×512px)
- `icon-maskable-192x192.png` - Maskable icon for Android (192×192px)
- `icon-maskable-512x512.png` - Maskable icon for Android (512×512px)
- `icon-96x96.png` - Shortcut icon (96×96px)
- `favicon.ico` - Favicon

**Tools to generate icons:**
- https://www.pwabuilder.com/ (recommended)
- https://favicon-generator.org/
- https://iconifier.com/ (for maskable icons)

Or use this template design:
```
Background: #0A0E27 (dark blue)
Foreground: #00D9FF (cyan) + #FF2D78 (pink) gradient
Shape: Circle or rounded square
Text: "📍" or stylized "CV"
```

### 3. Create Screenshots

Add screenshots to `public/img/`:
- `screenshot-1.png` (540×720px) - Narrow/mobile screenshot
- `screenshot-2.png` (1280×720px) - Wide/desktop screenshot

Screenshots should show:
- The app feed/main interface
- Key features (messaging, marketplace, etc.)

### 4. Update App.tsx

Add the PWA update prompt to your main App component:

```typescript
import PWAUpdatePrompt from './components/PWAUpdatePrompt';
import { setupServiceWorkerUpdater } from './serviceWorkerHandler';

export default function App() {
  // Initialize service worker updater on mount
  useEffect(() => {
    setupServiceWorkerUpdater();
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      <PWAUpdatePrompt />
      {/* ... rest of app ... */}
    </div>
  );
}
```

### 5. Build the PWA

```bash
npm run build
```

This generates:
- `dist/` - Production build
- `dist/sw.js` - Service worker with caching strategies
- `dist/manifest.json` - PWA manifest file

### 6. Test Locally

```bash
# Preview the build
npm run preview

# Then open: http://localhost:4173

# Test in DevTools:
# 1. Open Chrome DevTools (F12)
# 2. Go to Application tab
# 3. Check "Service Workers" section (should show "activated and running")
# 4. Check "Manifest" tab
# 5. Test offline mode: Network tab → set to "Offline"
```

### 7. Deploy to Production

#### Option A: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase project
firebase init hosting

# Deploy
npm run build
firebase deploy --only hosting
```

#### Option B: Vercel

```bash
npm install -g vercel
vercel deploy --prod
```

#### Option C: Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

## 🎯 PWA Features Enabled

✅ **Offline Support** - Works when user is offline
✅ **Install Prompt** - "Add to Home Screen" on mobile/desktop
✅ **Standalone Mode** - App runs without browser chrome
✅ **App Icons** - Custom app icon on home screen
✅ **Splash Screen** - Loading screen on app launch
✅ **Service Worker** - Background caching and sync
✅ **Auto-Update** - Checks for app updates every hour
✅ **App Shortcuts** - Quick launch shortcuts (Feed, Messages)
✅ **Push Notifications** - Foundation ready (requires backend setup)

## 🧪 Testing Checklist

- [ ] `npm install` completes successfully
- [ ] `npm run build` completes without errors
- [ ] `npm run preview` starts local server
- [ ] App works offline (DevTools Network → Offline)
- [ ] Service Worker shows "activated and running"
- [ ] Manifest JSON loads and displays correctly
- [ ] App can be installed from browser (mobile/desktop)
- [ ] App launcher shortcut works (Feed, Messages)
- [ ] App update detection works (modify code → rebuild → should prompt)
- [ ] Icons display correctly on home screen
- [ ] Splash screen shows on app launch

## 📱 Installation Instructions for Users

### iOS
1. Open CityVibe in Safari
2. Tap the Share button (box with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Name the app "CityVibe"
5. Tap "Add"

### Android
1. Open CityVibe in Chrome
2. Tap the menu (3 dots)
3. Tap "Install app" or "Add to Home screen"
4. Confirm installation

### Desktop (Windows/Mac/Linux)
1. Open CityVibe in Chrome, Edge, or brave
2. Look for install icon in the address bar
3. Click the install icon
4. Confirm the installation

## 🔗 Useful Resources

- [PWA Builder Docs](https://www.pwabuilder.com/)
- [Workbox Documentation](https://developers.google.com/web/tools/workbox)
- [MDN PWA Guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Can I Use PWA](https://caniuse.com/pwa)

## 🚨 Troubleshooting

### Service Worker not registering
```
Error: "Service Worker registration failed"
Solution: Check browser console for errors. Ensure HTTPS is used in production.
```

### Icons not showing
```
Ensure icons are in public/img/ directory
Check manifest.json paths are correct
Icons must be PNG format with transparency (for maskable icons)
```

### App not installable
```
Check manifest.json is valid
Ensure icons meet size requirements
Service Worker must be registered
Must be served over HTTPS
```

### Changes not reflecting after update
```
Clear browser cache (Ctrl+Shift+Delete)
Uninstall app from home screen
Reinstall from browser
```

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review PWA Builder documentation
3. Check browser DevTools Application tab
4. Consult MDN PWA documentation

---

**Happy PWA building! 🚀**
