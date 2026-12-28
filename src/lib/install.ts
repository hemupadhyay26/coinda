import { useSyncExternalStore } from 'react';

interface InstallEvent extends Event { prompt(): Promise<unknown> }

// Android offers to install once, often before React has drawn anything, so this listens from the start.
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
function setOffer(next: InstallEvent | null) {
  offer = next;
  listeners.forEach((tell) => tell());
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); setOffer(e as InstallEvent); });
addEventListener('appinstalled', () => setOffer(null));

export const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

const subscribe = (tell: () => void) => { listeners.add(tell); return () => listeners.delete(tell); };

/** install is only there when the browser can show its own install prompt. */
export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => offer);
  const install = event && (async () => { setOffer(null); await event.prompt(); });
  return { installed: isInstalled(), install };
}
