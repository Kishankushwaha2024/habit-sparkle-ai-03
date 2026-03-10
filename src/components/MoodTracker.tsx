import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MoodType, useMood } from "@/hooks/useMood";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const MOODS: { type: MoodType; emoji: string; label: string; color: string }[] = [
  { type: "happy", emoji: "😊", label: "Happy", color: "hsl(var(--secondary))" },
  { type: "energetic", emoji: "⚡", label: "Energetic", color: "hsl(var(--primary))" },
  { type: "calm", emoji: "😌", label: "Calm", color: "hsl(var(--accent))" },
  { type: "sad", emoji: "😢", label: "Sad", color: "hsl(var(--blue))" },
  { type: "stressed", emoji: "😰", label: "Stressed", color: "hsl(var(--pink))" },
];

const MOOD_COLORS: Record<MoodType, string> = {
  happy: "hsl(var(--secondary))",
  energetic: "hsl(var(--primary))",
  calm: "hsl(var(--accent))",
  sad: "hsl(var(--blue))",
  stressed: "hsl(var(--pink))",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MoodTracker() {
  const { todayMood, logMood, getMoodInsights, getWeeklyMoods, moodHistory } = useMood();
  const [selected, setSelected] = useState<MoodType | null>(null);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const insights = getMoodInsights();
  const weeklyMoods = getWeeklyMoods();

  const handleSubmit = () => {
    if (!selected) return;
    logMood(selected, note);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setNote("");
  };

  const distData = Object.entries(insights.weeklyDistribution).map(([mood, count]) => ({
    mood: MOODS.find(m => m.type === mood)?.emoji + " " + mood,
    count,
    color: MOOD_COLORS[mood as MoodType],
  })).filter(d => d.count > 0);

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="gradient-hero rounded-3xl p-5 text-primary-foreground">
        <h2 className="font-display text-xl font-bold">Mood Tracker 🧠</h2>
        <p className="text-primary-foreground/80 text-sm mt-1">Check in daily for personalized insights</p>
      </motion.div>

      {/* Daily check-in */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="habit-card">
        <h3 className="font-display font-bold text-base mb-1">How are you feeling today?</h3>
        {todayMood && !selected && (
          <p className="text-xs text-muted-foreground mb-3">
            You logged <strong>{MOODS.find(m => m.type === todayMood)?.emoji} {todayMood}</strong> today. Update it below.
          </p>
        )}
        {!todayMood && !selected && (
          <p className="text-xs text-muted-foreground mb-3">No check-in yet today. How are you feeling?</p>
        )}

        <div className="grid grid-cols-5 gap-2 mb-4">
          {MOODS.map(m => (
            <button key={m.type} onClick={() => setSelected(m.type)}
              className={`mood-btn ${selected === m.type ? "selected" : "bg-muted/50"}`}>
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-xs font-medium text-foreground/80">{m.label}</span>
            </button>
          ))}
        </div>

        {selected && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3">
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Any notes? (optional)"
              rows={2}
              className="w-full rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 ring-primary"
            />
            <button onClick={handleSubmit}
              className="w-full gradient-hero text-primary-foreground rounded-xl py-2.5 font-semibold text-sm transition-opacity hover:opacity-90">
              Save Mood Check-in ✓
            </button>
          </motion.div>
        )}

        <AnimatePresence>
          {submitted && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-3 bg-accent-light border border-accent/20 rounded-xl p-3 text-sm text-foreground/80 text-center">
              ✅ Mood logged! Keep tracking for better insights.
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Weekly mood calendar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="habit-card">
        <h3 className="font-display font-bold text-base mb-3">This Week's Mood</h3>
        <div className="grid grid-cols-7 gap-1">
          {weeklyMoods.map((entry, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-xs text-muted-foreground">{DAYS[d.getDay()]}</span>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg transition-transform hover:scale-110
                  ${entry ? "bg-muted/50 shadow-card" : "bg-muted/30 text-muted-foreground/20"}`}>
                  {entry ? MOODS.find(m => m.type === entry.mood)?.emoji : "·"}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Insights */}
      {moodHistory.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="habit-card">
          <h3 className="font-display font-bold text-base mb-3">AI Insights 💡</h3>
          <div className="space-y-3">
            {/* Trend */}
            <div className="flex items-center gap-3 bg-muted/40 rounded-xl p-3">
              {insights.trend === "improving" ? <TrendingUp size={20} className="text-accent" /> :
               insights.trend === "declining" ? <TrendingDown size={20} className="text-destructive" /> :
               <Minus size={20} className="text-muted-foreground" />}
              <div>
                <p className="text-sm font-semibold">Mood Trend: <span className={
                  insights.trend === "improving" ? "text-accent" : insights.trend === "declining" ? "text-destructive" : "text-muted-foreground"
                }>{insights.trend}</span></p>
                <p className="text-xs text-muted-foreground">Based on your last {moodHistory.length} check-ins</p>
              </div>
            </div>

            {/* Dominant mood */}
            {insights.dominantMood && (
              <div className="bg-yellow-light border border-yellow/20 rounded-xl p-3">
                <p className="text-sm font-semibold">
                  Most frequent mood: {MOODS.find(m => m.type === insights.dominantMood)?.emoji} <span className="capitalize">{insights.dominantMood}</span>
                </p>
                {insights.moodStreak > 1 && (
                  <p className="text-xs text-muted-foreground mt-0.5">{insights.moodStreak} consecutive {insights.dominantMood} entries</p>
                )}
              </div>
            )}

            {/* Tip */}
            <div className="bg-green-light border border-green/20 rounded-xl p-3">
              <p className="text-xs font-semibold text-accent mb-1">💚 Personalized Tip</p>
              <p className="text-sm text-foreground/80">{insights.tip}</p>
            </div>

            {/* Distribution chart */}
            {distData.length > 1 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Mood Distribution</p>
                <ResponsiveContainer width="100%" height={100}>
                  <BarChart data={distData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                    <XAxis dataKey="mood" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "none", borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {distData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {moodHistory.length === 0 && (
        <div className="text-center py-6 text-muted-foreground">
          <div className="text-4xl mb-2">🌸</div>
          <p className="text-sm">Log a few moods to unlock insights!</p>
        </div>
      )}
    </div>
  );
}
