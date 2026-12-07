import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Vibration } from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { C, F, rgba } from '../theme';
import { clock, summarize } from '../logic';
import type { RoutineId, Task } from '../types';
import { Btn, HeaderPicture, S } from '../components/ui';
import { CheckIcon, ChevronLeft, CloseIcon, PencilIcon, PlusIcon, ResetIcon } from '../components/Icons';

type Focus = { taskId: string; total: number; left: number; endsAt: number | null; rang: boolean };

function Stepper({ value, onChange, unit, step = 1, min = 1, max = 720 }: { value: number; onChange: (v: number) => void; unit: string; step?: number; min?: number; max?: number }) {
  const b = { width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Pressable accessibilityLabel={`Less ${unit}`} onPress={() => onChange(Math.max(min, value - step))} style={b}><Text style={{ color: C.text, fontSize: 22, fontFamily: F.bold }}>−</Text></Pressable>
      <Text style={{ minWidth: 70, textAlign: 'center', color: C.text, fontFamily: F.semi, fontSize: 16 }}>{value} {unit}</Text>
      <Pressable accessibilityLabel={`More ${unit}`} onPress={() => onChange(Math.min(max, value + step))} style={b}><Text style={{ color: C.text, fontSize: 22, fontFamily: F.bold }}>+</Text></Pressable>
    </View>
  );
}

export function RoutineScreen({ id, onBack }: { id: RoutineId; onBack: () => void }) {
  const store = useStore();
  const { data, now, today } = store;
  const insets = useSafeAreaInsets();
  const routine = data.routines[id];
  const { accent, stateColors: sc } = data.settings;
  const rec = data.days[today];
  const doneIds = rec?.done[id] || [];
  const sum = summarize(data, today, today);
  const kind = sum.kinds[id];
  const allDone = kind === 'full';
  const timer = store.timerLeft(id);
  const [edit, setEdit] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const target = useRef<React.ComponentRef<typeof View>>(null);
  const catName = (cid: string) => data.categories.find((c) => c.id === cid)?.name || '—';

  // Focus timer tick (driven by the shared clock).
  const focusLeft = focus ? (focus.endsAt !== null ? Math.max(0, (focus.endsAt - now.getTime()) / 1000) : focus.left) : 0;
  useEffect(() => {
    if (focus && focus.endsAt !== null && focusLeft <= 0 && !focus.rang) {
      Vibration.vibrate([0, 300, 150, 300, 150, 300]);
      setFocus({ ...focus, endsAt: null, left: 0, rang: true });
    }
  }, [focusLeft]);

  const focusTask = focus ? routine.tasks.find((t) => t.id === focus.taskId) : null;
  const openFocus = (t: Task) => setFocus({ taskId: t.id, total: t.focusMin * 60, left: t.focusMin * 60, endsAt: null, rang: false });
  const toggleFocus = () => {
    if (!focus) return;
    if (focus.endsAt !== null) setFocus({ ...focus, endsAt: null, left: focusLeft });
    else {
      const secs = focus.left > 0 ? focus.left : focus.total;
      setFocus({ ...focus, endsAt: Date.now() + secs * 1000, left: secs, rang: false });
    }
  };
  const nudgeFocus = (min: number) => {
    if (!focus || focus.endsAt !== null) return;
    const total = Math.max(60, Math.min(180 * 60, focus.total + min * 60));
    setFocus({ ...focus, total, left: total, rang: false });
    if (focusTask) store.saveTask(id, { ...focusTask, focusMin: total / 60 });
  };

  const timerCol = kind === 'timeout' ? sc.timeout : accent;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <BlurTargetView ref={target} style={{ flex: 1, backgroundColor: C.bg }}>
        <HeaderPicture uri={data.settings.pictures[id]} fallback={id} height={204 + insets.top}>
          <View style={{ position: 'absolute', top: insets.top + 10, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable onPress={onBack} style={st.pill}><ChevronLeft size={18} /><Text style={st.pillTxt}>Home</Text></Pressable>
            <Pressable onPress={() => setEdit(!edit)} style={[st.pill, edit && { backgroundColor: accent }]}>
              {edit ? null : <PencilIcon size={16} />}
              <Text style={[st.pillTxt, edit && { color: C.bg }]}>{edit ? 'Done editing' : 'Edit'}</Text>
            </Pressable>
          </View>
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 64, gap: 2 }}>
            <Text style={{ fontFamily: F.medium, fontSize: 12, color: C.textSoft }}>
              {sum.counts[id].done} of {sum.counts[id].total} done{kind === 'timeout' ? ' · time ran out' : ''}
            </Text>
            <Text style={{ fontFamily: F.display, fontSize: 30, color: C.white }}>{routine.label} routine</Text>
          </View>
        </HeaderPicture>

        <View style={{ flex: 1, marginTop: -48, paddingHorizontal: 16, gap: 10, paddingBottom: 12 + insets.bottom }}>
          {/* Master routine timer */}
          <View style={[S.card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 16, borderColor: kind === 'timeout' ? rgba(sc.timeout, 0.8) : C.line }]}>
            <View style={{ gap: 2, flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.muted }}>
                {edit ? 'Routine length' : "Master timer · tap a task to focus"}
              </Text>
              {edit ? (
                <Stepper value={routine.minutes} unit="min" step={5} onChange={(v) => store.setRoutineMinutes(id, v)} />
              ) : (
                <Text style={{ fontFamily: F.display, fontSize: 28, color: kind === 'timeout' ? C.muted : C.text }}>
                  {kind === 'timeout' ? "Time's up" : clock(timer.left)}
                </Text>
              )}
            </View>
            {!edit && (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Pressable accessibilityLabel="Reset timer" onPress={() => store.resetTimer(id)} style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
                  <ResetIcon size={18} color={C.textDim} />
                </Pressable>
                {!allDone && kind !== 'timeout' && (
                  <Btn label={timer.running ? 'Pause' : timer.left < routine.minutes * 60 ? 'Resume' : 'Start'} filled color={timerCol}
                    onPress={() => (timer.running ? store.pauseTimer(id) : store.startTimer(id))} />
                )}
              </View>
            )}
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8, paddingBottom: 4 }} showsVerticalScrollIndicator={false}>
            {routine.tasks.map((t) => {
              const done = doneIds.includes(t.id);
              return (
                <View key={t.id} style={[S.card, { borderWidth: 1, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingVertical: 4, paddingHorizontal: 12 }]}>
                  {edit ? (
                    <Pressable accessibilityLabel={`Edit ${t.name}`} onPress={() => setEditing(t)} style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: C.lineHi, alignItems: 'center', justifyContent: 'center' }}>
                      <PencilIcon size={18} color={C.textDim} />
                    </Pressable>
                  ) : (
                    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`Mark ${t.name} done`}
                      onPress={() => store.toggleTask(id, t.id)}
                      style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? accent : C.card, borderColor: done ? accent : C.lineHi }}>
                      {done && <CheckIcon />}
                    </Pressable>
                  )}
                  <Pressable onPress={() => (edit ? setEditing(t) : openFocus(t))} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.medium, fontSize: 15, color: done && !edit ? C.muted : C.text, textDecorationLine: done && !edit ? 'line-through' : 'none' }}>{t.name}</Text>
                    {edit && <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>Focus timer {t.focusMin} min</Text>}
                  </Pressable>
                  <Text numberOfLines={1} style={{ maxWidth: 120, fontFamily: F.semi, fontSize: 11, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden', backgroundColor: C.line, color: '#C4BBFF' }}>{catName(t.categoryId)}</Text>
                </View>
              );
            })}
            {edit && routine.tasks.length < 12 && (
              <Pressable onPress={() => setEditing(store.addTask(id))} style={[S.card, { borderStyle: 'dashed', borderColor: C.lineHi, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]}>
                <PlusIcon size={18} color={accent} />
                <Text style={{ fontFamily: F.semi, fontSize: 15, color: accent }}>Add task</Text>
              </Pressable>
            )}
          </ScrollView>

          {!edit && (
            <Btn
              label={allDone ? 'Complete routine' : 'Check off all tasks to complete'}
              filled={allDone}
              color={allDone ? accent : C.muted}
              style={!allDone ? { backgroundColor: C.cardHi, borderWidth: 0 } : undefined}
              onPress={() => allDone && onBack()}
            />
          )}
        </View>
      </BlurTargetView>

      {/* Focus timer pop-up over a blurred background */}
      {focus && focusTask && (
        <View style={StyleSheet.absoluteFill}>
          <BlurView blurTarget={target} intensity={40} tint="dark" blurMethod="dimezisBlurViewSdk31Plus" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 28 }]}>
            <View accessibilityRole="none" style={{ width: '100%', padding: 24, borderRadius: 24, backgroundColor: C.card, alignItems: 'center', gap: 12 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, letterSpacing: 1, color: C.muted }}>FOCUS TIMER</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 18, color: C.text, textAlign: 'center' }}>{focusTask.name}</Text>
              <Text style={{ fontFamily: F.display, fontSize: 64, color: accent }}>{focus.rang ? "Time's up" : clock(focusLeft)}</Text>
              {focus.endsAt === null && !focus.rang ? (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Btn small label="−1 min" color={C.textDim} onPress={() => nudgeFocus(-1)} />
                  <Btn small label="+1 min" color={C.textDim} onPress={() => nudgeFocus(1)} />
                  <Btn small label="+5 min" color={C.textDim} onPress={() => nudgeFocus(5)} />
                </View>
              ) : (
                <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{focus.rang ? 'Nice work. Tick it off?' : 'Stay with this one task'}</Text>
              )}
              <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
                <Btn label={focus.endsAt !== null ? 'Pause' : focus.rang ? 'Restart' : focus.left < focus.total ? 'Resume' : 'Start'} color={accent} onPress={toggleFocus} style={{ flex: 1 }} />
                <Btn label="Done" filled color={accent} style={{ flex: 1 }} onPress={() => { store.toggleTask(id, focusTask.id, true); setFocus(null); }} />
              </View>
              <Pressable onPress={() => setFocus(null)} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.muted }}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {editing && (
        <TaskEditor
          task={editing}
          canDelete={routine.tasks.length > 1}
          onClose={() => setEditing(null)}
          onSave={(t) => { store.saveTask(id, t); setEditing(null); }}
          onDelete={() => { store.removeTask(id, editing.id); setEditing(null); }}
        />
      )}
    </View>
  );
}

function TaskEditor({ task, onSave, onClose, onDelete, canDelete }: { task: Task; onSave: (t: Task) => void; onClose: () => void; onDelete: () => void; canDelete: boolean }) {
  const { data } = useStore();
  const accent = data.settings.accent;
  const [t, setT] = useState(task);
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }} onPress={onClose} />
      <View style={{ backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 20 + insets.bottom, gap: 14, borderTopWidth: 2, borderColor: C.line }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: F.display, fontSize: 22, color: C.text }}>Edit task</Text>
          <Pressable accessibilityLabel="Close" onPress={onClose} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><CloseIcon color={C.muted} /></Pressable>
        </View>
        <Text style={S.label}>Name</Text>
        <TextInput value={t.name} onChangeText={(name) => setT({ ...t, name })} placeholder="What needs doing?" placeholderTextColor={C.muted} selectTextOnFocus={t.name === 'New task'}
          style={{ minHeight: 48, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.bg, color: C.text, fontSize: 16, fontFamily: F.semi }} />
        <Text style={S.label}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {data.categories.map((c) => {
            const sel = c.id === t.categoryId;
            return (
              <Pressable key={c.id} onPress={() => setT({ ...t, categoryId: c.id })}
                style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center', borderWidth: 2, borderColor: sel ? accent : C.line, backgroundColor: sel ? rgba(accent, 0.15) : 'transparent' }}>
                <Text style={{ fontFamily: F.semi, fontSize: 13, color: sel ? C.white : C.textDim }}>{c.name}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={S.label}>Focus timer length</Text>
        <Stepper value={t.focusMin} unit="min" max={180} onChange={(focusMin) => setT({ ...t, focusMin })} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          {canDelete && <Btn label="Delete" color="#FF7A50" onPress={onDelete} style={{ flex: 1 }} />}
          <Btn label="Save" filled color={accent} onPress={() => onSave({ ...t, name: t.name.trim() || 'Untitled task' })} style={{ flex: 2 }} />
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  pill: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: 'rgba(14,14,16,0.55)', flexDirection: 'row', alignItems: 'center', gap: 4 },
  pillTxt: { color: C.white, fontSize: 15, fontFamily: F.semi },
});

