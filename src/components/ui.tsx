import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, DEFAULT_HEADERS, F, rgba } from '../theme';
import type { RoutineKind } from '../logic';
import { Face } from './Icons';

// Header picture that fades into the dark background (dashboard + routine screens).
export function HeaderPicture({ uri, fallback, height, children, style }: {
  uri?: string | null; fallback: keyof typeof DEFAULT_HEADERS; height: number; children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const g = DEFAULT_HEADERS[fallback];
  return (
    <View style={[{ height, overflow: 'hidden' }, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <LinearGradient colors={g as [string, string, ...string[]]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
      )}
      <LinearGradient
        colors={['rgba(14,14,16,0.15)', 'rgba(14,14,16,0)', 'rgba(14,14,16,0.75)', C.bg]}
        locations={[0, 0.3, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

// Round avatar: user picture for the level, or a placeholder face.
export function Avatar({ uri, tier, size, ring, glow, scale = 1, dim }: {
  uri?: string | null; tier: number; size: number; ring: string; glow?: number; scale?: number; dim?: boolean;
}) {
  const bgs = [['#6B6B75', '#27272A'], ['#3A3A42', '#1A1A1E'], ['#8E7CF8', '#3B2F8F'], ['#8E7CF8', '#5B4BC4'], ['#B9AEFF', '#6D5AE6'], ['#FF4F1F', '#F5B83D']];
  const bw = Math.max(3, Math.round(size / 27));
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, borderWidth: bw, borderColor: ring,
        transform: [{ scale }], opacity: dim ? 0.7 : 1, overflow: 'hidden',
        boxShadow: glow ? `0 0 ${Math.round(8 + glow * 30)}px ${rgba(ring.startsWith('#') ? ring : '#3A3A42', 0.35 + glow * 0.5)}` : undefined,
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
      ) : (
        <LinearGradient colors={bgs[Math.max(0, tier)] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: size * 0.1 }}>
          <Face tier={tier} />
        </LinearGradient>
      )}
    </View>
  );
}

// Glow for routine cards, rising from the bottom (agreed colour states).
export function glowFor(kind: RoutineKind, col: string, pct: number) {
  if (kind === 'full') return { colors: [rgba(col, 0.75), rgba(col, 0.25), C.card], locations: [0, 0.55, 1], border: col, text: C.white, shadow: `0 10px 28px ${rgba(col, 0.4)}` };
  if (kind === 'progress') {
    const p = Math.min(0.85, pct / 100);
    return { colors: [rgba(col, 0.55), rgba(col, 0.12), C.card], locations: [0, p, Math.min(1, p + 0.15)], border: rgba(col, 0.6), text: C.text, shadow: undefined };
  }
  if (kind === 'timeout') return { colors: [rgba(col, 0.45), C.card, C.card], locations: [0, 0.7, 1], border: rgba(col, 0.6), text: C.muted, shadow: undefined };
  return { colors: [C.card, C.card, C.card], locations: [0, 0.5, 1], border: C.line, text: C.text, shadow: undefined };
}

export function GlowBox({ kind, color, pct, style, children }: { kind: RoutineKind; color: string; pct: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const g = glowFor(kind, color, pct);
  return (
    <View style={[{ borderRadius: 16, borderWidth: 2, borderColor: g.border, boxShadow: g.shadow, overflow: 'hidden' }, style]}>
      <LinearGradient colors={g.colors as [string, string, string]} locations={g.locations as [number, number, number]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

export function Btn({ label, onPress, color, filled, style, disabled, small }: {
  label: string; onPress: () => void; color: string; filled?: boolean; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          minHeight: small ? 40 : 48, paddingHorizontal: small ? 12 : 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
          backgroundColor: filled ? color : 'transparent', borderWidth: filled ? 0 : 2, borderColor: filled ? 'transparent' : color,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: filled ? C.bg : color, fontFamily: F.semi, fontSize: small ? 13 : 15 }}>{label}</Text>
    </Pressable>
  );
}

export const S = StyleSheet.create({
  card: { backgroundColor: C.card, borderColor: C.line, borderWidth: 2, borderRadius: 16 },
  h: { fontFamily: F.bold, fontSize: 14, color: C.text },
  small: { fontFamily: F.body, fontSize: 11, color: C.muted },
  label: { fontFamily: F.semi, fontSize: 13, color: C.muted },
  glassBtn: {
    width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center',
  },
});

// Text for the one-screen home: ignores the phone's "large font" setting beyond a small
// bump, otherwise the fixed one-screen layout can't fit.
export function T(props: React.ComponentProps<typeof Text>) {
  return <Text maxFontSizeMultiplier={1.05} {...props} />;
}
