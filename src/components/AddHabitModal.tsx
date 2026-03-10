import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMOJI_OPTIONS = [
  "🏃","💧","📚","🧘","🍎","💪","🛌","🎯","🧹","💻",
  "🎨","🎵","🌿","☕","🏊","🚴","✍️","🧠","🙏","❤️",
  "🌅","🥗","💊","🏋️","🚶","📝","🎸","🌍","🦷","😴",
];

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string, emoji: string, reminderTime?: string) => void;
}

export function AddHabitModal({ open, onClose, onAdd }: Props) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [reminderTime, setReminderTime] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) { setError("Please enter a habit name."); return; }
    onAdd(name.trim(), emoji, reminderTime || undefined);
    setName(""); setEmoji("🎯"); setReminderTime(""); setError("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 flex items-end sm:items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.95, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 40 }}
            className="bg-card w-full max-w-md rounded-3xl shadow-glow p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-bold text-foreground">Add New Habit</h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Emoji picker */}
            <div className="mb-4">
              <Label className="text-sm font-semibold text-muted-foreground mb-2 block">Choose Icon</Label>
              <div className="grid grid-cols-10 gap-1 mb-2 p-3 bg-muted rounded-2xl">
                {EMOJI_OPTIONS.map(e => (
                  <button
                    key={e}
                    onClick={() => setEmoji(e)}
                    className={`text-xl p-1 rounded-lg transition-all ${emoji === e ? "bg-primary/20 scale-110" : "hover:bg-card"}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{emoji}</span>
                <span className="text-sm text-muted-foreground">Selected icon</span>
              </div>
            </div>

            {/* Name */}
            <div className="mb-4">
              <Label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Habit Name *</Label>
              <Input
                value={name}
                onChange={e => { setName(e.target.value); setError(""); }}
                placeholder="e.g. Morning Yoga, Read 10 pages..."
                className="rounded-xl border-border/60 focus:ring-primary"
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
              />
              {error && <p className="text-destructive text-xs mt-1">{error}</p>}
            </div>

            {/* Reminder */}
            <div className="mb-6">
              <Label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Daily Reminder (optional)</Label>
              <Input
                type="time"
                value={reminderTime}
                onChange={e => setReminderTime(e.target.value)}
                className="rounded-xl border-border/60 focus:ring-primary"
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl">Cancel</Button>
              <Button onClick={handleSubmit} className="flex-1 rounded-xl gradient-hero text-primary-foreground border-0">
                <Plus size={16} className="mr-1" /> Add Habit
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
