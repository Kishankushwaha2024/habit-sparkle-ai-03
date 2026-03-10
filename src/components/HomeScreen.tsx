import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Bell, BellOff, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Habit } from "@/hooks/useHabits";
import { AddHabitModal } from "./AddHabitModal";

interface QuoteData { content: string; author: string; }

interface Props {
  habits: Habit[];
  addHabit: (name: string, emoji: string, reminderTime?: string) => void;
  deleteHabit: (id: string) => void;
  toggleToday: (id: string) => void;
  isTodayComplete: (h: Habit) => boolean;
  todayCompletionRate: number;
  updateReminder: (id: string, time: string) => void;
}

const FALLBACK_QUOTES = [
  { content: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { content: "Small steps every day lead to big results.", author: "Unknown" },
  { content: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { content: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
];

export function HomeScreen({ habits, addHabit, deleteHabit, toggleToday, isTodayComplete, todayCompletionRate, updateReminder }: Props) {
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editReminder, setEditReminder] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");

  // Load quote (cached by day)
  useEffect(() => {
    const todayKey = new Date().toISOString().split("T")[0];
    const cached = localStorage.getItem("habitai_quote_" + todayKey);
    if (cached) { setQuote(JSON.parse(cached)); return; }
    fetch("https://api.quotable.io/random?tags=motivational,inspirational&minLength=60&maxLength=150")
      .then(r => r.json())
      .then(d => {
        const q = { content: d.content, author: d.author };
        setQuote(q);
        localStorage.setItem("habitai_quote_" + todayKey, JSON.stringify(q));
      })
      .catch(() => {
        const fallback = FALLBACK_QUOTES[new Date().getDate() % FALLBACK_QUOTES.length];
        setQuote(fallback);
      });
  }, []);

  useEffect(() => {
    if ("Notification" in window) setNotifPermission(Notification.permission);
  }, []);

  const requestNotification = async () => {
    if ("Notification" in window) {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
    }
  };

  const scheduleReminder = (habit: Habit, time: string) => {
    updateReminder(habit.id, time);
    setEditReminder(null);
    if (notifPermission === "granted" && time) {
      const [h, m] = time.split(":").map(Number);
      const now = new Date();
      const remind = new Date();
      remind.setHours(h, m, 0, 0);
      if (remind <= now) remind.setDate(remind.getDate() + 1);
      const ms = remind.getTime() - now.getTime();
      setTimeout(() => {
        new Notification(`⏰ Time for: ${habit.emoji} ${habit.name}`, {
          body: "Keep your streak alive! 🔥",
          icon: "/favicon.ico",
        });
      }, ms);
    }
  };

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="space-y-5">
      {/* Date + Greeting */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="gradient-hero rounded-3xl p-5 text-primary-foreground relative overflow-hidden">
        <div className="absolute -right-6 -top-6 text-8xl opacity-10">🌟</div>
        <div className="absolute -right-2 -bottom-4 text-6xl opacity-10">💪</div>
        <p className="text-primary-foreground/80 text-sm font-medium">{today}</p>
        <h2 className="font-display text-2xl font-bold mt-1">Good{getGreeting()}, Champion!</h2>
        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1.5">
            <span className="opacity-90">Today's Progress</span>
            <span className="font-bold">{todayCompletionRate}%</span>
          </div>
          <div className="bg-primary-foreground/20 rounded-full h-2.5">
            <motion.div
              className="bg-primary-foreground rounded-full h-2.5"
              initial={{ width: 0 }}
              animate={{ width: `${todayCompletionRate}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs opacity-80 mt-1.5">
            {habits.filter(h => h.completions.includes(new Date().toISOString().split("T")[0])).length}/{habits.length} habits done
          </p>
        </div>
      </motion.div>

      {/* Daily Quote */}
      {quote && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-yellow-light border border-yellow/30 rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute top-2 right-3 text-3xl opacity-20">💬</div>
          <p className="text-sm font-semibold text-foreground/80 italic leading-relaxed pr-8">"{quote.content}"</p>
          <p className="text-xs text-muted-foreground mt-2 font-medium">— {quote.author}</p>
        </motion.div>
      )}

      {/* Notification banner */}
      {notifPermission === "default" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-blue-light border border-blue/20 rounded-2xl p-3 flex items-center gap-3">
          <Bell size={18} className="text-blue shrink-0" />
          <p className="text-sm text-foreground/80 flex-1">Enable reminders to stay on track!</p>
          <Button size="sm" onClick={requestNotification} className="rounded-xl text-xs gradient-hero text-primary-foreground border-0 shrink-0">Enable</Button>
        </motion.div>
      )}

      {/* Habits List */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-lg text-foreground">My Habits</h3>
          <Button size="sm" onClick={() => setShowAdd(true)}
            className="rounded-xl gradient-hero text-primary-foreground border-0 gap-1 text-xs px-3">
            <Plus size={14} /> Add Habit
          </Button>
        </div>

        {habits.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <div className="text-5xl mb-3">🌱</div>
            <p className="font-semibold">No habits yet!</p>
            <p className="text-sm mt-1">Start your journey by adding your first habit.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {habits.map((habit, i) => {
                const done = isTodayComplete(habit);
                return (
                  <motion.div
                    key={habit.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`habit-card flex items-center gap-3 ${done ? "opacity-80" : ""}`}
                  >
                    {/* Checkbox */}
                    <button onClick={() => toggleToday(habit.id)} className="shrink-0 transition-transform active:scale-90">
                      {done
                        ? <CheckCircle2 size={28} className="text-accent" />
                        : <Circle size={28} className="text-muted-foreground/40" />
                      }
                    </button>

                    {/* Emoji + Name */}
                    <div className="text-2xl">{habit.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-sm truncate ${done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {habit.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {habit.streak > 0 && (
                          <span className="streak-badge">🔥 {habit.streak} day{habit.streak !== 1 ? "s" : ""}</span>
                        )}
                        {habit.reminderTime && (
                          <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                            <Bell size={10} /> {habit.reminderTime}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setEditReminder(editReminder === habit.id ? null : habit.id)}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                      >
                        {habit.reminderTime ? <Bell size={14} className="text-primary" /> : <BellOff size={14} className="text-muted-foreground/50" />}
                      </button>
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 size={14} className="text-destructive/60 hover:text-destructive" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Inline reminder editor */}
            <AnimatePresence>
              {editReminder && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="bg-primary-light border border-primary/20 rounded-2xl p-3 flex items-center gap-3">
                  <Bell size={16} className="text-primary" />
                  <p className="text-sm font-medium flex-1">Set reminder time:</p>
                  <input type="time" defaultValue={habits.find(h => h.id === editReminder)?.reminderTime || ""}
                    onChange={e => scheduleReminder(habits.find(h => h.id === editReminder)!, e.target.value)}
                    className="text-sm border border-border rounded-lg px-2 py-1 bg-card focus:outline-none focus:ring-1 ring-primary" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AddHabitModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={addHabit} />
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return " morning";
  if (h < 17) return " afternoon";
  return " evening";
}
