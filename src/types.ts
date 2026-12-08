import type { StateColors } from './theme';

export type RoutineId = 'morning' | 'day' | 'night';
export const ROUTINE_IDS: RoutineId[] = ['morning', 'day', 'night'];

export type Category = { id: string; name: string };
export type Task = { id: string; name: string; categoryId: string; focusMin: number };
export type Routine = { id: RoutineId; label: string; minutes: number; tasks: Task[] };

// What one day looked like. Saved per date key (YYYY-MM-DD).
export type DayRecord = {
  done: Partial<Record<RoutineId, string[]>>; // ids of ticked tasks
  timedOut: Partial<Record<RoutineId, boolean>>;
  // The tasks that existed that day, so later edits don't rewrite history.
  snapshot: { routine: RoutineId; id: string; categoryId: string }[];
};

// Master routine timer. endsAt is set while it's running.
export type RoutineTimer = { date: string; remaining: number; endsAt: number | null };

export type PictureKey = 'home' | RoutineId;

export type Settings = {
  name: string;
  pictures: Partial<Record<PictureKey, string | null>>;
  avatars: (string | null)[]; // one per level, index = tier 0..5
  accent: string;
  accent2: string;
  stateColors: StateColors;
};

export type AppData = {
  version: 1;
  firstDay: string;
  settings: Settings;
  categories: Category[];
  routines: Record<RoutineId, Routine>;
  days: Record<string, DayRecord>;
  timers: Partial<Record<RoutineId, RoutineTimer>>;
};
