import React, { useState } from 'react';
import { View } from 'react-native';
import { C } from '../theme';

// A month of rounded squares, 16 per row, each coloured by that day's end-of-day level.
export function MonthGrid({ year, month, tierOf, colors, todayKey, gap = 3, radius = 4, cols = 16 }: {
  year: number; month: number; tierOf: (key: string) => number; colors: string[]; todayKey: string; gap?: number; radius?: number; cols?: number;
}) {
  const [w, setW] = useState(0);
  const len = new Date(year, month + 1, 0).getDate();
  const size = w > 0 ? Math.floor(((w - gap * (cols - 1)) / cols) * 100) / 100 : 0;
  const mm = month + 1 < 10 ? `0${month + 1}` : `${month + 1}`;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {size > 0 &&
        Array.from({ length: len }, (_, i) => {
          const key = `${year}-${mm}-${i + 1 < 10 ? '0' : ''}${i + 1}`;
          const t = tierOf(key);
          const isToday = key === todayKey;
          return (
            <View
              key={key}
              style={{
                width: size, height: size, borderRadius: radius,
                backgroundColor: t >= 0 ? colors[t] : 'transparent',
                borderWidth: t >= 0 ? 0 : 1, borderColor: C.line,
                outlineColor: isToday ? C.white : undefined, outlineWidth: isToday ? 2 : 0, outlineOffset: isToday ? 1 : 0,
              }}
            />
          );
        })}
    </View>
  );
}
