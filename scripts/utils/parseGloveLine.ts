export interface ParsedEmbedding {
  word: string;
  vector: number[];
}

export function parseGloveLine(line: string): ParsedEmbedding {
  const parts = line.trim().split(/\s+/);

  const [word, ...values] = parts;
  return {
    word,
    vector: values.map(Number),
  };
}
