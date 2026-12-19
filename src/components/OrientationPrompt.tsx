import { useEffect, useState } from 'react';
import { ScrapbookPaper } from './scrapbook';

function isMobilePortrait(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return (coarse || window.innerWidth <= 900) && window.innerHeight > window.innerWidth;
}

/**
 * Gentle, dismissible hint on mobile portrait screens recommending landscape
 * orientation for the best isometric exploration experience.
 */
export function OrientationPrompt() {
  const [portrait, setPortrait] = useState<boolean>(() => isMobilePortrait());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const update = () => {
      const nextPortrait = isMobilePortrait();
      setPortrait(nextPortrait);
      if (!nextPortrait) {
        setDismissed(false);
      }
    };
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  if (!portrait || dismissed) {
    return null;
  }

  return (
    <div className="sb-orientation-banner" role="status" aria-live="polite">
      <ScrapbookPaper variant="cream" className="sb-orientation-card">
        <span className="sb-orientation-icon" aria-hidden="true">📱↻</span>
        <div className="sb-orientation-text">
          <strong>Lebih nyaman mode Landscape!</strong>
          <span>Putar HP kamu ke samping biar taman &amp; tombolnya lebih lega.</span>
        </div>
        <button
          type="button"
          className="sb-btn sb-btn--mint sb-btn--sm"
          onClick={() => setDismissed(true)}
        >
          Oke
        </button>
      </ScrapbookPaper>
    </div>
  );
}
