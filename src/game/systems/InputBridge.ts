import type {
  CinematicDialogueLine,
  DialogPayload,
  FarellInteractionId,
  LocationId,
} from '../../types/game';

export interface JoystickVector {
  x: number;
  y: number;
  active: boolean;
}

export interface InteractPrompt {
  id: string;
  label: string;
  kind: 'animal' | 'door' | 'object';
  actionText?: string;
  locked?: boolean;
  locationId?: LocationId;
  candidateCount?: number;
}

export interface FarellPrompt {
  visible: boolean;
  label: string;
}

export interface ToastPayload {
  id: number;
  message: string;
  tone?: 'info' | 'warm' | 'celebrate';
  durationMs?: number;
}

export interface CinematicViewState {
  active: boolean;
  line: CinematicDialogueLine | null;
  stepIndex: number;
  totalSteps: number;
  canAdvance: boolean;
}

export interface PhotoSnapshotState {
  open: boolean;
  imageDataUrl?: string | null;
  locationLabel?: string;
  takenAtLabel?: string;
}

type PromptListener = (prompt: InteractPrompt | null) => void;
type InteractListener = () => void;
type DialogListener = (dialog: DialogPayload | null) => void;
type EnterLocationListener = (locationId: LocationId) => void;
type ToastListener = (toast: ToastPayload | null) => void;
type FarellPromptListener = (prompt: FarellPrompt | null) => void;
type FarellMenuToggleListener = () => void;
type FarellActionListener = (action: FarellInteractionId) => void;
type CinematicListener = (state: CinematicViewState) => void;
type PhotoSnapshotListener = (state: PhotoSnapshotState) => void;

/**
 * Shared bridge between Phaser scenes and React HUD / Dialog / Location overlays.
 */
class GameInputBridge {
  private joystick: JoystickVector = { x: 0, y: 0, active: false };
  private currentPrompt: InteractPrompt | null = null;
  private farellPrompt: FarellPrompt | null = null;
  private activeDialog: DialogPayload | null = null;
  private activeToast: ToastPayload | null = null;
  private toastSeq = 0;
  private toastTimer: number | null = null;
  private uiModalOpen = false;
  private farellMenuOpen = false;
  private photoSnapshotState: PhotoSnapshotState = {
    open: false,
    imageDataUrl: null,
  };
  private cinematicState: CinematicViewState = {
    active: false,
    line: null,
    stepIndex: 0,
    totalSteps: 0,
    canAdvance: true,
  };

  private promptListeners = new Set<PromptListener>();
  private interactListeners = new Set<InteractListener>();
  private cycleTargetListeners = new Set<InteractListener>();
  private dialogListeners = new Set<DialogListener>();
  private enterLocationListeners = new Set<EnterLocationListener>();
  private toastListeners = new Set<ToastListener>();
  private farellPromptListeners = new Set<FarellPromptListener>();
  private farellMenuToggleListeners = new Set<FarellMenuToggleListener>();
  private farellActionListeners = new Set<FarellActionListener>();
  private cinematicListeners = new Set<CinematicListener>();
  private cinematicAdvanceListeners = new Set<InteractListener>();
  private photoSnapshotListeners = new Set<PhotoSnapshotListener>();

  setJoystickVector(x: number, y: number, active: boolean): void {
    this.joystick = { x, y, active };
  }

  getJoystickVector(): JoystickVector {
    return this.joystick;
  }

  setUiModalOpen(open: boolean): void {
    this.uiModalOpen = open;
  }

  setFarellMenuOpen(open: boolean): void {
    this.farellMenuOpen = open;
  }

  setPhotoSnapshotOpen(
    open: boolean,
    meta?: Omit<PhotoSnapshotState, 'open'>,
  ): void {
    this.photoSnapshotState = open
      ? {
          open: true,
          imageDataUrl: meta?.imageDataUrl ?? null,
          locationLabel: meta?.locationLabel ?? 'Welcome Garden',
          takenAtLabel: meta?.takenAtLabel,
        }
      : { open: false, imageDataUrl: null };
    for (const listener of this.photoSnapshotListeners) {
      listener(this.photoSnapshotState);
    }
  }

  subscribePhotoSnapshot(listener: PhotoSnapshotListener): () => void {
    this.photoSnapshotListeners.add(listener);
    listener(this.photoSnapshotState);
    return () => {
      this.photoSnapshotListeners.delete(listener);
    };
  }

  isCinematicActive(): boolean {
    return this.cinematicState.active;
  }

  isInputPaused(): boolean {
    return (
      this.uiModalOpen ||
      this.activeDialog !== null ||
      this.farellMenuOpen ||
      this.photoSnapshotState.open ||
      this.cinematicState.active
    );
  }

  setInteractPrompt(prompt: InteractPrompt | null): void {
    if (
      this.currentPrompt?.id === prompt?.id &&
      this.currentPrompt?.label === prompt?.label &&
      this.currentPrompt?.kind === prompt?.kind &&
      this.currentPrompt?.locked === prompt?.locked &&
      this.currentPrompt?.actionText === prompt?.actionText &&
      this.currentPrompt?.candidateCount === prompt?.candidateCount
    ) {
      return;
    }
    this.currentPrompt = prompt;
    for (const listener of this.promptListeners) {
      listener(prompt);
    }
  }

  getInteractPrompt(): InteractPrompt | null {
    return this.currentPrompt;
  }

  subscribeInteractPrompt(listener: PromptListener): () => void {
    this.promptListeners.add(listener);
    listener(this.currentPrompt);
    return () => {
      this.promptListeners.delete(listener);
    };
  }

  triggerInteract(): void {
    if (this.isInputPaused()) {
      return;
    }
    for (const listener of this.interactListeners) {
      listener();
    }
  }

  subscribeInteractAction(listener: InteractListener): () => void {
    this.interactListeners.add(listener);
    return () => {
      this.interactListeners.delete(listener);
    };
  }

  cycleInteractTarget(): void {
    if (this.isInputPaused()) {
      return;
    }
    for (const listener of this.cycleTargetListeners) {
      listener();
    }
  }

  subscribeCycleInteractTarget(listener: InteractListener): () => void {
    this.cycleTargetListeners.add(listener);
    return () => {
      this.cycleTargetListeners.delete(listener);
    };
  }

  setFarellPrompt(prompt: FarellPrompt | null): void {
    if (
      this.farellPrompt?.visible === prompt?.visible &&
      this.farellPrompt?.label === prompt?.label
    ) {
      return;
    }
    this.farellPrompt = prompt;
    for (const listener of this.farellPromptListeners) {
      listener(prompt);
    }
  }

  getFarellPrompt(): FarellPrompt | null {
    return this.farellPrompt;
  }

  subscribeFarellPrompt(listener: FarellPromptListener): () => void {
    this.farellPromptListeners.add(listener);
    listener(this.farellPrompt);
    return () => {
      this.farellPromptListeners.delete(listener);
    };
  }

  triggerFarellInteract(): void {
    if (this.isInputPaused() || !this.farellPrompt?.visible) {
      return;
    }
    for (const listener of this.farellMenuToggleListeners) {
      listener();
    }
  }

  subscribeFarellMenuToggle(listener: FarellMenuToggleListener): () => void {
    this.farellMenuToggleListeners.add(listener);
    return () => {
      this.farellMenuToggleListeners.delete(listener);
    };
  }

  dispatchFarellInteraction(action: FarellInteractionId): void {
    for (const listener of this.farellActionListeners) {
      listener(action);
    }
  }

  subscribeFarellAction(listener: FarellActionListener): () => void {
    this.farellActionListeners.add(listener);
    return () => {
      this.farellActionListeners.delete(listener);
    };
  }

  setCinematicState(next: CinematicViewState): void {
    this.cinematicState = next;
    for (const listener of this.cinematicListeners) {
      listener(next);
    }
  }

  subscribeCinematic(listener: CinematicListener): () => void {
    this.cinematicListeners.add(listener);
    listener(this.cinematicState);
    return () => {
      this.cinematicListeners.delete(listener);
    };
  }

  advanceCinematic(): void {
    if (!this.cinematicState.active || !this.cinematicState.canAdvance) {
      return;
    }
    for (const listener of this.cinematicAdvanceListeners) {
      listener();
    }
  }

  subscribeCinematicAdvance(listener: InteractListener): () => void {
    this.cinematicAdvanceListeners.add(listener);
    return () => {
      this.cinematicAdvanceListeners.delete(listener);
    };
  }

  openDialog(dialog: DialogPayload | null): void {
    this.activeDialog = dialog;
    for (const listener of this.dialogListeners) {
      listener(dialog);
    }
  }

  subscribeDialog(listener: DialogListener): () => void {
    this.dialogListeners.add(listener);
    listener(this.activeDialog);
    return () => {
      this.dialogListeners.delete(listener);
    };
  }

  enterLocation(locationId: LocationId): void {
    for (const listener of this.enterLocationListeners) {
      listener(locationId);
    }
  }

  subscribeEnterLocation(listener: EnterLocationListener): () => void {
    this.enterLocationListeners.add(listener);
    return () => {
      this.enterLocationListeners.delete(listener);
    };
  }

  showToast(
    message: string,
    tone: ToastPayload['tone'] = 'info',
    durationMs = 2600,
  ): void {
    if (this.toastTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toastSeq += 1;
    const payload: ToastPayload = {
      id: this.toastSeq,
      message,
      tone,
      durationMs,
    };
    this.activeToast = payload;
    for (const listener of this.toastListeners) {
      listener(payload);
    }
    if (typeof window !== 'undefined') {
      this.toastTimer = window.setTimeout(() => {
        if (this.activeToast?.id === payload.id) {
          this.activeToast = null;
          for (const listener of this.toastListeners) {
            listener(null);
          }
        }
      }, durationMs);
    }
  }

  subscribeToast(listener: ToastListener): () => void {
    this.toastListeners.add(listener);
    listener(this.activeToast);
    return () => {
      this.toastListeners.delete(listener);
    };
  }
}

export const gameInputBridge = new GameInputBridge();
