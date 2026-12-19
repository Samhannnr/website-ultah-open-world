export type LocationId =
  | 'welcome_garden'
  | 'memory_gallery'
  | 'little_things_house'
  | 'memory_trail'
  | 'birthday_castle';

export type LocationStatus = 'locked' | 'unlocked' | 'visited' | 'completed';

export type Direction4 = 'down' | 'up' | 'left' | 'right';

export interface WorldLocationMeta {
  id: LocationId;
  name: string;
  order: number;
  description: string;
  missionText: string;
}

export interface GameProgressState {
  locations: Record<LocationId, LocationStatus>;
  freeExplorationUnlocked: boolean;
  currentLocation: LocationId;
  completedItems: Record<LocationId, string[]>;
  farellMet: boolean;
  receivedFlowerCount: number;
}

export type FarellInteractionId =
  | 'chat'
  | 'give_flower'
  | 'sit_together'
  | 'high_five'
  | 'take_photo'
  | 'dance';

export type CinematicSpeaker = 'Dirra' | 'Farell' | 'Narasi';

export type CinematicEmotion =
  | 'calm'
  | 'thinking'
  | 'surprised'
  | 'happy'
  | 'talk'
  | 'shy';

export interface CinematicDialogueLine {
  id: string;
  speaker: CinematicSpeaker;
  text: string;
  emotion: CinematicEmotion;
  cameraFocus?: 'dirra' | 'farell_approach' | 'both';
  sfx?: 'footsteps' | 'chime';
}

export interface DialogPayload {
  id: string;
  title: string;
  speaker?: string;
  body: string;
  tone?: 'info' | 'locked' | 'celebrate';
  confirmLabel?: string;
  onConfirm?: () => void;
}
