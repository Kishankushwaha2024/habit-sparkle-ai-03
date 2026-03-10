import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Habit } from "@/hooks/useHabits";
import { TrendingUp, Award, Zap } from "lucide-react";

interface Props {
  habits: Habit[];
  weeklyData: { day: string; count: number; total: number; date?: string }[];
  todayCompletionRate: number;
}

export function ProgressChart({ habits, weeklyData, todayCompletionRate }: Props) {
  const todayIdx = new Date().getDay();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const topStreakHabit = habits.reduce((best, h) => (!best || h.streak > best.streak ? h : best), null as Habit | null);
  const totalCompletionsThisWeek = weeklyData.reduce((sum, d) => sum + d.count, 0);
  const avgPerDay = habits.length > 0 ? (totalCompletionsThisWeek / 7).toFixed(1) : "0";

  const chartData = weeklyData.map((d, i) => ({
    ...d,
    pct: d.total > 0 ? Math.round((d.count / d.total) * 100) : 0,
    isToday: d.day === days[todayIdx],
  }));

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="gradient-hero rounded-3xl p-5 text-primary-foreground">
        <h2 className="font-display text-xl font-bold">Weekly Progress 📊</h2>
        <p className="text-primary-foreground/80 text-sm mt-1">Track your habit consistency this week</p>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="habit-card text-center">
          <TrendingUp size={20} className="text-primary mx-auto mb-1" />
          <div className="font-display font-bold text-xl text-primary">{todayCompletionRate}%</div>
          <div className="text-xs text-muted-foreground">Today</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}
          className="habit-card text-center">
          <Zap size={20} className="text-secondary mx-auto mb-1" />
          <div className="font-display font-bold text-xl text-secondary">{avgPerDay}</div>
          <div className="text-xs text-muted-foreground">Avg/Day</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="habit-card text-center">
          <Award size={20} className="text-accent mx-auto mb-1" />
          <div className="font-display font-bold text-xl text-accent">{topStreakHabit?.streak ?? 0}</div>
          <div className="text-xs text-muted-foreground">Best Streak</div>
        </motion.div>
      </div>

      {/* Bar Chart */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="habit-card">
        <h3 className="font-display font-bold text-base mb-4 text-foreground">Daily Completion (%)</h3>
        {habits.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">Add habits to see your chart!</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))", fontFamily: "Nunito" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))" }}
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontFamily: "Nunito" }}
                formatter={(val: number) => [`${val}%`, "Completion"]}
              />
              <Bar dataKey="pct" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i}
                    fill={entry.isToday ? "hsl(var(--primary))" : entry.pct >= 80 ? "hsl(var(--accent))" : entry.pct >= 40 ? "hsl(var(--secondary))" : "hsl(var(--muted))"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
        <div className="flex gap-4 justify-center mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-accent inline-block" />≥80%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-secondary inline-block" />40–79%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-muted inline-block border border-border" />&lt;40%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary inline-block" />Today</span>
        </div>
      </motion.div>

      {/* Habit streaks */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="habit-card">
        <h3 className="font-display font-bold text-base mb-3 text-foreground">Streak Leaderboard 🏆</h3>
        {habits.length === 0 ? (
          <p className="text-sm text-muted-foreground">No habits yet.</p>
        ) : (
          <div className="space-y-3">
            {[...habits].sort((a, b) => b.streak - a.streak).map((h, i) => (
              <div key={h.id} className="flex items-center gap-3">
                <span className="text-lg w-6 text-center">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}</span>
                <span className="text-xl">{h.emoji}</span>
                <span className="flex-1 text-sm font-medium text-foreground truncate">{h.name}</span>
                <div className="flex items-center gap-1">
                  <span className="streak-badge">🔥 {h.streak}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
