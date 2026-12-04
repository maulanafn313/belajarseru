import { CharacterConfig, InteractableInfo, SaveData, TimeOfDay } from '../types/game';

type EventHandler<T = void> = (payload: T) => void;

export interface GameEventMap {
  // React -> Phaser
  'sync-save': SaveData;
  'set-paused': boolean;
  'joystick-move': { x: number; y: number };
  'trigger-interact': string | null; // targetId or nearest
  'tree-grow-effect': 'ilmu' | 'kebaikan';
  'update-character': CharacterConfig;
  'set-time-of-day': TimeOfDay;
  'walk-to-location':
    | 'rumah'
    | 'sekolah'
    | 'taman'
    | 'halaman'
    | 'pasar'
    | 'kebun'
    | 'perpustakaan'
    | 'ibadah';

  // Phaser / 3D -> React
  'scene-ready': void;
  'nearby-interactable': InteractableInfo | null;
  'interact-triggered': InteractableInfo;
  'doorway-salam-triggered': void;
  'zebra-adab-triggered': void;
  'zone-changed': string;
  'player-pos-3d': { x: number; z: number; yaw: number };

  // React <-> 3D dialog facing & waypoint
  'dialog-focus': { id: string; x: number; z: number } | null;
  'set-mission-waypoint': { x: number; z: number; label: string } | null;
}

class TypedEventBus {
  private listeners = new Map<keyof GameEventMap, Set<EventHandler<unknown>>>();

  on<K extends keyof GameEventMap>(event: K, handler: EventHandler<GameEventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(handler as EventHandler<unknown>);
    return () => {
      set.delete(handler as EventHandler<unknown>);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, ...args: GameEventMap[K] extends void ? [] : [GameEventMap[K]]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0];
    set.forEach((fn) => fn(payload));
  }
}

export const gameBus = new TypedEventBus();
