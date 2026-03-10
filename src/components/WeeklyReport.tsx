import { useMemo } from "react";
import { motion } from "framer-motion";
import { Habit } from "@/hooks/useHabits";
import { MoodEntry, MoodType } from "@/hooks/useMood";
import { CheckCircle, AlertCircle, TrendingUp, Award, Smile } from "lucide-react";

interface Props {
  habits: Habit[];
  moodHistory: MoodEntry[];
}

const MOOD_EMOJIS: Record<MoodType, string> = {
  happy: "😊", energetic: "⚡", calm: "😌", sad: "😢", stressed: "😰",
};

function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  });
}

function getHabitScore(habit: Habit, days: string[]): number {
  return days.filter(d => habit.completions.includes(d)).length;
}

export function WeeklyReport({ habits, moodHistory }: Props) {
  const last7Days = useMemo(getLast7Days, []);

  const habitScores = useMemo(() =>
    habits.map(h => ({ habit: h, score: getHabitScore(h, last7Days), pct: Math.round((getHabitScore(h, last7Days) / 7) * 100) }))
      .sort((a, b) => b.score - a.score),
    [habits, last7Days]
  );

  const goingWell = habitScores.filter(h => h.pct >= 70);
  const needImprovement = habitScores.filter(h => h.pct < 50);
  const moderate = habitScores.filter(h => h.pct >= 50 && h.pct < 70);

  const weekMoods = moodHistory.filter(m => last7Days.includes(m.date));
  const moodDist = weekMoods.reduce((acc, m) => {
    acc[m.mood] = (acc[m.mood] || 0) + 1; return acc;
  }, {} as Record<MoodType, number>);
  const dominantMood = Object.entries(moodDist).sort((a, b) => b[1] - a[1])[0]?.[0] as MoodType | undefined;

  const totalCompletions = habits.reduce((sum, h) => sum + h.completions.filter(d => last7Days.includes(d)).length, 0);
  const maxPossible = habits.length * 7;
  const weeklyRate = maxPossible > 0 ? Math.round((totalCompletions / maxPossible) * 100) : 0;

  const generateTip = (score: number, streak: number): string => {
    if (score === 7) return "Perfect week! Try adding this habit to an even longer streak challenge 🏆";
    if (score >= 5) return "Almost perfect! Try pairing this with an existing routine to fill the gaps.";
    if (score >= 3) return "Good start! Set a specific time each day — scheduling boosts completion by 40%.";
    if (score === 1) return "One day is better than zero. Set a phone reminder to make it easier.";
    return "This habit needs attention. Consider simplifying it — break it into a smaller, 2-minute version.";
  };

  const weekStr = () => {
    const end = new Date();
    const start = new Date(); start.setDate(start.getDate() - 6);
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="gradient-hero rounded-3xl p-5 text-primary-foreground relative overflow-hidden">
        <div className="absolute -right-4 -top-4 text-7xl opacity-10">📋</div>
        <div className="flex items-center gap-2 mb-1">
          <Award size={20} />
          <h2 className="font-display text-xl font-bold">Weekly Report</h2>
        </div>
        <p className="text-primary-foreground/80 text-sm">{weekStr()}</p>
        <div className="mt-3 flex items-center gap-4">
          <div>
            <div className="font-display text-3xl font-bold">{weeklyRate}%</div>
            <div className="text-xs opacity-80">Overall Completion</div>
          </div>
          <div className="flex-1">
            <div className="bg-primary-foreground/20 rounded-full h-3">
              <motion.div className="bg-primary-foreground rounded-full h-3"
                initial={{ width: 0 }} animate={{ width: `${weeklyRate}%` }} transition={{ duration: 1 }} />
            </div>
            <div className="text-xs opacity-70 mt-1">{totalCompletions}/{maxPossible} total completions</div>
          </div>
        </div>
      </motion.div>

      {habits.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <div className="text-5xl mb-3">📋</div>
          <p className="font-semibold">No habits tracked yet.</p>
          <p className="text-sm mt-1">Add some habits to generate your weekly report!</p>
        </div>
      ) : (
        <>
          {/* Going well */}
          {goingWell.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="habit-card">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={18} className="text-accent" />
                <h3 className="font-display font-bold text-base text-accent">Going Strong 💪</h3>
              </div>
              <div className="space-y-3">
                {goingWell.map(({ habit, score, pct }) => (
                  <div key={habit.id} className="flex items-center gap-3">
                    <span className="text-xl">{habit.emoji}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">{habit.name}</span>
                        <span className="text-xs font-bold text-accent">{pct}%</span>
                      </div>
                      <div className="bg-muted rounded-full h-1.5">
                        <motion.div className="bg-accent rounded-full h-1.5"
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{score}/7 days • 🔥 {habit.streak} streak</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Moderate */}
          {moderate.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="habit-card">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={18} className="text-secondary" />
                <h3 className="font-display font-bold text-base text-secondary">Keep Pushing ⚡</h3>
              </div>
              <div className="space-y-3">
                {moderate.map(({ habit, score, pct }) => (
                  <div key={habit.id} className="flex items-center gap-3">
                    <span className="text-xl">{habit.emoji}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">{habit.name}</span>
                        <span className="text-xs font-bold text-secondary">{pct}%</span>
                      </div>
                      <div className="bg-muted rounded-full h-1.5">
                        <motion.div className="bg-secondary rounded-full h-1.5"
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 italic">{generateTip(score, habit.streak)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Needs improvement */}
          {needImprovement.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="habit-card border border-destructive/10">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={18} className="text-destructive" />
                <h3 className="font-display font-bold text-base text-destructive">Needs Attention 🌱</h3>
              </div>
              <div className="space-y-3">
                {needImprovement.map(({ habit, score, pct }) => (
                  <div key={habit.id} className="flex items-center gap-3">
                    <span className="text-xl">{habit.emoji}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">{habit.name}</span>
                        <span className="text-xs font-bold text-destructive">{pct}%</span>
                      </div>
                      <div className="bg-muted rounded-full h-1.5">
                        <motion.div className="bg-destructive/60 rounded-full h-1.5"
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 italic">{generateTip(score, habit.streak)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Mood summary */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="habit-card bg-yellow-light border border-yellow/20">
            <div className="flex items-center gap-2 mb-3">
              <Smile size={18} className="text-secondary" />
              <h3 className="font-display font-bold text-base">Mood Summary</h3>
            </div>
            {weekMoods.length === 0 ? (
              <p className="text-sm text-muted-foreground">No mood entries this week. Visit the Mood tab to track daily!</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-3">
                  {Object.entries(moodDist).map(([mood, count]) => (
                    <div key={mood} className="bg-card rounded-full px-3 py-1 text-sm flex items-center gap-1 shadow-card">
                      <span>{MOOD_EMOJIS[mood as MoodType]}</span>
                      <span className="capitalize text-foreground/80">{mood}</span>
                      <span className="font-bold text-primary ml-1">×{count}</span>
                    </div>
                  ))}
                </div>
                {dominantMood && (
                  <p className="text-sm text-foreground/80">
                    Your dominant mood this week was <strong className="capitalize">{MOOD_EMOJIS[dominantMood]} {dominantMood}</strong>.{" "}
                    {dominantMood === "happy" || dominantMood === "energetic"
                      ? "Positive vibes fuel better habits — keep it up! 🌟"
                      : dominantMood === "calm"
                      ? "Calm energy is great for building sustainable habits. 🧘"
                      : "Tough week emotionally. Remember — showing up even on hard days is what builds character. 💙"}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">{weekMoods.length}/7 days logged</p>
              </>
            )}
          </motion.div>

          {/* Overall verdict */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className={`habit-card ${weeklyRate >= 70 ? "bg-green-light border border-green/20" : weeklyRate >= 40 ? "bg-yellow-light border border-yellow/20" : "bg-primary-light border border-primary/20"}`}>
            <h3 className="font-display font-bold text-base mb-2">
              {weeklyRate >= 70 ? "🏆 Excellent Week!" : weeklyRate >= 40 ? "⚡ Good Effort!" : "🌱 Room to Grow"}
            </h3>
            <p className="text-sm text-foreground/80">
              {weeklyRate >= 70
                ? `You completed ${weeklyRate}% of your habits this week. That's champion-level consistency! Keep stacking those wins.`
                : weeklyRate >= 40
                ? `${weeklyRate}% completion — you're building momentum! Focus on your top 2 habits next week and watch the others follow.`
                : `${weeklyRate}% completion this week. Don't be discouraged — awareness is the first step to change. Pick ONE habit to focus on next week.`}
            </p>
            <p className="text-xs text-muted-foreground mt-2 font-medium">📅 Auto-generated every week from your local data</p>
          </motion.div>
        </>
      )}
    </div>
  );
}
