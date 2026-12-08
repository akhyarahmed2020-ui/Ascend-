import React, { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../store';
import { C, DEFAULT_HEADERS, F, SWATCHES, THEMES, TIER_NAMES } from '../theme';
import type { PictureKey } from '../types';
import { pickImage } from '../images';
import { Avatar, Btn, GlowBox, S } from '../components/ui';
import { ChevronLeft, CloseIcon, PlusIcon } from '../components/Icons';

function Section({ title, children, hint }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={[S.label, { marginTop: 10 }]}>{title}</Text>
      {hint ? <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: -4 }}>{hint}</Text> : null}
      {children}
    </View>
  );
}

function Swatches({ value, onPick, label }: { value: string; onPick: (hex: string) => void; label: string }) {
  return (
    <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {SWATCHES.map((s) => {
        const sel = s.hex.toLowerCase() === value.toLowerCase();
        return (
          <Pressable key={s.hex} accessibilityLabel={`${label}: ${s.name}`} accessibilityState={{ selected: sel }} onPress={() => onPick(s.hex)}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: s.hex, borderWidth: 3, borderColor: sel ? C.white : 'transparent' }} />
        );
      })}
    </View>
  );
}

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const store = useStore();
  const { data } = store;
  const st = data.settings;
  const insets = useSafeAreaInsets();
  const [newCat, setNewCat] = useState('');
  const [name, setName] = useState(st.name);
  const [resetOpen, setResetOpen] = useState(false);

  const pics: [PictureKey, string][] = [['home', 'Dashboard header'], ['morning', 'Morning header'], ['day', 'Day header'], ['night', 'Night header']];
  const ringFor = (i: number) => (i === 0 ? st.stateColors.timeout : i === 1 ? C.lineHi : i === 5 ? st.stateColors.full : st.stateColors.progress);
  const currentTheme = THEMES.find((t) => t.accent === st.accent && t.accent2 === st.accent2)?.name;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: C.card, borderBottomWidth: 1, borderColor: C.line, gap: 2 }}>
        <Pressable onPress={() => { store.updateSettings({ name: name.trim() || 'Player' }); onBack(); }} style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center' }}>
          <ChevronLeft size={18} color="#FF7A50" />
          <Text style={{ color: '#FF7A50', fontFamily: F.semi, fontSize: 15 }}>Home</Text>
        </Pressable>
        <Text style={{ fontFamily: F.display, fontSize: 28, color: C.text }}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 + insets.bottom, gap: 8 }} keyboardShouldPersistTaps="handled">
        <Section title="Name">
          <TextInput value={name} onChangeText={setName} onEndEditing={() => store.updateSettings({ name: name.trim() || 'Player' })} maxLength={24}
            style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, color: C.text, fontSize: 16, fontFamily: F.semi }} />
        </Section>

        <Section title="Avatar pictures" hint="One picture per level. Your avatar starts each day weak and changes as you tick tasks off. Empty levels borrow the nearest picture.">
          <View style={[S.card, { padding: 12, flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }]}>
            {TIER_NAMES.map((n, i) => (
              <View key={n} style={{ width: '33.33%', alignItems: 'center', gap: 4 }}>
                <Pressable accessibilityLabel={`Choose avatar picture for ${n}`} onPress={async () => { const u = await pickImage([1, 1]); if (u) store.setAvatar(i, u); }}>
                  <Avatar uri={st.avatars[i]} tier={i} size={64} ring={ringFor(i)} />
                </Pressable>
                <Text style={{ fontFamily: F.body, fontSize: 11, color: C.textDim, textAlign: 'center' }}>{n}</Text>
                {st.avatars[i] ? (
                  <Pressable onPress={() => store.setAvatar(i, null)} hitSlop={8}><Text style={{ fontFamily: F.semi, fontSize: 11, color: '#FF7A50' }}>Remove</Text></Pressable>
                ) : (
                  <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>Tap to add</Text>
                )}
              </View>
            ))}
          </View>
        </Section>

        <Section title="Header pictures">
          {pics.map(([k, label]) => {
            const uri = st.pictures[k];
            return (
              <View key={k} style={[S.card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }]}>
                <View style={{ width: 56, height: 40, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
                  {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} /> : <LinearGradient colors={DEFAULT_HEADERS[k] as [string, string, ...string[]]} style={{ flex: 1 }} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text }}>{label}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>{uri ? 'Your picture' : 'Default colours'}</Text>
                </View>
                <Btn small label={uri ? 'Change' : 'Add'} color={C.textDim} onPress={async () => { const u = await pickImage(); if (u) store.setPicture(k, u); }} />
                {uri ? <Btn small label="Remove" color="#FF7A50" style={{ borderWidth: 0, paddingHorizontal: 6 }} onPress={() => store.setPicture(k, null)} /> : null}
              </View>
            );
          })}
        </Section>

        <Section title={`Theme${currentTheme ? ` · ${currentTheme}` : ''}`}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {THEMES.map((t) => {
              const sel = t.name === currentTheme;
              return (
                <Pressable key={t.name} onPress={() => store.applyTheme(t)} accessibilityState={{ selected: sel }}
                  style={{ width: '31.5%', minHeight: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.card, borderWidth: 2, borderColor: sel ? t.accent : C.line }}>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: t.accent }} />
                    <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: t.accent2 }} />
                  </View>
                  <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.text }}>{t.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Accent colours">
          <View style={[S.card, { padding: 12, gap: 12 }]}>
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text }}>Main accent</Text>
            <Swatches label="Main accent" value={st.accent} onPick={(accent) => store.updateSettings({ accent })} />
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text }}>Second accent</Text>
            <Swatches label="Second accent" value={st.accent2} onPick={(accent2) => store.updateSettings({ accent2 })} />
          </View>
        </Section>

        <Section title="Routine glow colours" hint="Not started has no glow.">
          {([['progress', 'In progress', 'progress', 3], ['full', 'Fully done', 'full', 5], ['timeout', 'Time ran out', 'timeout', 2]] as const).map(([key, label, kind, n]) => (
            <View key={key} style={[S.card, { padding: 12, gap: 10 }]}>
              <GlowBox kind={kind} color={st.stateColors[key]} pct={65} style={{ minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: F.display, fontSize: 16, color: C.white }}>{label}</Text>
                <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.text }}>{kind === 'full' ? 'All 5 done' : kind === 'timeout' ? `Time ran out · ${n} of 5` : `${n} of 5 done`}</Text>
              </GlowBox>
              <Swatches label={`${label} colour`} value={st.stateColors[key]} onPick={(hex) => store.updateSettings({ stateColors: { ...st.stateColors, [key]: hex } })} />
            </View>
          ))}
        </Section>

        <Section title="Categories" hint="Each task belongs to one. They show as character stats on the home screen.">
          {data.categories.map((c) => (
            <View key={c.id} style={[S.card, { flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 4, minHeight: 52 }]}>
              <TextInput defaultValue={c.name} onEndEditing={(e) => { const v = e.nativeEvent.text.trim(); if (v) store.renameCategory(c.id, v); }} maxLength={22}
                style={{ flex: 1, color: C.text, fontFamily: F.semi, fontSize: 15, minHeight: 44 }} />
              {data.categories.length > 1 && (
                <Pressable accessibilityLabel={`Remove ${c.name}`} hitSlop={6} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                  onPress={() => Alert.alert(`Remove ${c.name}?`, `Tasks in it move to ${data.categories.find((x) => x.id !== c.id)!.name}.`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Remove', style: 'destructive', onPress: () => store.removeCategory(c.id) },
                  ])}>
                  <CloseIcon color={C.muted} />
                </Pressable>
              )}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={newCat} onChangeText={setNewCat} placeholder="New category, e.g. Health" placeholderTextColor={C.muted} maxLength={22}
              style={{ flex: 1, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, color: C.text, fontSize: 15, fontFamily: F.semi }} />
            <Pressable accessibilityLabel="Add category" disabled={!newCat.trim()} onPress={() => { store.addCategory(newCat); setNewCat(''); }}
              style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: st.accent, alignItems: 'center', justifyContent: 'center', opacity: newCat.trim() ? 1 : 0.4 }}>
              <PlusIcon color={C.bg} />
            </Pressable>
          </View>
        </Section>

        <View style={{ marginTop: 24, gap: 6, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted, textAlign: 'center' }}>Everything stays on this phone. Nothing is uploaded anywhere.</Text>
          <Pressable onPress={() => setResetOpen(true)} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted, textDecorationLine: 'underline' }}>Advanced · reset all progress…</Text>
          </Pressable>
        </View>
      </ScrollView>
      {resetOpen && <ResetDialog onClose={() => setResetOpen(false)} onErase={() => { store.resetProgress(); setResetOpen(false); }} />}
    </View>
  );
}

function ResetDialog({ onClose, onErase }: { onClose: () => void; onErase: () => void }) {
  const [typed, setTyped] = useState('');
  const ok = typed.trim().toUpperCase() === 'RESET';
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: C.card, borderRadius: 20, borderWidth: 2, borderColor: C.line, padding: 20, gap: 12 }}>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text }}>Reset all progress?</Text>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: C.textDim, lineHeight: 20 }}>
            This permanently erases:{'\n'}• every ticked task and day of history{'\n'}• your streaks{'\n'}• your character stats{'\n'}• your calendar days
          </Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted, lineHeight: 18 }}>
            Your pictures, theme, colours, name, categories and routine tasks stay.
          </Text>
          <Text style={S.label}>Type RESET to confirm</Text>
          <TextInput value={typed} onChangeText={setTyped} autoCapitalize="characters" autoCorrect={false} placeholder="RESET" placeholderTextColor={C.lineHi}
            style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: ok ? '#FF7A50' : C.line, backgroundColor: C.bg, color: C.text, fontSize: 16, fontFamily: F.semi }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn label="Cancel" color={C.textDim} onPress={onClose} style={{ flex: 1 }} />
            <Btn label="Erase" filled color="#FF5A3C" disabled={!ok} onPress={onErase} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
