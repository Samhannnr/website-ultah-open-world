import { LOCATION_ORDER } from '../data/worldConfig';
import type { GameProgressState, LocationId, LocationStatus } from '../types/game';

const STORAGE_KEY = 'dirras-little-world-progress-v1';

type ProgressListener = (state: GameProgressState) => void;

function createInitialState(): GameProgressState {
  return {
    locations: {
      welcome_garden: 'unlocked',
      memory_gallery: 'locked',
      little_things_house: 'locked',
      memory_trail: 'locked',
      birthday_castle: 'locked',
    },
    freeExplorationUnlocked: false,
    currentLocation: 'welcome_garden',
    completedItems: {
      welcome_garden: [],
      memory_gallery: [],
      little_things_house: [],
      memory_trail: [],
      birthday_castle: [],
    },
    farellMet: false,
    receivedFlowerCount: 0,
  };
}

function isValidStatus(value: unknown): value is LocationStatus {
  return value === 'locked' || value === 'unlocked' || value === 'visited' || value === 'completed';
}

function loadInitialState(): GameProgressState {
  const fallback = createInitialState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<GameProgressState>;
    const next = createInitialState();

    if (parsed.locations) {
      for (const id of LOCATION_ORDER) {
        const status = parsed.locations[id];
        if (isValidStatus(status)) {
          next.locations[id] = status;
        }
      }
    }

    if (parsed.completedItems) {
      for (const id of LOCATION_ORDER) {
        const arr = parsed.completedItems[id];
        if (Array.isArray(arr)) {
          next.completedItems[id] = arr.filter((x): x is string => typeof x === 'string');
        }
      }
    }

    next.freeExplorationUnlocked = LOCATION_ORDER.every(
      (id) => next.locations[id] === 'completed',
    );
    next.currentLocation =
      parsed.currentLocation && LOCATION_ORDER.includes(parsed.currentLocation)
        ? parsed.currentLocation
        : 'welcome_garden';
    next.farellMet = Boolean(parsed.farellMet);
    next.receivedFlowerCount =
      typeof parsed.receivedFlowerCount === 'number' && parsed.receivedFlowerCount >= 0
        ? Math.floor(parsed.receivedFlowerCount)
        : 0;

    return next;
  } catch {
    return fallback;
  }
}

/**
 * Persists location unlock states, mission completion, and Free Exploration flag in localStorage.
 */
class ProgressManager {
  private state: GameProgressState = loadInitialState();
  private listeners = new Set<ProgressListener>();

  getState(): GameProgressState {
    return this.state;
  }

  subscribe(listener: ProgressListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getLocationStatus(id: LocationId): LocationStatus {
    return this.state.locations[id];
  }

  isLocationAccessible(id: LocationId): boolean {
    if (this.state.freeExplorationUnlocked) {
      return true;
    }
    return this.state.locations[id] !== 'locked';
  }

  getActiveMissionLocation(): LocationId {
    for (const id of LOCATION_ORDER) {
      if (this.state.locations[id] !== 'completed') {
        return id;
      }
    }
    return 'birthday_castle';
  }

  visitLocation(id: LocationId): void {
    if (!this.isLocationAccessible(id)) {
      return;
    }

    const prevStatus = this.state.locations[id];
    const nextStatus: LocationStatus = prevStatus === 'unlocked' ? 'visited' : prevStatus;

    this.updateState({
      ...this.state,
      currentLocation: id,
      locations: {
        ...this.state.locations,
        [id]: nextStatus,
      },
    });
  }

  returnToWorld(): void {
    if (this.state.currentLocation === 'welcome_garden') {
      return;
    }
    this.updateState({
      ...this.state,
      currentLocation: 'welcome_garden',
    });
  }

  recordCompletedItem(locationId: LocationId, itemId: string): void {
    const existing = this.state.completedItems[locationId] ?? [];
    if (existing.includes(itemId)) {
      return;
    }
    this.updateState({
      ...this.state,
      completedItems: {
        ...this.state.completedItems,
        [locationId]: [...existing, itemId],
      },
    });
  }

  completeLocation(id: LocationId): { newlyCompleted: boolean; unlockedNext: LocationId | null } {
    const alreadyCompleted = this.state.locations[id] === 'completed';
    const nextLocations: Record<LocationId, LocationStatus> = {
      ...this.state.locations,
      [id]: 'completed',
    };

    let unlockedNext: LocationId | null = null;
    const idx = LOCATION_ORDER.indexOf(id);
    if (idx >= 0 && idx + 1 < LOCATION_ORDER.length) {
      const nextId = LOCATION_ORDER[idx + 1];
      if (nextLocations[nextId] === 'locked') {
        nextLocations[nextId] = 'unlocked';
        unlockedNext = nextId;
      }
    }

    const allDone = LOCATION_ORDER.every((loc) => nextLocations[loc] === 'completed');

    this.updateState({
      ...this.state,
      locations: nextLocations,
      freeExplorationUnlocked: allDone,
    });

    return { newlyCompleted: !alreadyCompleted, unlockedNext };
  }

  resetProgress(): void {
    this.updateState(createInitialState());
  }

  hasMetFarell(): boolean {
    return this.state.farellMet;
  }

  markFarellMet(): void {
    if (this.state.farellMet) {
      return;
    }
    this.updateState({
      ...this.state,
      farellMet: true,
    });
  }

  recordFlowerFromFarell(): number {
    const nextCount = this.state.receivedFlowerCount + 1;
    this.updateState({
      ...this.state,
      receivedFlowerCount: nextCount,
    });
    return nextCount;
  }

  private updateState(next: GameProgressState): void {
    this.state = next;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
    for (const listener of this.listeners) {
      listener(next);
    }
  }
}

export const progressManager = new ProgressManager();
