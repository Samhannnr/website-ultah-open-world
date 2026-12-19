/**
 * Requests browser fullscreen mode (hiding mobile Chrome's top URL bar) and
 * attempts to lock landscape orientation when supported by the device.
 */
export function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  return Boolean(
    document.fullscreenEnabled && (el.requestFullscreen || el.webkitRequestFullscreen),
  );
}

export function isCurrentlyFullscreen(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
}

export async function enterFullscreenAndLandscape(): Promise<void> {
  if (typeof document === 'undefined') {
    return;
  }
  try {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    if (!isCurrentlyFullscreen()) {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    }
  } catch {
    // Ignore on browsers that disallow programmatic fullscreen
  }

  try {
    const orientation = window.screen?.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation?.lock && window.innerWidth <= 1024) {
      await orientation.lock('landscape');
    }
  } catch {
    // Orientation lock is optional and only supported in fullscreen on some mobile browsers
  }
}

export async function toggleFullscreenMode(): Promise<void> {
  if (typeof document === 'undefined') {
    return;
  }
  try {
    if (isCurrentlyFullscreen()) {
      const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } else {
      await enterFullscreenAndLandscape();
    }
  } catch {
    // Ignore
  }
}
