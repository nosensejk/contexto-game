import { useState, useEffect } from "react";
import GameHeader from "./GameHeader";
import GuessInput from "./GuessInput";
import GuessTable from "./GuessTable";
import { useEmbeddings } from "../hooks/useEmbeddings";
import { loadGame, saveGame, clearGame } from "../services/gameStorage";
import { getProgress, getBarColor } from "../utils/rankProgress";
import { type Guess } from "../types/guess";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Trophy, HeartCrack, Loader2, AlertCircle } from "lucide-react";

export default function Game() {
  const [savedGame] = useState(() => loadGame());
  const [guesses, setGuesses] = useState<Guess[]>(
    () => savedGame?.guesses ?? [],
  );

  const [isWon, setIsWon] = useState(() => savedGame?.isWon ?? false);
  const [isGameOver, setIsGameOver] = useState(
    () => savedGame?.isGameOver ?? false,
  );
  const [message, setMessage] = useState<string | null>(null);

  const { data, isLoading, error, secretWord, ranking, resetGame } =
    useEmbeddings(savedGame?.secretWord);

  useEffect(() => {
    if (isWon) {
      const duration = 3 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 60,
          origin: { x: 0, y: 0.85 },
          colors: ["#22c55e", "#10b981", "#34d399"],
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 60,
          origin: { x: 1, y: 0.85 },
          colors: ["#22c55e", "#10b981", "#34d399"],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [isWon]);

  const handleGuess = (word: string) => {
    const trimmedWord = word.trim().toLowerCase();

    if (!trimmedWord) return;
    if (guesses.some((g) => g.word === trimmedWord)) {
      setMessage("You already guessed this word.");
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    if (!ranking || !data || !secretWord || isWon || isGameOver) return;

    const rank = ranking.get(trimmedWord);

    if (rank === undefined) {
      setMessage(`"${trimmedWord}" is not in the dictionary.`);
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setMessage(null);

    const newGuess: Guess = {
      id: crypto.randomUUID(),
      word: trimmedWord,
      similarity: 0,
      rank,
    };

    setGuesses((current) => [...current, newGuess]);

    if (rank === 1) {
      setIsWon(true);
    }
  };

  const handleRestart = () => {
    clearGame();
    setGuesses([]);
    setIsWon(false);
    setIsGameOver(false);
    resetGame();
  };

  const handleGiveUp = () => {
    setIsGameOver(true);
  };

  useEffect(() => {
    if (!secretWord) return;
    saveGame({
      secretWord,
      guesses,
      isWon,
      isGameOver,
    });
  }, [secretWord, guesses, isWon, isGameOver]);

  const lastGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;
  
  const sortedGuesses = guesses
    .map((guess, index) => ({ ...guess, attemptNumber: index + 1 }))
    .sort((a, b) => a.rank - b.rank);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 px-4">
        {/* Иконка Loader2 со встроенным вращением от Tailwind */}
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
        <p className="text-zinc-400 text-base md:text-lg font-medium animate-pulse text-center">
          Loading embeddings dictionary...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-2xl mt-12 p-6 md:p-8 rounded-2xl bg-red-950/20 border border-red-900/50 text-center flex flex-col items-center gap-3 mx-4">
        <AlertCircle className="w-10 h-10 text-red-400" />
        <div>
          <p className="text-red-400 text-lg font-semibold mb-1">
            Ops! Something went wrong
          </p>
          <p className="text-red-300/70 text-sm md:text-base">
            {error ?? "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-4 md:py-8 lg:py-12 transition-all duration-300">
      <div className="mb-6 md:mb-8">
        <GameHeader />
      </div>

      <div className="mb-6 md:mb-8">
        <GuessInput
          onGuess={handleGuess}
          onGiveUp={handleGiveUp}
          onRestart={handleRestart}
          disabled={isWon || isGameOver}
          isWon={isWon}
          isGameOver={isGameOver}
          message={message}
        />
      </div>

      <div className="flex flex-col gap-4 md:gap-6">
        <AnimatePresence>
          {isWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 to-teal-950/40 p-5 md:p-6 text-center shadow-lg backdrop-blur-sm flex flex-col items-center"
            >
              <Trophy className="w-12 h-12 text-emerald-400 mb-2 animate-bounce" />
              <h3 className="text-xl md:text-2xl font-black text-emerald-400 mb-2">
                You won!
              </h3>
              <p className="text-zinc-300 text-sm md:text-base">
                You found the secret word:{" "}
                <span className="text-white font-extrabold tracking-wide uppercase px-3 py-1 bg-emerald-500/20 rounded-lg border border-emerald-500/30 inline-block mt-1 sm:mt-0">
                  {secretWord}
                </span>
              </p>
            </motion.div>
          )}

          {isGameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-950/30 to-zinc-900 p-5 md:p-6 text-center shadow-lg flex flex-col items-center"
            >
              <HeartCrack className="w-12 h-12 text-red-400 mb-2" />
              <h3 className="text-xl md:text-2xl font-bold text-red-400 mb-2">
                Game Over
              </h3>
              <p className="text-zinc-400 text-sm md:text-base">
                The secret word was{" "}
                <strong className="text-white font-black px-2 py-0.5 bg-red-500/10 rounded">
                  {secretWord}
                </strong>
                . Better luck next time!
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="popLayout">
          {lastGuess && (
            <motion.div
              key={lastGuess.id}
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/80 shadow-xl backdrop-blur-md"
            >
              <motion.div
                className={`absolute inset-y-0 left-0 opacity-25 md:opacity-20 ${getBarColor(lastGuess.rank)}`}
                initial={{ width: 0 }}
                animate={{
                  width: `${getProgress(lastGuess.rank, data.words.length)}%`,
                }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />

              <motion.div
                className={`absolute bottom-0 left-0 h-[4px] ${getBarColor(lastGuess.rank)}`}
                initial={{ width: 0 }}
                animate={{
                  width: `${getProgress(lastGuess.rank, data.words.length)}%`,
                }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />

              <div className="relative z-10 flex flex-row items-center justify-between px-5 py-5 md:px-8 md:py-6 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">
                    Last Guess
                  </span>
                  <span className="text-2xl md:text-4xl font-black text-white tracking-wide break-all">
                    {lastGuess.word}
                  </span>
                </div>

                <div className="flex items-center gap-2 md:gap-3 shrink-0">
                  <span className="text-xs md:text-sm text-zinc-400 font-semibold uppercase tracking-wider hidden sm:inline">
                    Rank
                  </span>
                  <span className="rounded-xl bg-zinc-800/90 border border-zinc-700/60 px-4 py-2 md:px-6 md:py-3 text-xl md:text-3xl font-black text-white shadow-xl">
                    #{lastGuess.rank}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full mt-2">
          <GuessTable
            guesses={sortedGuesses}
            maxRank={data.words.length}
            lastGuessId={lastGuess?.id}
          />
        </div>
      </div>
    </div>
  );
}
