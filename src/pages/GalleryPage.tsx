import { useState } from 'react';
import {
  LocationAtmosphere,
  PolaroidCard,
  ScrapbookModal,
  ScrapbookPaper,
  StickerBadge,
  WashiTape,
  type TapeColor,
} from '../components/scrapbook';
import { GALLERY_PHOTOS, type GalleryPhotoItem } from '../data/birthdayContent';
import { audioManager } from '../systems/AudioManager';
import { progressManager } from '../systems/ProgressManager';
import {
  loadSavedSnapshots,
  removeSnapshotFromAlbum,
  triggerDataUrlDownload,
  type SavedPhotoSnapshot,
} from '../systems/SnapshotStorage';
import type { GameProgressState } from '../types/game';

interface GalleryPageProps {
  progress: GameProgressState;
  onClose: () => void;
}

const ROTATIONS = [-3.2, 2.4, -1.8, 3.1, -2.5, 1.9, -2.9, 2.2];
const TAPE_COLORS: TapeColor[] = ['pink', 'mint', 'yellow', 'lavender', 'blue'];

/**
 * Scene 3 — The Little Gallery ("Our Little Moments"):
 * Organic scrapbook album with scattered Polaroids, washi tape, stamps,
 * and an expressive pop-up Polaroid spotlight spread.
 */
export function GalleryPage({ progress, onClose }: GalleryPageProps) {
  const viewedIds = progress.completedItems.memory_gallery ?? [];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [savedSnapshots, setSavedSnapshots] = useState<SavedPhotoSnapshot[]>(() =>
    loadSavedSnapshots(),
  );
  const allViewed = GALLERY_PHOTOS.every((p) => viewedIds.includes(p.id));
  const isCompleted = progress.locations.memory_gallery === 'completed';

  const selectedPhoto: GalleryPhotoItem | null =
    selectedIndex !== null ? GALLERY_PHOTOS[selectedIndex] ?? null : null;

  const openPhotoAt = (index: number) => {
    const photo = GALLERY_PHOTOS[index];
    if (!photo) {
      return;
    }
    audioManager.playInteract();
    setSelectedIndex(index);
    progressManager.recordCompletedItem('memory_gallery', photo.id);

    const nextCount = viewedIds.includes(photo.id) ? viewedIds.length : viewedIds.length + 1;
    if (nextCount >= GALLERY_PHOTOS.length && !isCompleted) {
      audioManager.playCelebration();
      progressManager.completeLocation('memory_gallery');
    }
  };

  const handleBack = () => {
    audioManager.playClick();
    progressManager.returnToWorld();
    onClose();
  };

  return (
    <ScrapbookModal
      eyebrow="Scene 3 · Our Little Moments"
      title={`The Little Gallery (${viewedIds.length}/${GALLERY_PHOTOS.length})`}
      subtitle={
        isCompleted
          ? 'Semua foto udah kamu lihat — sekarang Little Things House udah kebuka! ★'
          : 'Ketuk tiap polaroidnya buat baca cerita di baliknya, ya.'
      }
      paperVariant="grid"
      tapeColor="pink"
      maxWidth={960}
      onClose={handleBack}
      headerExtra={
        <StickerBadge
          icon="camera"
          tone={isCompleted ? 'mint' : 'pink'}
          label={`${viewedIds.length}/${GALLERY_PHOTOS.length} dilihat`}
          rotation={3}
        />
      }
    >
      <LocationAtmosphere variant="gallery" />
      <div className="sb-gallery-board">
        {GALLERY_PHOTOS.map((photo, idx) => (
          <PolaroidCard
            key={photo.id}
            src={photo.imageUrl}
            alt={photo.title}
            title={photo.title}
            dateLabel={photo.dateLabel}
            tintColor={photo.tintColor}
            viewed={viewedIds.includes(photo.id)}
            active={selectedIndex === idx}
            rotation={ROTATIONS[idx % ROTATIONS.length]}
            tapeColor={TAPE_COLORS[idx % TAPE_COLORS.length]}
            onClick={() => openPhotoAt(idx)}
          />
        ))}
      </div>

      {savedSnapshots.length > 0 && (
        <section className="sb-saved-album" aria-label="Album Jepretan Bersama Farell">
          <div className="sb-saved-album__head">
            <span className="sb-ticket">Album Berdua Sama Farell 📸 ({savedSnapshots.length})</span>
            <span className="sb-stamp">TERSIMPAN ♥</span>
          </div>
          <div className="sb-saved-album__grid">
            {savedSnapshots.map((snap) => (
              <div key={snap.id} className="sb-saved-polaroid">
                {snap.imageDataUrl ? (
                  <img
                    src={snap.imageDataUrl}
                    alt={`Jepretan Dirra dan Farell di ${snap.locationLabel}`}
                    className="sb-saved-polaroid__img"
                  />
                ) : (
                  <div className="sb-saved-polaroid__empty">Foto Kenangan ♥</div>
                )}
                <div className="sb-saved-polaroid__actions">
                  <button
                    type="button"
                    className="sb-btn sb-btn--mint sb-btn--sm"
                    onClick={() =>
                      triggerDataUrlDownload(snap.imageDataUrl, `dirra-farell-${snap.id}.png`)
                    }
                  >
                    Unduh 📥
                  </button>
                  <button
                    type="button"
                    className="sb-btn sb-btn--soft sb-btn--sm"
                    onClick={() => setSavedSnapshots(removeSnapshotFromAlbum(snap.id))}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {allViewed && (
        <ScrapbookPaper variant="mint" className="sb-completion-ticket">
          <div className="sb-completion-ticket__text">
            <span className="sb-stamp sb-stamp--mint">UNLOCKED ★</span>
            <span>Semua foto di sini udah kebuka! Yuk mampir ke Little Things House.</span>
          </div>
          <button type="button" className="sb-btn sb-btn--mint" onClick={handleBack}>
            Balik ke Taman 🌿
          </button>
        </ScrapbookPaper>
      )}

      {selectedPhoto && selectedIndex !== null && (
        <div
          className="sb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedIndex(null);
            }
          }}
        >
          <ScrapbookPaper variant="cream" stacked className="sb-lightbox__spread">
            <WashiTape color="pink" rotation={-6} width={84} style={{ top: '-8px', left: '24px' }} />
            <WashiTape color="mint" rotation={5} width={76} style={{ top: '-7px', right: '42px' }} />

            <div className="sb-lightbox__polaroid">
              <div
                className="sb-lightbox__img-box"
                style={{ backgroundColor: selectedPhoto.tintColor }}
              >
                {selectedPhoto.imageUrl ? (
                  <img src={selectedPhoto.imageUrl} alt={selectedPhoto.title} />
                ) : (
                  <div className="sb-polaroid__placeholder">
                    <span className="sb-polaroid__placeholder-cam" aria-hidden="true">
                      ✿
                    </span>
                    <span className="sb-polaroid__placeholder-tag">
                      {selectedPhoto.dateLabel}
                    </span>
                  </div>
                )}
              </div>
              <div className="sb-lightbox__caption-hand">{selectedPhoto.title}</div>
            </div>

            <div className="sb-lightbox__story">
              <div className="sb-lightbox__meta">
                <span className="sb-ticket">Moment #{selectedIndex + 1}</span>
                <span className="sb-stamp">KEPT ♥</span>
              </div>
              <h3 className="sb-lightbox__heading">{selectedPhoto.caption}</h3>
              <ScrapbookPaper variant="lined" className="sb-lightbox__note">
                <p>{selectedPhoto.story}</p>
              </ScrapbookPaper>
              <div className="sb-lightbox__nav">
                <button
                  type="button"
                  className="sb-btn sb-btn--cream"
                  onClick={() =>
                    openPhotoAt((selectedIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length)
                  }
                >
                  ← Sebelumnya
                </button>
                <button
                  type="button"
                  className="sb-btn sb-btn--pink"
                  onClick={() => openPhotoAt((selectedIndex + 1) % GALLERY_PHOTOS.length)}
                >
                  Berikutnya →
                </button>
                <button
                  type="button"
                  className="sb-btn sb-btn--mint"
                  onClick={() => setSelectedIndex(null)}
                >
                  Tutup Foto
                </button>
              </div>
            </div>
          </ScrapbookPaper>
        </div>
      )}
    </ScrapbookModal>
  );
}
