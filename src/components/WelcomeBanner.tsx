import { useEffect } from 'react';
import { ScrapbookPaper, WashiTape } from './scrapbook';

interface WelcomeBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

/**
 * Scene 2 — Welcome to Your World pinned scrapbook note banner.
 * Appears right after entering the world without blocking player controls.
 */
export function WelcomeBanner({ visible, onDismiss }: WelcomeBannerProps) {
  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = window.setTimeout(onDismiss, 7000);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <div className="welcome-toast sb-welcome-wrap" role="status" aria-live="polite">
      <ScrapbookPaper variant="pink" className="sb-welcome-note">
        <WashiTape
          color="yellow"
          rotation={-3}
          width={64}
          style={{ top: '-8px', left: '50%', transform: 'translateX(-50%) rotate(-3deg)' }}
        />
        <div className="sb-welcome-note__badge">
          ✿ Hai, Sayang!
        </div>
        <p className="sb-welcome-note__text">
          Welcome, Sayang! Hehe, akhirnya kamu masuk juga. Aku bikin tempat kecil ini khusus buat kamu, pelan-pelan aja jalan-jalannya ya. ♡
        </p>
        <button
          type="button"
          className="sb-btn sb-btn--mint sb-welcome-note__close"
          onClick={onDismiss}
          aria-label="Tutup pesan sambutan"
        >
          Ayo jalan-jalan!
        </button>
      </ScrapbookPaper>
    </div>
  );
}
