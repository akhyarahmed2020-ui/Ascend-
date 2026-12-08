import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { C, F, TIER_NAMES, tierColors } from '../theme';
import { summarize } from '../logic';
import { MonthGrid } from '../components/MonthGrid';
import { ChevronLeft, ChevronRight } from '../components/Icons';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Full-screen year: 12 months stacked Jan to Dec, plus the level legend.
export function YearScreen({ onBack }: { onBack: () => void }) {
  const { data, now, today } = useStore();
  const insets = useSafeAreaInsets();
  const thisYear = now.getFullYear();
  const [year, setYear] = useState(thisYear);
  const min = thisYear - 10, max = thisYear + 10;
  const cols = tierColors(data.settings.stateColors);
  const cache = useMemo(() => new Map<string, number>(), [data, today]);
  const tierOf = (k: string) => {
    if (!cache.has(k)) cache.set(k, summarize(data, k, today).tier);
    return cache.get(k)!;
  };
  const nav = (dis: boolean) => ({
    width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.line, backgroundColor: C.card,
    alignItems: 'center' as const, justifyContent: 'center' as const, opacity: dis ? 0.3 : 1,
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={onBack} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', width: 80 }}>
          <ChevronLeft size={18} color="#FF7A50" />
          <Text style={{ color: '#FF7A50', fontFamily: F.semi, fontSize: 15 }}>Home</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Pressable accessibilityLabel="Previous year" disabled={year <= min} onPress={() => setYear(Math.max(min, year - 1))} style={nav(year <= min)}>
            <ChevronLeft size={20} />
          </Pressable>
          <Pressable onLongPress={() => setYear(thisYear)} accessibilityHint="Long press to jump back to this year">
            <Text style={{ minWidth: 84, textAlign: 'center', fontFamily: F.display, fontSize: 28, color: C.text }}>{year}</Text>
          </Pressable>
          <Pressable accessibilityLabel="Next year" disabled={year >= max} onPress={() => setYear(Math.min(max, year + 1))} style={nav(year >= max)}>
            <ChevronRight size={20} />
          </Pressable>
        </View>
        <Text style={{ width: 80, textAlign: 'right', fontFamily: F.body, fontSize: 11, color: C.muted }}>{min}–{max}</Text>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 12 + insets.bottom, gap: 6 }}>
        <View style={{ flexGrow: 1, justifyContent: 'space-between', gap: 6 }}>
          {MONTHS.map((name, m) => {
            const current = year === thisYear && m === now.getMonth();
            return (
              <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, backgroundColor: C.card, borderWidth: 2, borderColor: current ? C.lineHi : C.line }}>
                <Text style={{ width: 30, fontFamily: F.bold, fontSize: 13, color: current ? C.white : C.text }}>{name}</Text>
                <View style={{ flex: 1 }}>
                  <MonthGrid year={year} month={m} tierOf={tierOf} colors={cols} todayKey={today} radius={3} />
                </View>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, paddingTop: 6 }}>
          {TIER_NAMES.map((n, i) => (
            <View key={n} style={{ width: '33.33%', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: cols[i] }} />
              <Text style={{ fontFamily: F.body, fontSize: 12, color: C.textDim }}>{n}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
