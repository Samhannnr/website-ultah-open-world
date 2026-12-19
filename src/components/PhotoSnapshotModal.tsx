import { useState } from 'react';
import { gameInputBridge } from '../game/systems/InputBridge';
import {
  composePolaroidPng,
  saveSnapshotToAlbum,
  triggerDataUrlDownload,
} from '../systems/SnapshotStorage';
import { ScrapbookPaper, WashiTape } from './scrapbook';

interface PhotoSnapshotModalProps {
  open: boolean;
  imageDataUrl?: string | null;
  locationLabel?: string;
  takenAtLabel?: string;
  onClose: () => void;
}

function EmbraceKissFallbackIllustration() {
  return (
    <svg
      viewBox="0 0 320 240"
      className="sb-snapshot-photo"
      role="img"
      aria-label="Ilustrasi Farell merangkul dan mencium pipi Dirra"
    >
      <defs>
        <linearGradient id="snapBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD6E7" />
          <stop offset="55%" stopColor="#FFF8ED" />
          <stop offset="100%" stopColor="#BFE8CF" />
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#snapBg)" />
      <ellipse cx="160" cy="196" rx="84" ry="18" fill="rgba(73,59,89,0.14)" />
      {/* Floating hearts */}
      <text x="152" y="54" fontSize="24" fill="#E25A90">♥</text>
      <text x="122" y="70" fontSize="15" fill="#F49AC1">♥</text>
      <text x="184" y="68" fontSize="14" fill="#F49AC1">♥</text>
      {/* Dirra (left) */}
      <g transform="translate(132, 126)">
        <rect x="-13" y="22" width="11" height="26" rx="5" fill="#28324A" />
        <rect x="2" y="22" width="11" height="26" rx="5" fill="#28324A" />
        <rect x="-16" y="-4" width="32" height="32" rx="10" fill="#7C2338" />
        <rect x="-9" y="-2" width="18" height="28" rx="6" fill="#FFF8ED" />
        <circle cx="0" cy="-26" r="22" fill="#2D2648" />
        <ellipse cx="2" cy="-23" rx="14" ry="13" fill="#FFE1CF" />
        <circle cx="-6" cy="-19" r="3.5" fill="rgba(255,132,174,0.8)" />
        <circle cx="9" cy="-19" r="3.5" fill="rgba(255,132,174,0.8)" />
        <path d="M-5 -24 Q-3 -27 -1 -24 M4 -24 Q6 -27 8 -24" stroke="#493B59" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M-2 -18 Q2 -15 6 -18" stroke="#493B59" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="-6" cy="-40" r="4.5" fill="#89C2D9" stroke="#2D2648" strokeWidth="1.5" />
        <circle cx="6" cy="-40" r="4.5" fill="#89C2D9" stroke="#2D2648" strokeWidth="1.5" />
      </g>
      {/* Farell (right, leaning in to kiss & arm around shoulder) */}
      <g transform="translate(174, 126) rotate(-4)">
        <rect x="-13" y="22" width="12" height="26" rx="5" fill="#1E2027" />
        <rect x="2" y="22" width="12" height="26" rx="5" fill="#1E2027" />
        <rect x="-17" y="-5" width="34" height="33" rx="10" fill="#B7C0CE" />
        <rect x="-9" y="-3" width="18" height="29" rx="6" fill="#22242B" />
        {/* Arm around Dirra's shoulder */}
        <rect x="-46" y="-2" width="34" height="9" rx="4.5" fill="#B7C0CE" />
        <circle cx="-46" cy="2.5" r="4.5" fill="#FFE0CC" />
        {/* Head leaning left */}
        <g transform="translate(-8, -28)">
          <ellipse cx="0" cy="3" rx="17" ry="16" fill="#FFE0CC" />
          <path d="M-16 -2 Q-12 -18 2 -18 Q16 -17 17 -2 Q10 -10 0 -10 Q-10 -10 -16 -2 Z" fill="#1B1D24" />
          <path d="M-9 -9 Q-14 -3 -10 3" stroke="#1B1D24" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M9 -9 Q14 -3 10 3" stroke="#1B1D24" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M-9 2 Q-7 -1 -5 2 M1 2 Q3 -1 5 2" stroke="#332C44" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <circle cx="-6" cy="8" r="2.6" fill="#E8739A" />
        </g>
      </g>
    </svg>
  );
}

export function PhotoSnapshotModal({
  open,
  imageDataUrl,
  locationLabel = 'Welcome Garden',
  takenAtLabel = 'CLICK! 📷',
  onClose,
}: PhotoSnapshotModalProps) {
  const [saving, setSaving] = useState(false);

  if (!open) {
    return null;
  }

  const handleSaveToMemory = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const composed = await composePolaroidPng(imageDataUrl, locationLabel, takenAtLabel);
      saveSnapshotToAlbum({
        imageDataUrl: composed || imageDataUrl || '',
        locationLabel,
        takenAtLabel,
      });
      gameInputBridge.showToast('Fotonya udah kesimpen di Album Berdua di Memory Gallery! 📸♥', 'celebrate');
    } finally {
      setSaving(false);
      onClose();
    }
  };

  const handleDownloadPng = async () => {
    const composed = await composePolaroidPng(imageDataUrl, locationLabel, takenAtLabel);
    if (composed) {
      triggerDataUrlDownload(composed, `dirra-farell-${Date.now()}.png`);
      gameInputBridge.showToast('Foto Polaroid diunduh ke perangkat! 📥✨', 'warm');
    }
  };

  return (
    <div
      className="modal-backdrop sb-overlay"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Foto Polaroid Bersama Farell"
    >
      <ScrapbookPaper variant="cream" stacked className="sb-snapshot-card">
        <WashiTape
          color="yellow"
          rotation={-6}
          width={78}
          style={{ top: '-9px', left: '50%', transform: 'translateX(-50%) rotate(-6deg)' }}
        />
        <div className="sb-snapshot-frame">
          <div className="sb-snapshot-scene">
            {imageDataUrl ? (
              <img
                src={imageDataUrl}
                alt="Hasil foto Dirra dan Farell sedang berpelukan dan berciuman di taman"
                className="sb-snapshot-photo"
              />
            ) : (
              <EmbraceKissFallbackIllustration />
            )}
            <span className="sb-snapshot-sticker" aria-hidden="true">
              Hug &amp; Kiss ♥
            </span>
          </div>
          <div className="sb-snapshot-caption">
            <span>Dirra &amp; Farell · {locationLabel}</span>
            <span className="sb-stamp">{takenAtLabel}</span>
          </div>
        </div>
        <div className="sb-snapshot-actions">
          <button
            type="button"
            className="sb-btn sb-btn--pink"
            disabled={saving}
            onClick={handleSaveToMemory}
          >
            {saving ? 'Menyimpan...' : 'Simpan ke Kenangan ✨'}
          </button>
          <button type="button" className="sb-btn sb-btn--mint" onClick={handleDownloadPng}>
            Unduh PNG 📥
          </button>
        </div>
      </ScrapbookPaper>
    </div>
  );
}
