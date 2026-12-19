import { useState } from 'react';
import type { AudioState } from '../systems/AudioManager';
import { audioManager } from '../systems/AudioManager';
import { progressManager } from '../systems/ProgressManager';
import { ScrapbookPaper, WashiTape } from './scrapbook';

interface SettingsModalProps {
  open: boolean;
  showJoystick: boolean;
  audioState: AudioState;
  onToggleJoystick: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  showJoystick,
  audioState,
  onToggleJoystick,
  onClose,
}: SettingsModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!open) {
    return null;
  }

  const handleClose = () => {
    setConfirmingReset(false);
    onClose();
  };

  const handleConfirmReset = () => {
    progressManager.resetProgress();
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop sb-overlay"
      onPointerDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <ScrapbookPaper variant="cream" stacked className="dialog-card sb-dialog-card">
        <WashiTape color="yellow" rotation={-4} width={78} style={{ top: '-8px', right: '26px' }} />

        <div className="dialog-card__speaker">Pengaturan Dunia</div>
        <h2 id="settings-title" className="dialog-card__title">
          Settings
        </h2>

        <div className="settings-row">
          <span>Musik & Efek Suara</span>
          <button
            type="button"
            className={`hud-pill-btn ${!audioState.muted ? 'hud-pill-btn--active' : ''}`}
            onClick={() => audioManager.toggleMute()}
          >
            {audioState.muted ? 'Muted 🔇' : 'Aktif 🎵'}
          </button>
        </div>

        <label className="settings-row">
          <span>Volume Musik ({Math.round(audioState.volume * 100)}%)</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(audioState.volume * 100)}
            onChange={(e) => audioManager.setVolume(Number(e.target.value) / 100)}
            className="volume-slider"
          />
        </label>

        <div className="settings-row">
          <span>Virtual Joystick (Mobile / Tablet)</span>
          <button
            type="button"
            className={`hud-pill-btn ${showJoystick ? 'hud-pill-btn--active' : ''}`}
            onClick={onToggleJoystick}
          >
            {showJoystick ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="settings-divider" />

        {!confirmingReset ? (
          <div className="settings-row">
            <span>Reset Progres Petualangan</span>
            <button
              type="button"
              className="danger-btn"
              onClick={() => setConfirmingReset(true)}
            >
              Reset Progres
            </button>
          </div>
        ) : (
          <div className="reset-confirm-box">
            <p className="reset-confirm-box__text">
              Yakin ingin mengulang progres dari awal? Semua lokasi yang sudah terbuka akan kembali terkunci kecuali Welcome Garden.
            </p>
            <div className="dialog-card__actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setConfirmingReset(false)}
              >
                Batal
              </button>
              <button type="button" className="danger-btn" onClick={handleConfirmReset}>
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        )}

        <div className="dialog-card__actions">
          <button type="button" className="sb-btn sb-btn--pink" onClick={handleClose}>
            Selesai
          </button>
        </div>
      </ScrapbookPaper>
    </div>
  );
}
