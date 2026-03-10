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

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Home", icon: <Home size={20} /> },
  { id: "progress", label: "Progress", icon: <BarChart2 size={20} /> },
  { id: "mood", label: "Mood", icon: <Brain size={20} /> },
  { id: "coach", label: "Coach", icon: <MessageCircle size={20} /> },
  { id: "report", label: "Report", icon: <FileText size={20} /> },
];

const Index = () => {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showCelebration, setShowCelebration] = useState(false);
  const [prevAllDone, setPrevAllDone] = useState(false);

  const {
    habits, addHabit, deleteHabit, toggleToday, isTodayComplete,
    allCompletedToday, todayCompletionRate, getWeeklyData, updateReminder,
  } = useHabits();

  const { moodHistory, todayMood, logMood, getMoodInsights, getWeeklyMoods } = useMood();

  // Trigger celebration when all habits completed
  useEffect(() => {
    if (allCompletedToday && !prevAllDone && habits.length > 0) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3500);
    }
    setPrevAllDone(allCompletedToday);
  }, [allCompletedToday]);

  const weeklyData = getWeeklyData();

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/50 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 gradient-hero rounded-xl flex items-center justify-center text-lg shadow-card">
              🔥
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight text-foreground">HabitAI</h1>
              <p className="text-xs text-muted-foreground leading-none">by Kishan Kushwaha</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {habits.length > 0 && (
              <div className="bg-primary-light border border-primary/20 rounded-full px-3 py-1 flex items-center gap-1">
                <span className="text-xs font-bold text-primary">{todayCompletionRate}%</span>
                <span className="text-xs text-muted-foreground">today</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-5 overflow-y-auto pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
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
            {activeTab === "mood" && (
              <MoodTracker />
            )}
            {activeTab === "coach" && (
              <MotivationalCoach
                habits={habits}
                todayMood={todayMood}
                todayCompletionRate={todayCompletionRate}
              />
            )}
            {activeTab === "report" && (
              <WeeklyReport
                habits={habits}
                moodHistory={moodHistory}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-card/90 backdrop-blur-md border-t border-border/50 pb-safe">
        <div className="max-w-lg mx-auto px-2 py-2 flex justify-around">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 relative
                ${activeTab === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {activeTab === tab.id && (
                <motion.div layoutId="tab-bg"
                  className="absolute inset-0 bg-primary-light rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />
              )}
              <span className="relative z-10">{tab.icon}</span>
              <span className="relative z-10 text-[10px] font-semibold">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Footer - visible in home */}
      <div className="fixed bottom-16 left-0 right-0 z-20 pointer-events-none">
        {/* Footer text is in the scroll area */}
      </div>

      {/* Celebration */}
      <CelebrationOverlay show={showCelebration} />

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-10 pointer-events-none">
        <div className="max-w-lg mx-auto">
          <p className="text-center text-xs text-muted-foreground/50 pb-0.5 hidden">
            Developed by Kishan Kushwaha
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
