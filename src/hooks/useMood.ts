import { useState, useEffect, useCallback } from "react";

export type MoodType = "happy" | "sad" | "stressed" | "energetic" | "calm";

export interface MoodEntry {
  date: string; // YYYY-MM-DD
  mood: MoodType;
  note?: string;
}

export interface MoodStore {
  moodHistory: MoodEntry[];
  todayMood: MoodType | null;
  logMood: (mood: MoodType, note?: string) => void;
  getMoodInsights: () => MoodInsight;
  getWeeklyMoods: () => (MoodEntry | null)[];
}

export interface MoodInsight {
  dominantMood: MoodType | null;
  moodStreak: number;
  trend: "improving" | "declining" | "stable";
  tip: string;
  weeklyDistribution: Record<MoodType, number>;
}

const MOOD_TIPS: Record<MoodType, string[]> = {
  happy: [
    "You're on fire! Keep riding this positive wave 🌟",
    "Your happiness is contagious — share it with someone today!",
    "Great energy! This is a perfect time to tackle challenging habits.",
  ],
  sad: [
    "It's okay to have tough days. Be gentle with yourself 💙",
    "Small wins count. Even completing one habit is a victory!",
    "Try a 5-minute walk outside — nature heals the soul 🌿",
  ],
  stressed: [
    "Take 3 deep breaths. You've got this! 🧘",
    "Break tasks into tiny steps. Start with just 2 minutes.",
    "Stress means you care. Channel that energy productively.",
  ],
  energetic: [
    "Amazing energy! Push yourself a little harder today ⚡",
    "Perfect day to start a new habit or level up existing ones!",
    "Your momentum is building — don't let it stop now!",
  ],
  calm: [
    "Peaceful mind = powerful habits. You're in flow 😌",
    "Calm consistency beats frantic bursts every time.",
    "Use this clarity to plan your week ahead.",
  ],
};

function analyzeTrend(history: MoodEntry[]): "improving" | "declining" | "stable" {
  if (history.length < 3) return "stable";
  const scores: Record<MoodType, number> = { happy: 5, energetic: 4, calm: 3, sad: 1, stressed: 2 };
  const recent = history.slice(-3).map(e => scores[e.mood]);
  const older = history.slice(-6, -3).map(e => scores[e.mood]);
  if (!older.length) return "stable";
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
  if (recentAvg > olderAvg + 0.5) return "improving";
  if (recentAvg < olderAvg - 0.5) return "declining";
  return "stable";
}

export function useMood(): MoodStore {
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>(() => {
    try {
      const stored = localStorage.getItem("habitai_moods");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("habitai_moods", JSON.stringify(moodHistory));
  }, [moodHistory]);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayMood = moodHistory.find(e => e.date === todayStr)?.mood ?? null;

  const logMood = useCallback((mood: MoodType, note?: string) => {
    setMoodHistory(prev => {
      const filtered = prev.filter(e => e.date !== todayStr);
      return [...filtered, { date: todayStr, mood, note }];
    });
  }, [todayStr]);

  const getMoodInsights = useCallback((): MoodInsight => {
    const dist: Record<MoodType, number> = { happy: 0, sad: 0, stressed: 0, energetic: 0, calm: 0 };
    moodHistory.forEach(e => { dist[e.mood]++; });
    const dominantMood = (Object.entries(dist).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodType) ?? null;
    const trend = analyzeTrend(moodHistory);
    const tips = dominantMood ? MOOD_TIPS[dominantMood] : MOOD_TIPS.calm;
    const tip = tips[Math.floor(new Date().getDate() % tips.length)];

    // Streak of same mood
    let moodStreak = 0;
    const sorted = [...moodHistory].sort((a, b) => b.date.localeCompare(a.date));
    if (sorted.length > 0) {
      const latestMood = sorted[0].mood;
      for (const entry of sorted) {
        if (entry.mood === latestMood) moodStreak++;
        else break;
      }
    }

    return { dominantMood, moodStreak, trend, tip, weeklyDistribution: dist };
  }, [moodHistory]);

  const getWeeklyMoods = useCallback((): (MoodEntry | null)[] => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split("T")[0];
      return moodHistory.find(e => e.date === dateStr) ?? null;
    });
  }, [moodHistory]);

  return { moodHistory, todayMood, logMood, getMoodInsights, getWeeklyMoods };
}
