export interface EmbeddingsData {
  words: string[];
  vectors: number[][];
}

export async function loadEmbeddings(): Promise<EmbeddingsData> {
  const response = await fetch("/embeddings/embeddings.json");

  if (!response.ok) {
    throw new Error("Failed to load embeddings.");
  }

  return response.json() as Promise<EmbeddingsData>;
}

export function buildRanking(
   words: string[],
   vectors: number[][],
   wordToIndex: Map<string, number>,
   secretWord: string
) {
   const secretIndex = wordToIndex.get(secretWord);
   if (secretIndex === undefined) {
      throw new Error("Secret word not found in embeddings");
   }

   const secretVector = vectors[secretIndex];
   const scores: {word: string; score: number}[] = [];

   for (let i = 0; i < words.length; i++) {
      const vector = vectors[i];

      let dot = 0;
    let normA = 0;
    let normB = 0;

    for (let j = 0; j < vector.length; j++) {
      dot += secretVector[j] * vector[j];
      normA += secretVector[j] * secretVector[j];
      normB += vector[j] * vector[j];
    }

    const similarity =
      dot / (Math.sqrt(normA) * Math.sqrt(normB));

      scores.push({
         word: words[i],
         score: similarity,
      });
   }

   scores.sort((a, b) => b.score - a.score);
   const ranking = new Map<string, number>();

   scores.forEach((item, index) => {
      ranking.set(item.word, index + 1);
   });

   return ranking;
}