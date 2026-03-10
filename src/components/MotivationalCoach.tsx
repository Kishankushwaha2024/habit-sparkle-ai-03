import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot } from "lucide-react";
import { Habit } from "@/hooks/useHabits";
import { MoodType } from "@/hooks/useMood";

interface Message {
  id: number;
  text: string;
  from: "user" | "ai";
  time: string;
}

interface Props {
  habits: Habit[];
  todayMood: MoodType | null;
  todayCompletionRate: number;
}

function getTimeStr() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// Rule-based AI responses
function generateResponse(input: string, habits: Habit[], mood: MoodType | null, completionRate: number): string {
  const lower = input.toLowerCase();
  const topStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);
  const bestHabit = habits.find(h => h.streak === topStreak);
  const doneCount = Math.round((completionRate / 100) * habits.length);

  // Greetings
  if (/^(hi|hello|hey|sup|yo)/.test(lower)) {
    const greets = [
      `Hey there, champion! 👋 You've completed ${completionRate}% of your habits today. ${completionRate === 100 ? "That's perfect! 🎉" : "Keep pushing!"}`,
      `Hello! 😊 Ready to crush your goals today? You're at ${completionRate}% — let's get that to 100%!`,
      `Hey! Great to see you! ${mood ? `Your ${mood} mood can fuel your habits today.` : "Log your mood for personalized tips!"}`,
    ];
    return greets[Math.floor(Math.random() * greets.length)];
  }

  // Motivation
  if (/motivat|inspire|push|encourage/.test(lower)) {
    if (topStreak >= 7) return `🔥 You already have a ${topStreak}-day streak on "${bestHabit?.emoji} ${bestHabit?.name}"! That's INCREDIBLE discipline. You're building a lifestyle, not just a habit. Champions like you don't stop — they level up!`;
    if (topStreak >= 3) return `You have a ${topStreak}-day streak! Consistency is the superpower most people never develop. You're already ahead of 90% of people. Keep that fire burning! 🔥`;
    return `Every master was once a beginner. ${completionRate > 0 ? `You've completed ${doneCount} habit${doneCount !== 1 ? "s" : ""} today — that's ${completionRate}% of your goal!` : "Start with just one habit today. That first step is worth more than a hundred plans."} 💪`;
  }

  // Streak questions
  if (/streak|progress|how am i doing/.test(lower)) {
    if (habits.length === 0) return "You haven't added any habits yet! Start with something simple — even '5 push-ups' counts. 🌱";
    if (topStreak >= 10) return `Absolutely CRUSHING it! 🏆 Your best streak is ${topStreak} days on "${bestHabit?.emoji} ${bestHabit?.name}". At this rate, this habit is becoming automatic. Research shows 66 days makes a habit permanent — you're well on your way!`;
    if (topStreak >= 5) return `Solid progress! ${topStreak} days straight on "${bestHabit?.emoji} ${bestHabit?.name}" 🔥. Keep the chain alive — don't break the streak!`;
    return `You're building momentum! ${habits.length} habit${habits.length !== 1 ? "s" : ""} tracked, best streak: ${topStreak} days. Rome wasn't built in a day — keep showing up! 🌟`;
  }

  // Mood-based responses
  if (/mood|feel|feeling|sad|stress|anxious|tired|happy|great/.test(lower)) {
    const moodResponses = {
      happy: "Your happy energy is contagious! ✨ This is the perfect time to tackle that habit you've been procrastinating on. Ride the wave!",
      energetic: "⚡ AMAZING energy! This is your moment to go above and beyond. Maybe add an extra rep, an extra chapter, or start that new habit you've been thinking about!",
      calm: "Your calm focus is a superpower 🧘. Channel it into consistent, deliberate practice. The best habits are built in moments of clarity like this.",
      sad: "Hey, it's okay to have tough days 💙. Even completing just ONE habit today is a massive win. Be kind to yourself — progress isn't always linear.",
      stressed: "Deep breath 🌬️. Stress often comes from feeling overwhelmed. Try this: pick just ONE habit for today, ignore the rest. Small wins build big momentum.",
    };
    if (mood) return moodResponses[mood] + "\n\n_(Based on your mood check-in today)_";
    return "I don't have your mood data yet! Head to the Mood tab and check in — I'll give you much more personalized advice. 😊";
  }

  // Habits/tips
  if (/habit|tip|advice|suggest|how to/.test(lower)) {
    const tips = [
      "🎯 Habit stacking works wonders: attach new habits to existing ones. After brushing teeth → do 10 squats. After morning coffee → read 5 pages.",
      "📐 The 2-minute rule: if a habit takes less than 2 minutes, do it NOW. Start so small it's impossible to fail, then scale up.",
      "🌅 Morning habits stick best. The first 2 hours set the tone for your whole day. Win the morning, win the day!",
      "📊 Tracking itself builds habits! Seeing your streaks makes you less likely to break them — psychologists call this the 'endowment effect'.",
      "🎊 Reward yourself! After completing all habits, do something you enjoy. Your brain associates the reward with the behavior.",
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  }

  // Today's progress
  if (/today|done|complete|finish/.test(lower)) {
    if (completionRate === 100) return "🎉 YOU DID IT! 100% completion today! That's what champions are made of. Every completed day compounds into an unstoppable lifestyle!";
    if (completionRate >= 75) return `Almost there! ${completionRate}% done — just ${habits.length - doneCount} habit${habits.length - doneCount !== 1 ? "s" : ""} left. You've done the hard part. Finish strong! 💪`;
    if (completionRate > 0) return `Good start! ${doneCount} out of ${habits.length} habits done (${completionRate}%). Don't stop now — momentum is building!`;
    return "The day is still young! Start with your easiest habit right now. Once you get the first one done, the rest feel much easier. Go! 🚀";
  }

  // Sleep/rest
  if (/sleep|rest|tired|exhausted/.test(lower)) {
    return "Sleep is the ultimate performance enhancer 😴. Even a 7-minute power nap can boost focus by 34%. But don't let rest be an excuse — check off one tiny habit first, THEN rest. Deal? 😄";
  }

  // Failure/skip
  if (/fail|miss|skip|break|streak broken/.test(lower)) {
    return "Missing a day doesn't erase your progress 🛡️. The research is clear: one missed day has ZERO effect on long-term habit formation. What matters is bouncing back immediately. The comeback is always stronger than the setback. ⚡";
  }

  // Thanks
  if (/thank|thanks|thank you|awesome/.test(lower)) {
    return "You're so welcome! 🌟 I'm here 24/7, powered by your own dedication. Now go check off those habits! 💪";
  }

  // Default responses
  const defaults = [
    `Currently you're at ${completionRate}% today${bestHabit && bestHabit.streak > 0 ? ` with a ${bestHabit.streak}-day streak on "${bestHabit.name}"` : ""}. What would you like to improve? Ask me for motivation, tips, or streak analysis! 🎯`,
    `Great question! Remember: habits don't change your life overnight — they change it one day at a time. You have ${habits.length} habits tracked. Keep the consistency! ⚡`,
    `I'm your AI coach, here to keep you accountable! Ask me about motivation, habits, today's progress, or mood tips. What's on your mind? 🤔`,
  ];
  return defaults[Math.floor(input.length % defaults.length)];
}

export function MotivationalCoach({ habits, todayMood, todayCompletionRate }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      from: "ai",
      text: "Hey! I'm your personal HabitAI Coach 🤖✨ I'm here to motivate you, give tips, and analyze your progress — all without any paid APIs! Ask me anything about habits, streaks, or motivation!",
      time: getTimeStr(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: Message = { id: Date.now(), from: "user", text, time: getTimeStr() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      const reply = generateResponse(text, habits, todayMood, todayCompletionRate);
      setMessages(prev => [...prev, { id: Date.now() + 1, from: "ai", text: reply, time: getTimeStr() }]);
      setIsTyping(false);
    }, 800 + Math.random() * 400);
  };

  const QUICK_PROMPTS = ["Motivate me! 🔥", "How am I doing?", "Give me a habit tip", "I feel stressed 😰", "Today's progress?"];

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] min-h-[500px]">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="gradient-hero rounded-3xl p-4 text-primary-foreground mb-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center text-xl">🤖</div>
        <div>
          <h2 className="font-display font-bold text-lg">AI Coach</h2>
          <p className="text-primary-foreground/80 text-xs">Smart rule-based • Always free • Always here</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
          <span className="text-xs opacity-80">Online</span>
        </div>
      </motion.div>

      {/* Quick prompts */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
        {QUICK_PROMPTS.map(p => (
          <button key={p} onClick={() => { setInput(p); }}
            className="shrink-0 bg-card border border-border rounded-full px-3 py-1 text-xs font-medium text-foreground/80 hover:border-primary hover:text-primary transition-colors">
            {p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"} gap-2 items-end`}
            >
              {msg.from === "ai" && (
                <div className="w-7 h-7 gradient-hero rounded-full flex items-center justify-center text-sm shrink-0 mb-1">🤖</div>
              )}
              <div className={msg.from === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
                <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>
                <p className={`text-xs mt-1 ${msg.from === "user" ? "text-primary-foreground/60" : "text-muted-foreground"}`}>{msg.time}</p>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-2">
              <div className="w-7 h-7 gradient-hero rounded-full flex items-center justify-center text-sm">🤖</div>
              <div className="chat-bubble-ai flex gap-1 items-center py-3">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-2 h-2 bg-primary rounded-full"
                    animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder="Ask your AI coach anything..."
          className="flex-1 rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 ring-primary/30"
        />
        <button onClick={sendMessage}
          className="gradient-hero text-primary-foreground rounded-2xl px-4 py-3 transition-opacity hover:opacity-90 disabled:opacity-50"
          disabled={!input.trim() || isTyping}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
