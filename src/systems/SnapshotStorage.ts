export interface SavedPhotoSnapshot {
  id: string;
  imageDataUrl: string;
  locationLabel: string;
  takenAtLabel: string;
  createdAt: number;
}

const STORAGE_KEY = 'dirra_saved_snapshots_v1';
const MAX_SNAPSHOTS = 12;

export function loadSavedSnapshots(): SavedPhotoSnapshot[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPhotoSnapshot[]) : [];
  } catch {
    return [];
  }
}

export function saveSnapshotToAlbum(entry: Omit<SavedPhotoSnapshot, 'id' | 'createdAt'>): SavedPhotoSnapshot {
  const item: SavedPhotoSnapshot = {
    ...entry,
    id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
  };
  if (typeof window === 'undefined') {
    return item;
  }
  try {
    const existing = loadSavedSnapshots();
    const next = [item, ...existing].slice(0, MAX_SNAPSHOTS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return item;
}

export function removeSnapshotFromAlbum(id: string): SavedPhotoSnapshot[] {
  if (typeof window === 'undefined') {
    return [];
  }
  const next = loadSavedSnapshots().filter((s) => s.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

/**
 * Renders a complete Polaroid frame (white paper border, photo, caption, and Hug & Kiss stamp)
 * onto an offscreen canvas so downloads and saved album entries always look crisp.
 */
export async function composePolaroidPng(
  sourceDataUrl: string | null | undefined,
  locationLabel: string,
  takenAtLabel: string,
): Promise<string> {
  const width = 420;
  const height = 408;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return sourceDataUrl ?? '';
  }

  // Polaroid card background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(73, 59, 89, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, width - 3, height - 3);

  const px = 22;
  const py = 22;
  const pw = width - 44;
  const ph = 282;

  const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  grad.addColorStop(0, '#FFD6E7');
  grad.addColorStop(0.55, '#FFF8ED');
  grad.addColorStop(1, '#BFE8CF');
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, pw, ph);

  if (sourceDataUrl) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = sourceDataUrl;
      });
      const scale = Math.max(pw / img.width, ph / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
      ctx.restore();
    } catch {
      // Keep pastel backdrop if image load fails
    }
  }

  // Cute Hug & Kiss pill sticker
  ctx.fillStyle = 'rgba(255, 248, 237, 0.92)';
  ctx.beginPath();
  ctx.roundRect(px + pw - 122, py + ph - 36, 110, 26, 13);
  ctx.fill();
  ctx.strokeStyle = '#FFD6E7';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#D94C84';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Hug & Kiss ♥', px + pw - 67, py + ph - 18);

  // Caption line (top) & stamp badge (bottom-right) so they never overlap
  ctx.textAlign = 'left';
  ctx.fillStyle = '#493B59';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Dirra & Farell · ${locationLabel}`, 24, 338, width - 48);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#B44272';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(takenAtLabel, width - 24, 376, width - 48);

  return canvas.toDataURL('image/png');
}

export function triggerDataUrlDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
