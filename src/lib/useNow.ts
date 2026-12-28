import { useCallback, useEffect, useState } from 'react';

/** The current time, checked every 30 seconds and when the app is opened again. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  const refresh = useCallback(() => setNow(new Date()), []);
  useEffect(() => {
    const onShow = () => { if (!document.hidden) refresh(); };
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onShow); };
  }, [refresh]);
  return { now, refresh };
}
