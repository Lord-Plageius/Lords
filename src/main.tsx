import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker for offline asset and shell caching
registerSW({
  immediate: true,
  onOfflineReady() {
    console.log('[DARTH SYSTEM] Service worker active: Ready to hunt offline.');
  },
  onNeedRefresh() {
    console.log('[DARTH SYSTEM] New update available.');
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
