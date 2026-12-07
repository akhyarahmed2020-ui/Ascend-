import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { C, F, rgba, TIER_NAMES, tierColors } from '../theme';
import { categoryStats, last30, streaks, summarize } from '../logic';
import { ROUTINE_IDS, type RoutineId } from '../types';
import { Avatar, GlowBox, HeaderPicture, S, T as Text } from '../components/ui';
import { FlameIcon, GearIcon } from '../components/Icons';
import { MonthGrid } from '../components/MonthGrid';

export function avatarFor(avatars: (string | null)[], tier: number): string | null {
  if (avatars[tier]) return avatars[tier];
  for (let d = 1; d < 6; d++) {
    if (avatars[tier - d]) return avatars[tier - d]!;
    if (avatars[tier + d]) return avatars[tier + d]!;
  }
  return null;
}

function Flash({ on, children }: { on: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!on) { v.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.35, duration: 600, useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [on]);
  return <Animated.View style={{ opacity: v, flex: 1 }}>{children}</Animated.View>;
}

export function Home({ openRoutine, openYear, openSettings }: { openRoutine: (r: RoutineId) => void; openYear: () => void; openSettings: () => void }) {
  const { data, now, today } = useStore();
  const insets = useSafeAreaInsets();
  const st = data.settings;
  const { accent, accent2, stateColors: sc } = st;
  const [selDay, setSelDay] = useState<number | null>(null);
  // Real height of the screen (status bar and gesture bar included) and of the routine area.
  const [screenH, setScreenH] = useState(0);
  const [routinesH, setRoutinesH] = useState(0);

  const sum = useMemo(() => summarize(data, today, today), [data, today]);
  const cats = useMemo(() => categoryStats(data, now), [data, today]);
  const days = useMemo(() => last30(data, now), [data, today]);
  const streak = useMemo(() => streaks(data, now), [data, today]);
  const tcols = tierColors(sc);
  const tierCache = useMemo(() => new Map<string, number>(), [data, today]);
  const tierOf = (k: string) => {
    if (!tierCache.has(k)) tierCache.set(k, summarize(data, k, today).tier);
    return tierCache.get(k)!;
  };

  // Everything has to fit on one screen, so sizes shrink on shorter screens.
  const usable = (screenH || 900) - insets.top - insets.bottom;
  const tight = usable < 840;
  const tiny = usable < 740;
  const avatarSize = tiny ? 76 : tight ? 88 : 108;
  const headerH = (tiny ? 112 : tight ? 128 : 170) + insets.top;
  const upH = tiny ? 14 : tight ? 18 : 24;
  const downH = tiny ? 8 : tight ? 10 : 14;
  const statGap = tiny ? 3 : tight ? 4 : 6;
  const cardH = routinesH ? (routinesH - 16) / 3 : 80;
  const compactCards = cardH < 76;

  const tier = sum.tier;
  const power = sum.total ? sum.done / sum.total : 0;
  const ring = tier === 0 ? sc.timeout : tier === 1 ? C.lineHi : tier === 5 ? sc.full : sc.progress;
  const segCol = tier === 0 ? sc.timeout : tier === 5 ? sc.full : sc.progress;
  const scored = cats.filter((c) => c.score !== null);
  const minScore = scored.length ? Math.min(...scored.map((c) => c.score!)) : null;
  const weakest = minScore !== null && scored.length > 1 && scored.some((c) => c.score !== minScore) ? cats.find((c) => c.score === minScore) : null;
  const maxAvg = Math.max(1, ...days.map((d) => Math.max(d.avgDone, d.avgSkip)));
  const monthName = now.toLocaleDateString(undefined, { month: 'long' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }} onLayout={(e) => setScreenH(e.nativeEvent.layout.height)}>
      <HeaderPicture uri={st.pictures.home} fallback="home" height={headerH}>
        <Pressable onPress={openSettings} accessibilityLabel="Settings" style={({ pressed }) => [S.glassBtn, { position: 'absolute', top: insets.top + 8, right: 16, opacity: pressed ? 0.7 : 1 }]}>
          <GearIcon />
        </Pressable>
        <View style={{ position: 'absolute', left: 16, right: 72, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: avatarSize, height: avatarSize, alignItems: 'center', justifyContent: 'center' }}>
            <Avatar uri={avatarFor(st.avatars, tier)} tier={tier} size={avatarSize} ring={ring} glow={power} scale={0.78 + power * 0.22} dim={tier === 0} />
          </View>
          <View style={{ flex: 1, gap: 3, minWidth: 0 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 11, letterSpacing: 0.9, color: C.textSoft }}>PLAYER</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.display, fontSize: tight ? 22 : 24, color: C.white }}>{st.name}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
              <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: F.bold, fontSize: 12, letterSpacing: 0.7, color: tier === 1 ? C.textDim : ring }}>{TIER_NAMES[tier].toUpperCase()}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.textSoft }}>Power {sum.done}/{sum.total}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 2 }}>
              {Array.from({ length: sum.total }, (_, i) => (
                <View key={i} style={{ flex: 1, height: 8, borderRadius: 2, backgroundColor: i < sum.done ? segCol : 'rgba(255,255,255,0.18)' }} />
              ))}
            </View>
          </View>
        </View>
      </HeaderPicture>

      <View style={{ flex: 1, marginTop: -18, paddingHorizontal: 16, gap: tight ? 8 : 10 }}>
        {/* Top box: character stats, 30-day graph, streak */}
        <View style={[S.card, { borderRadius: 18, paddingVertical: tight ? 10 : 12, paddingHorizontal: 14, gap: tight ? 7 : 9 }]}>
          <View style={{ gap: statGap }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <Text style={S.h}>Character stats</Text>
              <Text numberOfLines={1} style={[S.small, { flexShrink: 1 }, weakest && { color: '#B9AEFF', fontFamily: F.semi }]}>
                {weakest ? `Weakest: ${weakest.name}` : '0–100 · last 30 days'}
              </Text>
            </View>
            {cats.map((c) => {
              const weak = weakest?.id === c.id;
              const score = c.score ?? 0;
              return (
                <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text numberOfLines={1} style={{ width: 118, fontFamily: F.semi, fontSize: 12, color: C.textDim }}>{c.name}</Text>
                  <Flash on={weak}>
                    <View style={{ height: tight ? 10 : 12, borderRadius: 6, backgroundColor: C.line, overflow: 'hidden' }}>
                      <View style={{ height: '100%', width: `${score}%`, backgroundImage: `linear-gradient(90deg, rgba(42,42,48,0.2), ${weak ? accent2 : accent})`, backgroundColor: score ? undefined : 'transparent' }} />
                    </View>
                  </Flash>
                  <Text style={{ width: 28, textAlign: 'right', fontFamily: F.bold, fontSize: 13, color: weak ? '#B9AEFF' : c.score === null ? C.muted : C.text }}>{c.score ?? '–'}</Text>
                </View>
              );
            })}
          </View>
          <View style={{ height: 1, backgroundColor: C.line }} />
          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <Text style={S.h}>Last 30 days</Text>
              <Text numberOfLines={1} style={[S.small, { flexShrink: 1 }]}>
                <Text style={{ color: accent }}>■</Text> done <Text style={{ color: accent2 }}>■</Text> skipped · 7-day avg
              </Text>
            </View>
            <View>
              {/* one continuous centre line behind the bars */}
              <View style={{ position: 'absolute', left: 0, right: 0, top: upH, height: 1, backgroundColor: C.lineHi }} />
              <View style={{ flexDirection: 'row', gap: 3 }}>
                {days.map((d, i) => {
                  const sel = i === selDay;
                  return (
                    <Pressable key={d.key} onPress={() => setSelDay(sel ? null : i)} hitSlop={{ top: 6, bottom: 6 }} accessibilityLabel={`${d.label}: ${d.done} done, ${d.skipped} skipped`}
                      style={{ flex: 1, borderRadius: 3, backgroundColor: sel ? rgba(accent, 0.18) : 'transparent' }}>
                      <View style={{ height: upH, justifyContent: 'flex-end', backgroundColor: 'rgba(255,255,255,0.035)', borderTopLeftRadius: 2, borderTopRightRadius: 2 }}>
                        <View style={{ height: Math.round((d.avgDone / maxAvg) * upH), borderTopLeftRadius: 2, borderTopRightRadius: 2, backgroundColor: sel ? accent : rgba(accent, 0.75) }} />
                      </View>
                      <View style={{ height: 1 }} />
                      <View style={{ height: downH, backgroundColor: 'rgba(255,255,255,0.035)', borderBottomLeftRadius: 2, borderBottomRightRadius: 2 }}>
                        <View style={{ height: Math.round((d.avgSkip / maxAvg) * downH), borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: sel ? accent2 : rgba(accent2, 0.7) }} />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 12, color: C.textDim }}>
              {selDay === null ? "Tap a bar for that day's exact numbers" : `${days[selDay].label}: ${days[selDay].done} done, ${days[selDay].skipped} skipped`}
            </Text>
          </View>
          <View style={{ height: 1, backgroundColor: C.line }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 26 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <FlameIcon size={18} color={streak.current > 0 ? accent : C.lineHi} />
              <Text style={S.h}>Streak</Text>
              <Text style={{ fontFamily: F.display, fontSize: 18, color: streak.current > 0 ? accent : C.muted }}>
                {streak.current} {streak.current === 1 ? 'day' : 'days'}
              </Text>
            </View>
            <Text numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right', fontFamily: F.body, fontSize: 11, color: C.muted }}>
              {streak.todayCounts ? 'Today counts ✓ · ' : ''}Best {streak.best}
            </Text>
          </View>
        </View>

        <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted, marginBottom: tight ? -2 : 0 }}>Today's routines · tap to open</Text>
        <View style={{ flex: 1, minHeight: 0, gap: 8 }} onLayout={(e) => setRoutinesH(e.nativeEvent.layout.height)}>
          {ROUTINE_IDS.map((r) => {
            const kind = sum.kinds[r];
            const { done, total } = sum.counts[r];
            const full = kind === 'full';
            const col = full ? sc.full : kind === 'timeout' ? sc.timeout : sc.progress;
            const barCol = full ? C.white : kind === 'timeout' ? C.muted : kind === 'progress' ? sc.progress : accent;
            const badge = full ? `All ${total} done` : kind === 'timeout' ? `Time ran out · ${done}/${total}` : `${done} of ${total} done`;
            return (
              <Pressable key={r} onPress={() => openRoutine(r)} style={({ pressed }) => ({ flex: 1, minHeight: 0, opacity: pressed ? 0.85 : 1 })}>
                <GlowBox kind={kind} color={col} pct={20 + (total ? (done / total) * 75 : 0)}
                  style={{ flex: 1, paddingHorizontal: 16, paddingVertical: compactCards ? 8 : 14, justifyContent: compactCards ? 'center' : 'space-between', gap: compactCards ? 6 : 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: F.display, fontSize: compactCards ? 19 : 22, color: kind === 'timeout' ? C.muted : C.white }}>{data.routines[r].label}</Text>
                    <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 14, color: kind === 'timeout' ? C.muted : C.text }}>{badge}</Text>
                  </View>
                  <View style={{ height: compactCards ? 6 : 8, borderRadius: 4, overflow: 'hidden', backgroundColor: full ? 'rgba(14,14,16,0.35)' : C.line }}>
                    <View style={{ height: '100%', width: `${total ? (done / total) * 100 : 0}%`, backgroundColor: barCol }} />
                  </View>
                </GlowBox>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Pinned month grid */}
      <View style={{ paddingHorizontal: 16, paddingTop: tight ? 8 : 10, paddingBottom: (tight ? 8 : 12) + insets.bottom }}>
        <Pressable onPress={openYear} accessibilityLabel={`${monthName}: end-of-day levels. Open year view`}
          style={({ pressed }) => [S.card, { paddingVertical: tight ? 8 : 10, paddingHorizontal: 12, gap: 6, opacity: pressed ? 0.85 : 1 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <Text style={S.h}>{monthName}</Text>
            <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: F.body, fontSize: 10, color: C.muted }}>End-of-day level · tap for year</Text>
          </View>
          <MonthGrid year={now.getFullYear()} month={now.getMonth()} tierOf={tierOf} colors={tcols} todayKey={today} gap={tight ? 2 : 3} />
        </Pressable>
      </View>
    </View>
  );
}
