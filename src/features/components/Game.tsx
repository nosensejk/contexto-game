import { useState, useEffect } from "react";
import GameHeader from "./GameHeader";
import GuessInput from "./GuessInput";
import GuessTable from "./GuessTable";
import { useEmbeddings } from "../hooks/useEmbeddings";
import { loadGame, saveGame, clearGame } from "../services/gameStorage";
import { getProgress, getBarColor } from "../utils/rankProgress";
import { type Guess } from "../types/guess";
import { motion } from "motion/react";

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

  const handleGuess = (word: string) => {
    const trimmedWord = word.trim().toLowerCase();

    if (!trimmedWord) return;
    if (guesses.some((g) => g.word === trimmedWord)) {
      setMessage("You already guessed this word.");

      setTimeout(() => {
        setMessage(null);
      }, 3000);

      return;
    }

    if (!ranking || !data || !secretWord || isWon || isGameOver) return;

    const rank = ranking.get(trimmedWord);

    if (rank === undefined) {
      setMessage(`"${trimmedWord}" is not in the dictionary.`);

      setTimeout(() => {
        setMessage(null);
      }, 3000);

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

  const sortedGuesses = [...guesses].sort((a, b) => a.rank - b.rank);

  if (isLoading) {
    return <p className="text-center text-zinc-400">Loading embeddings...</p>;
  }

  if (error || !data) {
    return (
      <p className="text-center text-red-400">{error ?? "Unknown error"}</p>
    );
  }

  return (
    <>
      <GameHeader />
      <GuessInput
        onGuess={handleGuess}
        onGiveUp={handleGiveUp}
        onRestart={handleRestart}
        disabled={isWon || isGameOver}
        isWon={isWon}
        isGameOver={isGameOver}
        message={message}
      />

      {isWon && (
        <>
          <div className="mb-4 rounded bg-green-900/30 p-3 text-center text-green-300">
            🎉 You won! You found the secret word: <b>{secretWord}</b>
          </div>
        </>
      )}
      {isGameOver && (
        <div className="mb-4 rounded-md bg-red-900/30 p-4 text-center text-red-300">
          😔 You gave up.
          <br />
          The secret word was <strong>{secretWord}</strong>.
        </div>
      )}
      {lastGuess && (
        <motion.div
          key={lastGuess.id}
          className="relative mb-6 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
        >
          <motion.div
            className={`absolute inset-y-0 left-0 ${getBarColor(lastGuess.rank)}`}
            initial={{ width: 0 }}
            animate={{
              width: `${getProgress(lastGuess.rank, data.words.length)}%`,
            }}
            transition={{
              duration: 0.8,
              ease: "easeOut",
            }}
          />

          <div className="relative z-10 flex items-center justify-between px-5 py-5">
            <span className="text-2xl font-bold text-white">
              {lastGuess.word}
            </span>

            <span className="rounded-lg bg-zinc-800 px-3 py-1 text-lg font-semibold text-white">
              #{lastGuess.rank}
            </span>
          </div>
        </motion.div>
      )}
      <GuessTable
        guesses={sortedGuesses}
        maxRank={data.words.length}
        lastGuessId={lastGuess?.id}
      />
    </>
  );
}
