import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import './style.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

// Works without internet after the first visit, and picks up new versions by itself.
registerSW({ immediate: true });
// Files saved by the first version of the app, before React.
if ('caches' in window) caches.delete('coinda-files').catch(() => {});
