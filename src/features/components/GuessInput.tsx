import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
// Добавляем иконку
import { AlertTriangle } from "lucide-react";

type GuessInputProps = {
  onGuess: (word: string) => void;
  onGiveUp: () => void;
  onRestart: () => void;
  disabled?: boolean;
  isWon: boolean;
  isGameOver: boolean;
  message: string | null;
};

export default function GuessInput({
  onGuess,
  onGiveUp,
  onRestart,
  disabled = false,
  isWon,
  isGameOver,
  message,
}: GuessInputProps) {
  const [value, setValue] = useState("");

  const submitGuess = () => {
    const word = value.trim();
    if (!word || disabled) return;

    onGuess(word);
    setValue("");
  };

  return (
    <div className="mb-6 md:mb-8 w-full">
      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <input
          type="text"
          value={value}
          disabled={disabled}
          placeholder={disabled ? "Game over" : "Enter a word..."}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              submitGuess();
            }
          }}
          className="
            flex-1
            rounded-2xl
            border
            border-zinc-800
            bg-zinc-900/60
            px-5
            py-3.5
            text-base md:text-lg
            text-white
            placeholder-zinc-500
            outline-none
            transition-all
            duration-200
            focus:border-blue-500/80
            focus:bg-zinc-900
            focus:ring-4
            focus:ring-blue-500/10
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        />

        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            type="button"
            disabled={disabled}
            onClick={submitGuess}
            className="
              flex-1 sm:flex-none
              rounded-2xl
              bg-blue-600
              px-6
              py-3.5
              font-bold
              text-white
              shadow-lg shadow-blue-600/10
              transition-all
              duration-200
              hover:bg-blue-500
              hover:scale-[1.02]
              active:scale-[0.98]
              cursor-pointer
              disabled:cursor-not-allowed
              disabled:opacity-40
              disabled:hover:scale-100
            "
          >
            Guess
          </button>

          {!isWon && !isGameOver && (
            <button
              type="button"
              onClick={onGiveUp}
              className="
                flex-1 sm:flex-none
                rounded-2xl
                bg-zinc-800
                border border-zinc-700/50
                px-5
                py-3.5
                font-semibold
                text-red-400
                transition-all
                duration-200
                hover:bg-red-950/30
                hover:border-red-900/50
                hover:scale-[1.02]
                active:scale-[0.98]
                cursor-pointer
              "
            >
              Give Up
            </button>
          )}

          {(isWon || isGameOver) && (
            <button
              type="button"
              onClick={onRestart}
              className="
                flex-1 sm:flex-none
                rounded-2xl
                bg-emerald-600
                px-5
                py-3.5
                font-bold
                text-white
                shadow-lg shadow-emerald-600/10
                transition-all
                duration-200
                hover:bg-emerald-500
                hover:scale-[1.02]
                active:scale-[0.98]
                cursor-pointer
              "
            >
              Play Again
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 flex items-center justify-start sm:justify-center gap-1.5 text-sm font-semibold text-red-400 pl-2 sm:pl-0"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}