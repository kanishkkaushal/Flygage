import type * as THREE_NS from "three";

export interface StageShot {
  at: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
  tall?: {
    pos: [number, number, number];
    look: [number, number, number];
    fov?: number;
  };
}

export interface StageState {
  p: number;
  target: number;
  dt: number;
  time: number;
  pointer: THREE_NS.Vector2;
  aim: THREE_NS.Vector2;
}

export interface StageHandle {
  THREE: typeof THREE_NS;
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  renderer: THREE_NS.WebGLRenderer;
  state: StageState;
  wake: (ms?: number) => void;
  anchor: (el: HTMLElement, at: THREE_NS.Object3D | ((vec: THREE_NS.Vector3) => void)) => void;
  pick: (
    object: THREE_NS.Object3D,
    handlers: {
      click?: () => void;
      drag?: (dx: number, dy: number) => void;
      hover?: (isHovering: boolean) => void;
      label?: string;
      cursor?: string;
      enabled?: () => boolean;
    }
  ) => void;
  onPointer: (fn: (ray: THREE_NS.Raycaster, event: PointerEvent) => void) => void;
  snapshot: (width?: number) => HTMLCanvasElement;
  jump: (p?: number) => void;
  onRestore: (fn: () => void) => void;
  dispose: () => void;
}

export interface CreateStageOptions {
  canvas: HTMLCanvasElement;
  track?: HTMLElement | null;
  shots: StageShot[];
  sway?: [number, number];
  exposure?: number;
  toneMapping?: THREE_NS.ToneMapping;
  maxDpr?: number;
  background?: string | number | null;
  near?: number;
  far?: number;
  build: (ctx: {
    THREE: typeof THREE_NS;
    scene: THREE_NS.Scene;
    camera: THREE_NS.PerspectiveCamera;
    renderer: THREE_NS.WebGLRenderer;
    stage: StageHandle;
  }) =>
    | Promise<{ update?: (s: StageState) => void; dispose?: () => void } | void>
    | { update?: (s: StageState) => void; dispose?: () => void }
    | void;
}

export function createStage(options: CreateStageOptions): Promise<StageHandle | null>;

export function roomReflections(
  renderer: THREE_NS.WebGLRenderer,
  scene: THREE_NS.Scene,
  position: THREE_NS.Vector3,
  hide?: THREE_NS.Object3D[],
  options?: { step?: number; size?: number }
): ((key?: number) => boolean) & { reset: () => void; dispose: () => void };
