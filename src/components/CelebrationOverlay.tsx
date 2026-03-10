import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
}

const COLORS = ["#f97316", "#fbbf24", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#ef4444"];
const EMOJIS = ["🎉", "⭐", "🔥", "💪", "🎊", "✨", "🏆"];

export function CelebrationOverlay({ show }: { show: boolean }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const [emojis, setEmojis] = useState<{ id: number; emoji: string; x: number; delay: number }[]>([]);

  useEffect(() => {
    if (show) {
      setPieces(
        Array.from({ length: 40 }, (_, i) => ({
          id: i,
          x: Math.random() * 100,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          delay: Math.random() * 0.8,
          duration: 2 + Math.random() * 1.5,
          size: 6 + Math.random() * 10,
        }))
      );
      setEmojis(
        Array.from({ length: 8 }, (_, i) => ({
          id: i,
          emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
          x: 10 + Math.random() * 80,
          delay: Math.random() * 1,
        }))
      );
    } else {
      setPieces([]);
      setEmojis([]);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
          {/* Confetti */}
          {pieces.map(p => (
            <div
              key={p.id}
              className="absolute top-0 confetti-piece"
              style={{
                left: `${p.x}%`,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: Math.random() > 0.5 ? "50%" : "2px",
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
              }}
            />
          ))}
          {/* Floating emojis */}
          {emojis.map(e => (
            <div
              key={e.id}
              className="absolute bottom-1/4 float-emoji text-3xl"
              style={{
                left: `${e.x}%`,
                animationDelay: `${e.delay}s`,
              }}
            >
              {e.emoji}
            </div>
          ))}
          {/* Center banner */}
          <motion.div
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: -50 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="gradient-hero text-primary-foreground px-8 py-5 rounded-3xl shadow-glow text-center">
              <div className="text-5xl mb-2">🎉</div>
              <div className="font-display text-2xl font-bold">All Done Today!</div>
              <div className="text-sm opacity-90 mt-1">You crushed it! Keep the streak going 🔥</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
