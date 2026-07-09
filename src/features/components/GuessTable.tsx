import type { Guess } from "../types/guess";
import { motion, AnimatePresence } from "motion/react";
import { getProgress, getBarColor } from "../utils/rankProgress";

import { Compass } from "lucide-react";

interface GuessTableProps {
  guesses: Guess[];
  maxRank: number;
  lastGuessId?: string;
}

export default function GuessTable({
  guesses,
  maxRank,
  lastGuessId,
}: GuessTableProps) {
  const gridLayout = "grid grid-cols-[45px_1fr_75px] sm:grid-cols-[65px_1fr_90px] items-center gap-2 px-4 sm:px-6 py-4";

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-sm shadow-2xl w-full">
      <header className={`${gridLayout} border-b border-zinc-800 bg-zinc-900/90 text-xs sm:text-sm font-black uppercase tracking-wider text-zinc-400 select-none`}>
        <span>#</span>
        <span>Word</span>
        <span className="text-right">Rank</span>
      </header>

      {guesses.length === 0 ? (
        <div className="flex h-48 sm:h-60 flex-col items-center justify-center text-zinc-600 gap-3">
          {/* Вместо эмодзи плавно покачивающийся компас */}
          <Compass className="w-10 h-10 text-zinc-500 animate-pulse" />
          <p className="text-sm sm:text-base font-medium text-zinc-500">No guesses yet. Type a word above!</p>
        </div>
      ) : (
        <motion.div layout className="divide-y divide-zinc-900">
          <AnimatePresence mode="popLayout">
            {guesses.map((guess, index) => {
              const isLatest = guess.id === lastGuessId;
              const isHot = guess.rank <= 1000;
              const isSuperHot = guess.rank <= 100;

              return (
                <motion.div
                  key={guess.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  className="relative overflow-hidden group transition-all duration-150 bg-zinc-900/30"
                >
                  <motion.div
                    className={`absolute inset-y-0 left-0 opacity-40 sm:opacity-35 mix-blend-screen sm:mix-blend-normal ${getBarColor(guess.rank)}`}
                    initial={isLatest ? { width: 0 } : false}
                    animate={{
                      width: `${getProgress(guess.rank, maxRank)}%`,
                    }}
                    transition={{
                      duration: isLatest ? 0.8 : 0.3,
                      ease: "easeOut",
                    }}
                  />

                  <div className={`absolute left-0 inset-y-0 w-1.5 ${getBarColor(guess.rank)}`} />

                  <div className={`${gridLayout} relative z-10 text-sm sm:text-base`}>
                    <span className="text-xs sm:text-sm font-bold text-zinc-500 font-mono">
                      {index + 1}
                    </span>

                    <span className={`font-extrabold tracking-wide transition-colors truncate
                      ${isLatest ? 'text-blue-400 ring-2 ring-blue-500/20 px-2 py-0.5 bg-blue-500/10 rounded-md w-fit' : ''} 
                      ${!isLatest && isSuperHot ? 'text-green-300 drop-shadow-[0_0_10px_rgba(34,197,94,0.5)]' : ''}
                      ${!isLatest && isHot && !isSuperHot ? 'text-amber-300' : ''}
                      ${!isLatest && !isHot ? 'text-zinc-200' : ''}
                    `}>
                      {guess.word}
                    </span>

                    <span className={`font-mono font-black text-right transition-transform group-hover:scale-105 duration-150
                      ${isSuperHot ? 'text-green-400' : ''}
                      ${isHot && !isSuperHot ? 'text-amber-400' : ''}
                      ${!isHot ? 'text-zinc-400' : ''}
                    `}>
                      #{guess.rank}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}