import { useState, useEffect, useCallback } from "react";

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  createdAt: string;
  reminderTime?: string;
  completions: string[]; // ISO date strings (YYYY-MM-DD)
  streak: number;
}

export interface HabitStore {
  habits: Habit[];
  addHabit: (name: string, emoji: string, reminderTime?: string) => void;
  deleteHabit: (id: string) => void;
  toggleToday: (id: string) => void;
  isTodayComplete: (habit: Habit) => boolean;
  allCompletedToday: boolean;
  todayCompletionRate: number;
  getWeeklyData: () => { day: string; count: number; total: number }[];
  updateReminder: (id: string, time: string) => void;
}

const today = () => new Date().toISOString().split("T")[0];

function calcStreak(completions: string[]): number {
  if (!completions.length) return 0;
  const sorted = [...completions].sort().reverse();
  const todayStr = today();
  let streak = 0;
  let current = new Date();

  for (let i = 0; i < 365; i++) {
    const dateStr = current.toISOString().split("T")[0];
    if (sorted.includes(dateStr)) {
      // Allow today or yesterday to start streak
      if (i === 0 || i === 1 || streak > 0) {
        streak++;
      }
    } else {
      if (dateStr !== todayStr) break;
    }
    current.setDate(current.getDate() - 1);
  }
  return streak;
}

export function useHabits(): HabitStore {
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const stored = localStorage.getItem("habitai_habits");
      return stored ? JSON.parse(stored) : getDefaultHabits();
    } catch {
      return getDefaultHabits();
    }
  });

  useEffect(() => {
    localStorage.setItem("habitai_habits", JSON.stringify(habits));
  }, [habits]);

  const addHabit = useCallback((name: string, emoji: string, reminderTime?: string) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name,
      emoji,
      createdAt: new Date().toISOString(),
      reminderTime,
      completions: [],
      streak: 0,
    };
    setHabits(prev => [...prev, newHabit]);
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const toggleToday = useCallback((id: string) => {
    const todayStr = today();
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h;
        const completions = h.completions.includes(todayStr)
          ? h.completions.filter(d => d !== todayStr)
          : [...h.completions, todayStr];
        return { ...h, completions, streak: calcStreak(completions) };
      })
    );
  }, []);

  const isTodayComplete = useCallback((habit: Habit) => {
    return habit.completions.includes(today());
  }, []);

  const allCompletedToday = habits.length > 0 && habits.every(h => h.completions.includes(today()));
  const todayCompletionRate = habits.length === 0
    ? 0
    : Math.round((habits.filter(h => h.completions.includes(today())).length / habits.length) * 100);

  const getWeeklyData = useCallback(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = habits.filter(h => h.completions.includes(dateStr)).length;
      result.push({ day: days[d.getDay()], date: dateStr, count, total: habits.length });
    }
    return result;
  }, [habits]);

  const updateReminder = useCallback((id: string, time: string) => {
    setHabits(prev =>
      prev.map(h => h.id === id ? { ...h, reminderTime: time } : h)
    );
  }, []);

  return { habits, addHabit, deleteHabit, toggleToday, isTodayComplete, allCompletedToday, todayCompletionRate, getWeeklyData, updateReminder };
}

function getDefaultHabits(): Habit[] {
  return [
    { id: "1", name: "Morning Exercise", emoji: "🏃", createdAt: new Date().toISOString(), completions: [], streak: 0 },
    { id: "2", name: "Drink 8 Glasses of Water", emoji: "💧", createdAt: new Date().toISOString(), completions: [], streak: 0 },
    { id: "3", name: "Read for 20 mins", emoji: "📚", createdAt: new Date().toISOString(), completions: [], streak: 0 },
  ];
}
