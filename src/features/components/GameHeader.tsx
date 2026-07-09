export default function GameHeader() {
  return (
    <header className="mb-8 md:mb-12 text-center select-none">
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-[0.2em] sm:tracking-[0.35em] bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent drop-shadow-sm">
        CONTEXTO
      </h1>

      <p className="mt-3 md:mt-5 text-sm sm:text-base md:text-lg text-zinc-400 max-w-md mx-auto leading-relaxed">
        Guess the hidden word using semantic similarity.
      </p>
    </header>
  );
}