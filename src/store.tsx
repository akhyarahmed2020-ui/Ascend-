import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import type { AppData, PictureKey, RoutineId, Settings, Task } from './types';
import { ROUTINE_IDS } from './types';
import { defaultData, uid } from './defaults';
import { currentSnapshot, dateKey } from './logic';
import type { ThemePreset } from './theme';
import { deleteImage } from './images';

const KEY = 'ascend:data:v1';

type Ctx = {
  data: AppData;
  now: Date;
  today: string;
  toggleTask: (r: RoutineId, taskId: string, value?: boolean) => void;
  timerLeft: (r: RoutineId) => { left: number; running: boolean };
  startTimer: (r: RoutineId) => void;
  pauseTimer: (r: RoutineId) => void;
  resetTimer: (r: RoutineId) => void;
  updateSettings: (p: Partial<Settings>) => void;
  setPicture: (k: PictureKey, uri: string | null) => void;
  setAvatar: (tier: number, uri: string | null) => void;
  applyTheme: (t: ThemePreset) => void;
  addCategory: (name: string) => void;
  renameCategory: (id: string, name: string) => void;
  removeCategory: (id: string) => void;
  saveTask: (r: RoutineId, task: Task) => void;
  addTask: (r: RoutineId) => Task;
  removeTask: (r: RoutineId, id: string) => void;
  setRoutineMinutes: (r: RoutineId, minutes: number) => void;
  resetProgress: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);
export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
};

// Make sure today's record exists and remembers today's task list.
function withToday(d: AppData, today: string): AppData {
  const rec = d.days[today] || { done: {}, timedOut: {}, snapshot: [] };
  return { ...d, days: { ...d.days, [today]: { ...rec, snapshot: currentSnapshot(d) } } };
}

function migrate(raw: any): AppData {
  const base = defaultData();
  if (!raw || raw.version !== 1) return base;
  return {
    ...base, ...raw,
    settings: { ...base.settings, ...raw.settings, stateColors: { ...base.settings.stateColors, ...raw.settings?.stateColors } },
  };
}

export function StoreProvider({ children, onReady }: { children: React.ReactNode; onReady?: () => void }) {
  const [data, setData] = useState<AppData | null>(null);
  const [now, setNow] = useState(() => new Date());
  const today = dateKey(now);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => setData(migrate(s ? JSON.parse(s) : null)))
      .catch(() => setData(defaultData()))
      .finally(() => onReady?.());
  }, []);

  // Save (debounced) whenever data changes.
  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!data) return;
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {}); }, 250);
  }, [data]);

  // Clock: ticks every second so timers and the day rollover stay live.
  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') setNow(new Date()); });
    return () => { clearInterval(iv); sub.remove(); };
  }, []);

  // Routine timers that hit zero mark the routine as "time ran out" for today.
  useEffect(() => {
    if (!data) return;
    const ms = now.getTime();
    const expired = ROUTINE_IDS.filter((r) => {
      const t = data.timers[r];
      return t && t.endsAt !== null && t.endsAt <= ms;
    });
    if (!expired.length) return;
    setData((d) => {
      if (!d) return d;
      let nd = withToday(d, today);
      const timers = { ...nd.timers };
      const rec = { ...nd.days[today], timedOut: { ...nd.days[today].timedOut } };
      for (const r of expired) {
        const t = timers[r]!;
        timers[r] = { ...t, remaining: 0, endsAt: null };
        const doneIds = rec.done[r] || [];
        const full = nd.routines[r].tasks.every((x) => doneIds.includes(x.id));
        if (t.date === today && !full) rec.timedOut[r] = true;
      }
      return { ...nd, timers, days: { ...nd.days, [today]: rec } };
    });
    Vibration.vibrate([0, 400, 200, 400]);
  }, [now, data, today]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => (d ? fn(d) : d)), []);

  const actions = useMemo(() => {
    const timerLeft = (r: RoutineId) => {
      const d = data!;
      const t = d.timers[r];
      const full = d.routines[r].minutes * 60;
      if (!t || t.date !== today) return { left: full, running: false };
      if (t.endsAt !== null) return { left: Math.max(0, (t.endsAt - now.getTime()) / 1000), running: true };
      return { left: t.remaining, running: false };
    };
    return {
      timerLeft,
      toggleTask: (r: RoutineId, taskId: string, value?: boolean) => update((d0) => {
        const d = withToday(d0, today);
        const rec = d.days[today];
        const cur = rec.done[r] || [];
        const on = value ?? !cur.includes(taskId);
        const next = on ? Array.from(new Set([...cur, taskId])) : cur.filter((x) => x !== taskId);
        const full = d.routines[r].tasks.every((t) => next.includes(t.id));
        Haptics.impactAsync(on ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        if (on && full) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        let timers = d.timers;
        const t = d.timers[r];
        // Finishing the routine stops its timer.
        if (full && t && t.endsAt !== null) {
          timers = { ...timers, [r]: { ...t, remaining: Math.max(0, (t.endsAt - Date.now()) / 1000), endsAt: null } };
        }
        return { ...d, timers, days: { ...d.days, [today]: { ...rec, done: { ...rec.done, [r]: next } } } };
      }),
      startTimer: (r: RoutineId) => update((d) => {
        const left = timerLeft(r).left;
        const secs = left > 0 ? left : d.routines[r].minutes * 60;
        return { ...d, timers: { ...d.timers, [r]: { date: today, remaining: secs, endsAt: Date.now() + secs * 1000 } } };
      }),
      pauseTimer: (r: RoutineId) => update((d) => {
        const t = d.timers[r];
        if (!t || t.endsAt === null) return d;
        return { ...d, timers: { ...d.timers, [r]: { ...t, remaining: Math.max(0, (t.endsAt - Date.now()) / 1000), endsAt: null } } };
      }),
      resetTimer: (r: RoutineId) => update((d) => {
        const timers = { ...d.timers };
        delete timers[r];
        const rec = d.days[today];
        if (!rec) return { ...d, timers };
        const timedOut = { ...rec.timedOut };
        delete timedOut[r];
        return { ...d, timers, days: { ...d.days, [today]: { ...rec, timedOut } } };
      }),
      updateSettings: (p: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...p } })),
      setPicture: (k: PictureKey, uri: string | null) => update((d) => {
        const old = d.settings.pictures[k];
        if (old && old !== uri) deleteImage(old);
        return { ...d, settings: { ...d.settings, pictures: { ...d.settings.pictures, [k]: uri } } };
      }),
      setAvatar: (tier: number, uri: string | null) => update((d) => {
        const avatars = [...d.settings.avatars];
        const old = avatars[tier];
        if (old && old !== uri) deleteImage(old);
        avatars[tier] = uri;
        return { ...d, settings: { ...d.settings, avatars } };
      }),
      applyTheme: (t: ThemePreset) => update((d) => ({
        ...d,
        settings: { ...d.settings, accent: t.accent, accent2: t.accent2, stateColors: { ...d.settings.stateColors, full: t.accent, progress: t.accent2 } },
      })),
      addCategory: (name: string) => update((d) => ({ ...d, categories: [...d.categories, { id: uid(), name: name.trim() }] })),
      renameCategory: (id: string, name: string) => update((d) => ({ ...d, categories: d.categories.map((c) => (c.id === id ? { ...c, name } : c)) })),
      removeCategory: (id: string) => update((d) => {
        const rest = d.categories.filter((c) => c.id !== id);
        if (!rest.length) return d;
        const fallback = rest[0].id;
        const routines = { ...d.routines };
        for (const r of ROUTINE_IDS) {
          routines[r] = { ...routines[r], tasks: routines[r].tasks.map((t) => (t.categoryId === id ? { ...t, categoryId: fallback } : t)) };
        }
        return withToday({ ...d, categories: rest, routines }, today);
      }),
      saveTask: (r: RoutineId, task: Task) => update((d) => withToday({
        ...d, routines: { ...d.routines, [r]: { ...d.routines[r], tasks: d.routines[r].tasks.map((t) => (t.id === task.id ? task : t)) } },
      }, today)),
      addTask: (r: RoutineId) => {
        const task: Task = { id: uid(), name: 'New task', categoryId: data!.categories[0]?.id || 'work', focusMin: 5 };
        update((d) => withToday({ ...d, routines: { ...d.routines, [r]: { ...d.routines[r], tasks: [...d.routines[r].tasks, task] } } }, today));
        return task;
      },
      removeTask: (r: RoutineId, id: string) => update((d) => withToday({
        ...d, routines: { ...d.routines, [r]: { ...d.routines[r], tasks: d.routines[r].tasks.filter((t) => t.id !== id) } },
      }, today)),
      setRoutineMinutes: (r: RoutineId, minutes: number) => update((d) => ({
        ...d, routines: { ...d.routines, [r]: { ...d.routines[r], minutes: Math.max(1, Math.min(720, Math.round(minutes))) } },
      })),
      // Erases progress only: ticked tasks, streaks, stats and calendar days.
      // Pictures, themes, colours, name, categories and routine setup stay.
      resetProgress: () => update((d) => ({ ...d, days: {}, timers: {}, firstDay: today })),
    };
  }, [data, now, today, update]);

  if (!data) return null;
  return <StoreCtx.Provider value={{ data, now, today, ...actions }}>{children}</StoreCtx.Provider>;
}
