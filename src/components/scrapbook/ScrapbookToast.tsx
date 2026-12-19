import { useEffect, useState } from 'react';
import { gameInputBridge, type ToastPayload } from '../../game/systems/InputBridge';

export function ScrapbookToast() {
  const [toast, setToast] = useState<ToastPayload | null>(() => null);

  useEffect(() => {
    return gameInputBridge.subscribeToast((next) => {
      setToast(next);
    });
  }, []);

  if (!toast) {
    return null;
  }

  return (
    <div
      key={toast.id}
      className={`sb-toast ${toast.tone ? `sb-toast--${toast.tone}` : ''}`}
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
}
