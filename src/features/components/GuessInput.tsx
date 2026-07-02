import { useState } from "react";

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
    <div className="mb-8">
      <div className="flex gap-3">
        <input
          type="text"
          value={value}
          disabled={disabled}
          placeholder="Enter a word..."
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
            border-zinc-700
            bg-zinc-900
            px-5
            py-3
            text-lg
            outline-none
            transition-colors
            focus:border-blue-500
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        />

        <button
          type="button"
          disabled={disabled}
          onClick={submitGuess}
          className="
      rounded-2xl
      bg-blue-600
      px-6
      py-3
      font-semibold
      transition-colors
      hover:bg-blue-500
      cursor-pointer
      disabled:cursor-not-allowed
      disabled:opacity-50
    "
        >
          Guess
        </button>

        {!isWon && !isGameOver && (
          <button
            type="button"
            onClick={onGiveUp}
            className="
        rounded-2xl
        bg-red-600
        px-6
        py-3
        font-semibold
        text-white
        transition-colors
        hover:bg-red-500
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
        rounded-2xl
        bg-green-600
        px-6
        py-3
        font-semibold
        text-white
        transition-colors
        hover:bg-green-500
        cursor-pointer
      "
          >
            Play Again
          </button>
        )}
      </div>
      {message && (
        <p className="mt-3 text-center text-sm text-red-400">{message}</p>
      )}
    </div>
  );
}
