import React from 'react';
import { View } from 'react-native';
import { C } from '../theme';

// A month of rounded squares, 16 per row, each coloured by that day's end-of-day level.
// Rows are fixed (not wrapping), so rounding can never push a square onto an extra row.
export function MonthGrid({ year, month, tierOf, colors, todayKey, gap = 3, radius = 4, cols = 16 }: {
  year: number; month: number; tierOf: (key: string) => number; colors: string[]; todayKey: string; gap?: number; radius?: number; cols?: number;
}) {
  const len = new Date(year, month + 1, 0).getDate();
  const mm = month + 1 < 10 ? `0${month + 1}` : `${month + 1}`;
  const rows: number[][] = [];
  for (let d = 1; d <= len; d += cols) rows.push(Array.from({ length: cols }, (_, i) => d + i));
  return (
    <View style={{ gap }}>
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: 'row', gap }}>
          {row.map((d) => {
            if (d > len) return <View key={d} style={{ flex: 1, aspectRatio: 1 }} />;
            const key = `${year}-${mm}-${d < 10 ? '0' : ''}${d}`;
            const t = tierOf(key);
            const isToday = key === todayKey;
            return (
              <View
                key={key}
                style={{
                  flex: 1, aspectRatio: 1, borderRadius: radius,
                  backgroundColor: t >= 0 ? colors[t] : 'transparent',
                  borderWidth: isToday ? 2 : t >= 0 ? 0 : 1,
                  borderColor: isToday ? C.white : C.line,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}
