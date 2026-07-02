import type { Guess } from "../types/guess";
import { motion } from "motion/react";
import { getProgress, getBarColor } from "../utils/rankProgress";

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
  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      <header className="grid grid-cols-[70px_1fr_90px] items-center border-b border-zinc-800 px-6 py-4 text-sm font-semibold uppercase tracking-wide text-zinc-400">
        <span>#</span>
        <span>Word</span>
        <span className="text-right">Rank</span>
      </header>

      {guesses.length === 0 ? (
        <div className="flex h-50 items-center justify-center text-zinc-500">
          No guesses yet
        </div>
      ) : (
        <motion.div layout>
          {guesses.map((guess) => (
            <motion.div
              key={guess.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="relative overflow-hidden rounded-xl bg-zinc-900"
            >
              <motion.div
                className={`absolute inset-y-0 left-0 ${getBarColor(
                  guess.rank,
                )}`}
                initial={guess.id === lastGuessId ? { width: 0 } : false}
                animate={{
                  width: `${getProgress(guess.rank, maxRank)}%`,
                }}
                transition={{
                  duration: 0.7,
                  ease: "easeOut",
                }}
              />

              <div className="relative z-10 flex items-center justify-between px-5 py-4">
                <span className="font-semibold text-white">{guess.word}</span>

                <span className="font-semibold text-white">#{guess.rank}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
