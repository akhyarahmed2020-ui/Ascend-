import type { AppData, Category, RoutineId } from './types';
import { ROUTINE_IDS } from './types';

export function dateKey(d: Date): string {
  const m = d.getMonth() + 1, day = d.getDate();
  return `${d.getFullYear()}-${m < 10 ? '0' : ''}${m}-${day < 10 ? '0' : ''}${day}`;
}
export function addDays(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}
export function clock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = (m < 10 ? '0' : '') + m, ss = (r < 10 ? '0' : '') + r;
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export type RoutineKind = 'none' | 'progress' | 'full' | 'timeout';

type DayTask = { routine: RoutineId; id: string; categoryId: string };

// The list of tasks that counted on a given day.
function tasksFor(data: AppData, key: string, today: string): DayTask[] | null {
  if (key > today || key < data.firstDay) return null;
  const rec = data.days[key];
  if (key === today || !rec || !rec.snapshot?.length) {
    return ROUTINE_IDS.flatMap((r) => data.routines[r].tasks.map((t) => ({ routine: r, id: t.id, categoryId: t.categoryId })));
  }
  return rec.snapshot;
}

export function currentSnapshot(data: AppData): DayTask[] {
  return ROUTINE_IDS.flatMap((r) => data.routines[r].tasks.map((t) => ({ routine: r, id: t.id, categoryId: t.categoryId })));
}

export type DaySummary = {
  total: number;
  done: number;
  skipped: number;
  kinds: Record<RoutineId, RoutineKind>;
  counts: Record<RoutineId, { done: number; total: number }>;
  tier: number; // -1 = no data
  perCat: Record<string, { done: number; skipped: number }>;
};

export function summarize(data: AppData, key: string, today: string): DaySummary {
  const list = tasksFor(data, key, today);
  const kinds = { morning: 'none', day: 'none', night: 'none' } as Record<RoutineId, RoutineKind>;
  const counts = { morning: { done: 0, total: 0 }, day: { done: 0, total: 0 }, night: { done: 0, total: 0 } };
  const perCat: Record<string, { done: number; skipped: number }> = {};
  if (!list) return { total: 0, done: 0, skipped: 0, kinds, counts, tier: -1, perCat };
  const rec = data.days[key];
  const isToday = key === today;
  let done = 0, skipped = 0;
  for (const t of list) {
    const ok = !!rec?.done[t.routine]?.includes(t.id);
    counts[t.routine].total++;
    const pc = (perCat[t.categoryId] ||= { done: 0, skipped: 0 });
    if (ok) { counts[t.routine].done++; done++; pc.done++; }
    else if (!isToday || rec?.timedOut[t.routine]) { skipped++; pc.skipped++; }
  }
  let anyTimeout = false, allFull = true;
  for (const r of ROUTINE_IDS) {
    const c = counts[r];
    const full = c.total > 0 && c.done >= c.total;
    const to = !!rec?.timedOut[r];
    kinds[r] = full ? 'full' : to ? 'timeout' : c.done > 0 ? 'progress' : 'none';
    if (!full) allFull = false;
    if (to && !full) anyTimeout = true;
  }
  const total = list.length;
  const p = total ? done / total : 0;
  const tier = anyTimeout && !allFull ? 0 : done === 0 ? 1 : p < 0.34 ? 2 : p < 0.67 ? 3 : p < 1 ? 4 : 5;
  return { total, done, skipped, kinds, counts, tier, perCat };
}

export type CatStat = { id: string; name: string; score: number | null };

export function categoryStats(data: AppData, now: Date): CatStat[] {
  const today = dateKey(now);
  const sums: Record<string, { done: number; skipped: number }> = {};
  for (let i = 0; i < 30; i++) {
    const s = summarize(data, dateKey(addDays(now, -i)), today);
    for (const [cat, v] of Object.entries(s.perCat)) {
      const x = (sums[cat] ||= { done: 0, skipped: 0 });
      x.done += v.done; x.skipped += v.skipped;
    }
  }
  return data.categories.map((c: Category) => {
    const v = sums[c.id];
    const n = v ? v.done + v.skipped : 0;
    return { id: c.id, name: c.name, score: n ? Math.round((100 * v.done) / n) : null };
  });
}

export type GraphDay = { key: string; label: string; done: number; skipped: number; avgDone: number; avgSkip: number };

export function last30(data: AppData, now: Date): GraphDay[] {
  const today = dateKey(now);
  const raw = Array.from({ length: 36 }, (_, i) => {
    const d = addDays(now, i - 35);
    const s = summarize(data, dateKey(d), today);
    return { d, done: s.done, skipped: s.skipped };
  });
  return raw.slice(6).map((x, i) => {
    const win = raw.slice(i, i + 7);
    return {
      key: dateKey(x.d),
      label: x.d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }),
      done: x.done, skipped: x.skipped,
      avgDone: win.reduce((a, w) => a + w.done, 0) / 7,
      avgSkip: win.reduce((a, w) => a + w.skipped, 0) / 7,
    };
  });
}

// A day counts towards the streak when at least one routine was fully finished.
export function streaks(data: AppData, now: Date): { current: number; best: number; todayCounts: boolean } {
  const today = dateKey(now);
  const counts = (key: string) => {
    const s = summarize(data, key, today);
    return ROUTINE_IDS.some((r) => s.kinds[r] === 'full');
  };
  const todayCounts = counts(today);
  let current = 0;
  for (let i = todayCounts ? 0 : 1; ; i++) {
    const k = dateKey(addDays(now, -i));
    if (k < data.firstDay || !counts(k)) break;
    current++;
  }
  let best = 0, run = 0;
  for (let i = 0; i < 3660; i++) {
    const k = dateKey(addDays(now, -i));
    if (k < data.firstDay) break;
    if (counts(k)) { run++; best = Math.max(best, run); } else run = 0;
  }
  return { current, best: Math.max(best, current), todayCounts };
}
