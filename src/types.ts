export type Item = {at?: number; [k: string]: any};
export type El = {t: string; at: number; hlAt?: number; on?: number; items?: Item[]; [k: string]: any};
export type Scene = {start: number; end: number; label?: string; chapter?: number; layout?: string; els: El[]};
export type TL = {fps: number; durationInFrames: number; title?: string; scenes: Scene[]; amp?: number[]};
