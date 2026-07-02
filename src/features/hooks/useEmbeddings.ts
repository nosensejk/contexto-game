import { useEffect, useState, useMemo } from "react";
import {
  loadEmbeddings,
  buildRanking,
  type EmbeddingsData,
} from "../services/embeddingService";

export function useEmbeddings(initialSecretWord?: string) {
  const [data, setData] = useState<EmbeddingsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [secretWord, setSecretWord] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const embeddings = await loadEmbeddings();
        setData(embeddings);

        if (initialSecretWord) {
          setSecretWord(initialSecretWord);
        } else {
          const randomIndex = Math.floor(
            Math.random() * embeddings.words.length,
          );
          setSecretWord(embeddings.words[randomIndex]);
        }
      } catch {
        setError("Failed to load embeddings");
      } finally {
        setIsLoading(false);
      }
    }

    void load();
  }, [initialSecretWord]);

  const wordToIndex = useMemo(() => {
    if (!data) return null;

    const map = new Map<string, number>();
    data.words.forEach((word, index) => {
      map.set(word, index);
    });

    return map;
  }, [data]);

  const ranking = useMemo(() => {
    if (!data || !wordToIndex || !secretWord) return null;

    return buildRanking(data.words, data.vectors, wordToIndex, secretWord);
  }, [data, wordToIndex, secretWord]);

  function getVector(word: string) {
    if (!data || !wordToIndex) return null;

    const index = wordToIndex.get(word);
    if (index === undefined) return null;

    return data.vectors[index];
  }

  const resetGame = () => {
    if (!data) return;

    const randomIndex = Math.floor(Math.random() * data.words.length);
    setSecretWord(data.words[randomIndex]);
  };

  return {
    data,
    isLoading,
    error,
    wordToIndex,
    getVector,
    secretWord,
    setSecretWord,
    ranking,
    resetGame,
  };
}
