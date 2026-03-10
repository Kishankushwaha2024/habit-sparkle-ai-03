import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, BarChart2, Brain, MessageCircle, FileText } from "lucide-react";
import { useHabits } from "@/hooks/useHabits";
import { useMood } from "@/hooks/useMood";
import { HomeScreen } from "@/components/HomeScreen";
import { ProgressChart } from "@/components/ProgressChart";
import { MoodTracker } from "@/components/MoodTracker";
import { MotivationalCoach } from "@/components/MotivationalCoach";
import { WeeklyReport } from "@/components/WeeklyReport";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";

type Tab = "home" | "progress" | "mood" | "coach" | "report";

const TABS: { id: Tab; label: string; icon: React.ReactNode; emoji: string }[] = [
  { id: "home", label: "Home", icon: <Home size={18} />, emoji: "🏠" },
  { id: "progress", label: "Progress", icon: <BarChart2 size={18} />, emoji: "📊" },
  { id: "mood", label: "Mood", icon: <Brain size={18} />, emoji: "🧠" },
  { id: "coach", label: "Coach", icon: <MessageCircle size={18} />, emoji: "🤖" },
  { id: "report", label: "Report", icon: <FileText size={18} />, emoji: "📋" },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showCelebration, setShowCelebration] = useState(false);
  const [prevAllDone, setPrevAllDone] = useState(false);

  const {
    habits, addHabit, deleteHabit, toggleToday, isTodayComplete,
    allCompletedToday, todayCompletionRate, getWeeklyData, updateReminder,
  } = useHabits();

  const { moodHistory, todayMood } = useMood();

  useEffect(() => {
    if (allCompletedToday && !prevAllDone && habits.length > 0) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3800);
    }
    setPrevAllDone(allCompletedToday);
  }, [allCompletedToday, habits.length]);

  const weeklyData = getWeeklyData();

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto relative">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/40 px-4 pt-safe-top">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotate: [0, -10, 10, -5, 0] }}
              transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.5 }}
              className="w-9 h-9 gradient-hero rounded-xl flex items-center justify-center text-lg shadow-card"
            >
              🔥
            </motion.div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight text-foreground tracking-tight">HabitAI</h1>
              <p className="text-[10px] text-muted-foreground leading-none">Smart Habit Tracker</p>
            </div>
          </div>
          {habits.length > 0 && (
            <motion.div
              key={todayCompletionRate}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-primary-light border border-primary/20 rounded-full px-3 py-1.5 flex items-center gap-1.5"
            >
              <div className={`w-2 h-2 rounded-full ${todayCompletionRate === 100 ? "bg-accent animate-pulse" : "bg-primary"}`} />
              <span className="text-xs font-bold text-primary">{todayCompletionRate}%</span>
              <span className="text-xs text-muted-foreground">today</span>
            </motion.div>
          )}
        </div>
      </header>

      {/* Main scroll area */}
      <main className="flex-1 px-4 pt-5 pb-28 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === "home" && (
              <HomeScreen
                habits={habits}
                addHabit={addHabit}
                deleteHabit={deleteHabit}
                toggleToday={toggleToday}
                isTodayComplete={isTodayComplete}
                todayCompletionRate={todayCompletionRate}
                updateReminder={updateReminder}
              />
            )}
            {activeTab === "progress" && (
              <ProgressChart
                habits={habits}
                weeklyData={weeklyData}
                todayCompletionRate={todayCompletionRate}
              />
            )}
            {activeTab === "mood" && <MoodTracker />}
            {activeTab === "coach" && (
              <MotivationalCoach
                habits={habits}
                todayMood={todayMood}
                todayCompletionRate={todayCompletionRate}
              />
            )}
            {activeTab === "report" && (
              <WeeklyReport habits={habits} moodHistory={moodHistory} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer inside scroll */}
        <footer className="mt-8 pb-2 text-center">
          <div className="inline-flex items-center gap-2 bg-card border border-border/50 rounded-full px-4 py-2 shadow-card">
            <span className="text-base">✨</span>
            <p className="text-xs text-muted-foreground font-medium">
              Developed by <span className="font-bold text-foreground">Kishan Kushwaha</span>
            </p>
            <span className="text-base">✨</span>
          </div>
          <p className="text-[10px] text-muted-foreground/50 mt-2">HabitAI • All data stored locally • 100% Free</p>
        </footer>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30">
        <div className="max-w-lg mx-auto bg-card/95 backdrop-blur-md border-t border-border/50 px-2 py-2">
          <div className="flex justify-around">
            {TABS.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px]
                    ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-primary-light rounded-xl"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                    />
                  )}
                  <span className="relative z-10 transition-transform duration-200" style={{ transform: isActive ? "scale(1.1)" : "scale(1)" }}>
                    {tab.icon}
                  </span>
                  <span className="relative z-10 text-[10px] font-bold">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Celebration overlay */}
      <CelebrationOverlay show={showCelebration} />
    </div>
  );
};

export default Index;
