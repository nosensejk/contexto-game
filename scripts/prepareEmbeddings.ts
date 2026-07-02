import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const GLOVE_PATH = path.resolve(
  "public",
  "embeddings",
  "glove.6B.50d.txt"
);

const WORD_LIST_PATH = path.resolve(
  "data",
  "google-10000-english.txt"
);

const OUTPUT_PATH = path.resolve(
  "public",
  "embeddings",
  "embeddings.json"
);

const STOP_WORDS = new Set([
  "mr",
  "mrs",
  "ms",
  "dr",
  "jr",
  "sr",
  "etc",
  "etcetera",
  "via",
  "upon",
  "among",
  "amongst",
  "whose",
  "whereas",
  "therefore",
  "thereby",
  "therein",
  "hereby",
  "herein",
  "thereof",
  "whereby",
  "towards",
  "onto",
]);

async function buildEmbeddings() {
  console.log("Loading word list...");

  const allowedWords = new Set(
    fs
      .readFileSync(WORD_LIST_PATH, "utf8")
      .split(/\r?\n/)
      .map((word) => word.trim().toLowerCase())
      .filter(Boolean)
  );

  console.log(`Loaded ${allowedWords.size} allowed words`);

  const words: string[] = [];
  const vectors: number[][] = [];

  const stream = fs.createReadStream(GLOVE_PATH);

  const rl = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  let skipped = 0;

  for await (const line of rl) {
    const parts = line.trim().split(" ");

    const word = parts[0].toLowerCase();

    // Нет в Google Top 10000
    if (!allowedWords.has(word)) {
      skipped++;
      continue;
    }

    // Только английские буквы
    if (!/^[a-z]+$/.test(word)) {
      skipped++;
      continue;
    }

    // Минимальная длина
    if (word.length < 3) {
      skipped++;
      continue;
    }

    // Убираем служебные слова
    if (STOP_WORDS.has(word)) {
      skipped++;
      continue;
    }

    const vector = parts.slice(1).map(Number);

    words.push(word);
    vectors.push(vector);
  }

  // Сортируем по алфавиту
  const sorted = words
    .map((word, index) => ({
      word,
      vector: vectors[index],
    }))
    .sort((a, b) => a.word.localeCompare(b.word));

  const sortedWords = sorted.map((item) => item.word);
  const sortedVectors = sorted.map((item) => item.vector);

  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(
      {
        words: sortedWords,
        vectors: sortedVectors,
      },
      null,
      2
    )
  );

  console.log();
  console.log("✅ Done!");
  console.log(`Words kept: ${sortedWords.length}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Saved to ${OUTPUT_PATH}`);
}

void buildEmbeddings();