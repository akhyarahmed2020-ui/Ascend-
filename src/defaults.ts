import type { AppData, Routine, RoutineId } from './types';
import { dateKey } from './logic';

let n = 0;
export const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);

const t = (id: string, name: string, categoryId: string, focusMin = 5) => ({ id, name, categoryId, focusMin });

// Starter tasks. Everything here can be renamed, recategorised or removed in the app.
export function defaultRoutines(): Record<RoutineId, Routine> {
  return {
    morning: {
      id: 'morning', label: 'Morning', minutes: 30,
      tasks: [
        t('m1', 'Drink a glass of water', 'discipline', 2),
        t('m2', 'Make the bed', 'discipline', 3),
        t('m3', 'Stretch or move', 'discipline', 5),
        t('m4', 'Plan your top 3 for today', 'work', 5),
        t('m5', 'Say good morning to family', 'family', 5),
      ],
    },
    day: {
      id: 'day', label: 'Day', minutes: 240,
      tasks: [
        t('d1', 'Deep work block', 'work', 25),
        t('d2', 'Clear messages and email', 'work', 15),
        t('d3', 'Eat a proper lunch', 'discipline', 20),
        t('d4', 'Reach out to a friend', 'social', 5),
        t('d5', 'Short walk outside', 'discipline', 10),
      ],
    },
    night: {
      id: 'night', label: 'Night', minutes: 60,
      tasks: [
        t('n1', 'Tidy up for 10 minutes', 'discipline', 10),
        t('n2', 'Family time', 'family', 20),
        t('n3', 'Reply to friends', 'social', 10),
        t('n4', 'Prep for tomorrow', 'work', 5),
        t('n5', 'Screens off, wind down', 'discipline', 15),
      ],
    },
  };
}

export function defaultData(): AppData {
  return {
    version: 1,
    firstDay: dateKey(new Date()),
    settings: {
      name: 'Player',
      pictures: {},
      avatars: [null, null, null, null, null, null],
      accent: '#FF4F1F',
      accent2: '#8E7CF8',
      stateColors: { progress: '#8E7CF8', full: '#FF4F1F', timeout: '#6B6B75' },
    },
    categories: [
      { id: 'social', name: 'Social' },
      { id: 'discipline', name: 'Personal discipline' },
      { id: 'work', name: 'Work' },
      { id: 'family', name: 'Family' },
    ],
    routines: defaultRoutines(),
    days: {},
    timers: {},
  };
}
