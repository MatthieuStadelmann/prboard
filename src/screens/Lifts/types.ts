import type { LiftKey } from '@/domain/lifts';

/** The lift just hidden, for the "Strict Press hidden · Undo" bar on the Lifts list. */
export type HiddenLiftNotice = { id: string; key: LiftKey };
