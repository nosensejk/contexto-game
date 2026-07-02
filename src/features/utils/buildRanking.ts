import { cosineSimilarity } from "./cosineSimilarity";
export function buildRanking(
   words: string[],
   vectors: number[][],
   wordToIndex: Map<string, number>,
   secretWord:string
): Map<string, number> {
   const secretIndex = wordToIndex.get(secretWord);
   if (secretIndex === undefined) {
      throw new Error("Secret word not found");
   }

   const secretVector = vectors[secretIndex];
   const scores: {word: string; score: number}[] = [];

   for (let i = 0; i < words.length; i++) {
      const vector = vectors[i];
      const score = cosineSimilarity(secretVector, vector);
      scores.push({
         word: words[i],
         score,
      });
   }

   scores.sort((a,b) => b.score - a.score);
   const ranking = new Map<string, number>();
   scores.forEach((item, index) => {
      ranking.set(item.word, index + 1);
   });

   return ranking;
}