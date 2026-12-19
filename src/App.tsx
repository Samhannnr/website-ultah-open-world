import { useEffect, useState } from 'react';
import { CinematicDialogBox } from './components/CinematicDialogBox';
import { DialogModal } from './components/DialogModal';
import { FarellInteractButton } from './components/FarellInteractButton';
import { FarellInteractMenu } from './components/FarellInteractMenu';
import { GameCanvas } from './components/GameCanvas';
import { InteractButton } from './components/InteractButton';
import { OrientationPrompt } from './components/OrientationPrompt';
import { PhotoSnapshotModal } from './components/PhotoSnapshotModal';
import { PlayerHud } from './components/PlayerHud';
import { QuestPanel } from './components/QuestPanel';
import { SceneWipe, ScrapbookToast } from './components/scrapbook';
import { SettingsModal } from './components/SettingsModal';
import { VirtualJoystick } from './components/VirtualJoystick';
import { WelcomeBanner } from './components/WelcomeBanner';
import { isPrototypeP0Mode } from './game/config/gameConfig';
import {
  gameInputBridge,
  type PhotoSnapshotState,
} from './game/systems/InputBridge';
import { BirthdayCastlePage } from './pages/BirthdayCastlePage';
import { GalleryPage } from './pages/GalleryPage';
import { InvitationScreen } from './pages/InvitationScreen';
import { LittleThingsPage } from './pages/LittleThingsPage';
import { MemoryTrailPage } from './pages/MemoryTrailPage';
import { audioManager, type AudioState } from './systems/AudioManager';
import {
  isCurrentlyFullscreen,
  isFullscreenSupported,
  toggleFullscreenMode,
} from './systems/FullscreenHelper';
import { progressManager } from './systems/ProgressManager';
import type { DialogPayload, GameProgressState, LocationId } from './types/game';

const SCENE_WIPE_LABELS: Record<LocationId | 'world', string> = {
  world: 'Membuka Welcome Garden ✿',
  welcome_garden: 'Welcome Garden ✿',
  memory_gallery: 'Membuka The Little Gallery 📷',
  little_things_house: 'Membuka Little Things House 🏡',
  memory_trail: 'Membuka Memory Trail ✨',
  birthday_castle: 'Menuju Birthday Castle 🎂',
};

function detectTouchOrCompact(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse || window.innerWidth <= 1024;
}

export function App() {
  const [enteredWorld, setEnteredWorld] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);
  const [showJoystick, setShowJoystick] = useState<boolean>(() => detectTouchOrCompact());
  const [progress, setProgress] = useState<GameProgressState>(() => progressManager.getState());
  const [audioState, setAudioState] = useState<AudioState>(() => audioManager.getState());
  const [activeDialog, setActiveDialog] = useState<DialogPayload | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [farellMenuOpen, setFarellMenuOpen] = useState(false);
  const [photoSnapshot, setPhotoSnapshot] = useState<PhotoSnapshotState>({ open: false });
  const [cinematicActive, setCinematicActive] = useState(false);
  const [activeLocation, setActiveLocation] = useState<LocationId | null>(null);
  const [wipeLabel, setWipeLabel] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isCurrentlyFullscreen());
  const canFullscreen = isFullscreenSupported();

  const triggerWipe = (label: string, onMidpoint?: () => void) => {
    setWipeLabel(label);
    if (onMidpoint) {
      window.setTimeout(onMidpoint, 220);
    }
    window.setTimeout(() => {
      setWipeLabel((current) => (current === label ? null : current));
    }, 690);
  };

  useEffect(() => {
    const unsubProgress = progressManager.subscribe(setProgress);
    const unsubAudio = audioManager.subscribe(setAudioState);
    const unsubDialog = gameInputBridge.subscribeDialog(setActiveDialog);
    const unsubLocation = gameInputBridge.subscribeEnterLocation((locId) => {
      triggerWipe(SCENE_WIPE_LABELS[locId], () => setActiveLocation(locId));
    });
    const unsubFarellMenu = gameInputBridge.subscribeFarellMenuToggle(() => {
      setFarellMenuOpen((prev) => !prev);
    });
    const unsubPhoto = gameInputBridge.subscribePhotoSnapshot(setPhotoSnapshot);
    const unsubCinematic = gameInputBridge.subscribeCinematic((c) => {
      setCinematicActive(c.active);
    });

    const onResize = () => {
      if (window.innerWidth <= 1024) {
        setShowJoystick(true);
      }
      setIsFullscreen(isCurrentlyFullscreen());
    };
    const onFullscreenChange = () => setIsFullscreen(isCurrentlyFullscreen());
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      unsubProgress();
      unsubAudio();
      unsubDialog();
      unsubLocation();
      unsubFarellMenu();
      unsubPhoto();
      unsubCinematic();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    gameInputBridge.setUiModalOpen(!enteredWorld || settingsOpen || activeLocation !== null);
  }, [enteredWorld, settingsOpen, activeLocation]);

  useEffect(() => {
    gameInputBridge.setFarellMenuOpen(farellMenuOpen);
  }, [farellMenuOpen]);

  const handleOpenWorld = () => {
    triggerWipe(SCENE_WIPE_LABELS.world, () => {
      setEnteredWorld(true);
      setShowWelcomeBanner(true);
    });
  };

  const handleCloseLocation = () => {
    triggerWipe('Kembali ke Taman 🌿', () => {
      setActiveLocation(null);
    });
  };

  const p0Mode = isPrototypeP0Mode();

  if (p0Mode) {
    return (
      <main className="app-shell">
        <header className="p0-corner-panel">
          <h1 className="p0-corner-panel__title">Phase 2.5 — P0 Visual Prototype</h1>
          <p className="p0-corner-panel__meta">
            Natural Stone Path • Pink &amp; Green Trees • Organic Pond • Unified Bridge • 2.5D Cottage • Dirra Scale
          </p>
          <a href="/" className="hud-pill-btn p0-corner-panel__back">
            ← Kembali ke Game Utama
          </a>
        </header>
        <GameCanvas />
      </main>
    );
  }

  if (!enteredWorld) {
    return (
      <main className="app-shell">
        <InvitationScreen onOpenWorld={handleOpenWorld} />
        {wipeLabel ? <SceneWipe label={wipeLabel} /> : null}
      </main>
    );
  }

  return (
    <main className="app-shell">
      {!cinematicActive && (
        <div className="hud-top-bar">
          <PlayerHud progress={progress} />
          <QuestPanel progress={progress} />
          <div className="top-right-controls" onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`hud-pill-btn ${!audioState.muted ? 'hud-pill-btn--active' : ''}`}
              onClick={() => audioManager.toggleMute()}
              aria-label={audioState.muted ? 'Unmute music' : 'Mute music'}
            >
              {audioState.muted ? '🔇 Muted' : '🎵 Music'}
            </button>
            <button
              type="button"
              className={`hud-pill-btn ${showJoystick ? 'hud-pill-btn--active' : ''}`}
              onClick={() => setShowJoystick((prev) => !prev)}
            >
              {showJoystick ? 'Joystick: ON' : 'Joystick: OFF'}
            </button>
            {canFullscreen && (
              <button
                type="button"
                className={`hud-pill-btn ${isFullscreen ? 'hud-pill-btn--active' : ''}`}
                onClick={() => void toggleFullscreenMode()}
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
              >
                {isFullscreen ? '⛶ Exit' : '⛶ Full'}
              </button>
            )}
            <button
              type="button"
              className="hud-pill-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
            >
              ⚙ Settings
            </button>
          </div>
        </div>
      )}

      <GameCanvas />

      <WelcomeBanner
        visible={showWelcomeBanner && !cinematicActive}
        onDismiss={() => setShowWelcomeBanner(false)}
      />

      <OrientationPrompt />

      <ScrapbookToast />

      {showJoystick && !cinematicActive && <VirtualJoystick />}
      {!cinematicActive && (
        <div className="sb-mobile-actions">
          <FarellInteractButton />
          <InteractButton />
        </div>
      )}

      <CinematicDialogBox />

      <DialogModal
        dialog={activeDialog}
        onClose={() => gameInputBridge.openDialog(null)}
      />

      <FarellInteractMenu
        open={farellMenuOpen}
        onClose={() => setFarellMenuOpen(false)}
      />

      <PhotoSnapshotModal
        open={photoSnapshot.open}
        imageDataUrl={photoSnapshot.imageDataUrl}
        locationLabel={photoSnapshot.locationLabel}
        takenAtLabel={photoSnapshot.takenAtLabel}
        onClose={() => gameInputBridge.setPhotoSnapshotOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        showJoystick={showJoystick}
        audioState={audioState}
        onToggleJoystick={() => setShowJoystick((prev) => !prev)}
        onClose={() => setSettingsOpen(false)}
      />

      {activeLocation === 'memory_gallery' && (
        <GalleryPage progress={progress} onClose={handleCloseLocation} />
      )}
      {activeLocation === 'little_things_house' && (
        <LittleThingsPage progress={progress} onClose={handleCloseLocation} />
      )}
      {activeLocation === 'memory_trail' && (
        <MemoryTrailPage progress={progress} onClose={handleCloseLocation} />
      )}
      {activeLocation === 'birthday_castle' && (
        <BirthdayCastlePage progress={progress} onClose={handleCloseLocation} />
      )}

      {wipeLabel ? <SceneWipe label={wipeLabel} /> : null}
    </main>
  );
}

export default App;
