import type { LiftKey } from '@/domain/lifts';

/** The lift just hidden, for the "Strict Press hidden · Undo" bar on the Lifts list. */
export type HiddenLiftNotice = { id: string; key: LiftKey };

/** Where a lift's card sits in the window, for the long-press menu to open under it. */
export type LiftCardFrame = { x: number; y: number; width: number; height: number };
