import { widgetData } from './android';
import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BottomNav } from './components/ui/BottomNav';
import {
  applyRoutinePack,
  createHabit,
  db,
  DEFAULT_SETTINGS,
  deleteHabit,
  ensureSettings,
  saveRestReflection,
  toggleHabitCompletion,
  updateHabit,
  updateSettings,
} from './db/database';
import { getTodayLocal } from './domain/date';
import { calculateSixtyRepProgress } from './domain/metrics';
import type { Habit, HabitTemplate, RestReason, RoutinePack, TabId } from './domain/types';
import { FocusSessionScreen } from './screens/FocusSessionScreen';
import { HabitDetailScreen } from './screens/HabitDetailScreen';
import { MilestoneRecapScreen } from './screens/MilestoneRecapScreen';
import { NewHabitSheet } from './screens/NewHabitSheet';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RestReflectionSheet } from './screens/RestReflectionSheet';
import { RoutinePacksScreen } from './screens/RoutinePacksScreen';
import { StatsScreen } from './screens/StatsScreen';
import { TimelineScreen } from './screens/TimelineScreen';
import { TodayScreen } from './screens/TodayScreen';

type OverlayView =
  | { type: 'none' }
  | { type: 'detail'; habitId: string }
  | { type: 'focus'; habitId: string }
  | { type: 'recap' }
  | { type: 'packs' };

export const App: React.FC = () => {
  const [todayDate, setTodayDate] = useState(getTodayLocal);
  const [selectedDate, setSelectedDate] = useState<string>(todayDate);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [overlay, setOverlay] = useState<OverlayView>({ type: 'none' });
  const [newHabitOpen, setNewHabitOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [restHabit, setRestHabit] = useState<Habit | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void ensureSettings().then(() => setReady(true));
  }, []);

  const storedHabits = useLiveQuery(() => db.habits.toArray(), []);
  const habits = storedHabits ?? [];
  const storedLogs = useLiveQuery(() => db.logs.toArray(), []);
  const logs = storedLogs ?? [];
  const settings = useLiveQuery(() => db.settings.get('default'), []) ?? DEFAULT_SETTINGS;

  useEffect(() => {
    const refresh = () => {
      const now = getTodayLocal();
      if (now !== todayDate) {
        setTodayDate(now);
        setSelectedDate(now);
      }
    };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [todayDate]);

  useEffect(() => {
    if (storedHabits && storedLogs && settings.onboardingCompleted) {
      window.Rutin?.widgets(widgetData(storedHabits, storedLogs, todayDate, settings.pausedDates));
    }
  }, [storedHabits, storedLogs, settings, todayDate]);

  useEffect(() => {
    const splash = document.querySelector('.launch-screen');
    if (!ready || !splash) return;
    const dismiss = () => {
      splash.remove();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dismiss();
      return;
    }
    const fade = splash.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: Math.max(0, 1000 - performance.now()),
      duration: 220,
    });
    fade.onfinish = dismiss;
    return () => fade.cancel();
  }, [ready]);

  useEffect(() => {
    function handleBack(event: Event) {
      if (restHabit) setRestHabit(null);
      else if (newHabitOpen) {
        setNewHabitOpen(false);
        setEditingHabit(null);
      } else if (overlay.type !== 'none') setOverlay({ type: 'none' });
      else if (activeTab !== 'today') setActiveTab('today');
      else return;
      event.preventDefault();
    }
    window.addEventListener('rutin-back', handleBack);
    return () => window.removeEventListener('rutin-back', handleBack);
  }, [restHabit, newHabitOpen, overlay.type, activeTab]);

  if (!ready) return null;

  if (!settings.onboardingCompleted) {
    return (
      <OnboardingScreen
        onComplete={async (selectedTemplates) => {
          for (const tpl of selectedTemplates) {
            await createHabit(tpl, todayDate);
          }
          await updateSettings({ onboardingCompleted: true });
        }}
      />
    );
  }

  const handleToggleComplete = async (habit: Habit) => {
    const result = await toggleHabitCompletion(habit.id, selectedDate);
    if (result === 'completed') {
      const updatedLogs = await db.logs.where('habitId').equals(habit.id).toArray();
      const prog = calculateSixtyRepProgress(habit.id, updatedLogs);
      if (prog.completed === 60) {
        setOverlay({ type: 'recap' });
      }
    }
  };

  const handleSaveHabit = async (template: HabitTemplate, editingId?: string) => {
    if (editingId) {
      const existing = habits.find((h) => h.id === editingId);
      if (existing) {
        await updateHabit({ ...existing, ...template });
      }
    } else {
      await createHabit(template, selectedDate);
    }
    setEditingHabit(null);
  };

  const handleConfirmRest = async (reason: RestReason, note?: string) => {
    if (!restHabit) return;
    await saveRestReflection(restHabit.id, selectedDate, reason, note);
    setRestHabit(null);
  };

  const handleApplyPack = async (pack: RoutinePack) => {
    const added = await applyRoutinePack(pack, todayDate);
    return added.length;
  };

  const detailHabit =
    overlay.type === 'detail' ? habits.find((h) => h.id === overlay.habitId) ?? null : null;
  const focusHabit =
    overlay.type === 'focus' ? habits.find((h) => h.id === overlay.habitId) ?? null : null;

  return (
    <div className="app-shell relative">
      {overlay.type === 'detail' && detailHabit ? (
        <HabitDetailScreen
          habit={detailHabit}
          logs={logs}
          settings={settings}
          selectedDate={selectedDate}
          onBack={() => setOverlay({ type: 'none' })}
          onEdit={(h) => {
            setEditingHabit(h);
            setNewHabitOpen(true);
          }}
          onToggleComplete={handleToggleComplete}
          onOpenRest={(h) => setRestHabit(h)}
          onDelete={async (h) => {
            await deleteHabit(h.id);
            setOverlay({ type: 'none' });
          }}
        />
      ) : overlay.type === 'focus' && focusHabit ? (
        <FocusSessionScreen
          habit={focusHabit}
          onClose={() => setOverlay({ type: 'none' })}
          onComplete={async (elapsedSeconds) => {
            await toggleHabitCompletion(focusHabit.id, selectedDate, elapsedSeconds);
            setOverlay({ type: 'none' });
          }}
        />
      ) : overlay.type === 'recap' ? (
        <MilestoneRecapScreen
          habits={habits}
          logs={logs}
          settings={settings}
          todayDate={todayDate}
          onClose={() => setOverlay({ type: 'none' })}
        />
      ) : overlay.type === 'packs' ? (
        <RoutinePacksScreen
          onBack={() => setOverlay({ type: 'none' })}
          onApplyPack={handleApplyPack}
          onCreateCustom={() => {
            setOverlay({ type: 'none' });
            setEditingHabit(null);
            setNewHabitOpen(true);
          }}
        />
      ) : (
        <>
          {activeTab === 'today' && (
            <TodayScreen
              habits={habits}
              logs={logs}
              settings={settings}
              selectedDate={selectedDate}
              todayDate={todayDate}
              onSelectDate={setSelectedDate}
              onToggleComplete={handleToggleComplete}
              onOpenDetail={(h) => setOverlay({ type: 'detail', habitId: h.id })}
              onStartFocus={(h) => setOverlay({ type: 'focus', habitId: h.id })}
              onOpenNewHabit={() => {
                setEditingHabit(null);
                setNewHabitOpen(true);
              }}
              onOpenPacks={() => setOverlay({ type: 'packs' })}
              onOpenRecap={() => setOverlay({ type: 'recap' })}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineScreen
              habits={habits}
              logs={logs}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onToggleComplete={handleToggleComplete}
              onOpenDetail={(h) => setOverlay({ type: 'detail', habitId: h.id })}
            />
          )}

          {activeTab === 'stats' && (
            <StatsScreen
              habits={habits}
              logs={logs}
              settings={settings}
              todayDate={todayDate}
              onOpenHabitDetail={(h) => setOverlay({ type: 'detail', habitId: h.id })}
              onOpenRecap={() => setOverlay({ type: 'recap' })}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              habits={habits}
              logs={logs}
              settings={settings}
              todayDate={todayDate}
              onOpenPacks={() => setOverlay({ type: 'packs' })}
              onOpenRecap={() => setOverlay({ type: 'recap' })}
            />
          )}

          <BottomNav activeTab={activeTab} onChange={setActiveTab} />
        </>
      )}

      <NewHabitSheet
        open={newHabitOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setNewHabitOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
      />

      <RestReflectionSheet
        open={restHabit !== null}
        habit={restHabit}
        onClose={() => setRestHabit(null)}
        onConfirmRest={handleConfirmRest}
      />
    </div>
  );
};

export default App;
