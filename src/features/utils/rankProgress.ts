export function getProgress(rank: number, maxRank: number) {
  const normalized = Math.log(maxRank / rank) / Math.log(maxRank);
  const progress = Math.pow(normalized, 0.6) * 100;

  return Math.max(2, Math.min(progress, 100));
}

export function getBarColor(rank: number) {
  if (rank <= 100) {
    return "bg-gradient-to-r from-green-600 to-green-400";
  }

  if (rank <= 500) {
    return "bg-gradient-to-r from-yellow-500 to-yellow-300";
  }

  if (rank <= 2000) {
    return "bg-gradient-to-r from-orange-600 to-orange-400";
  }

  return "bg-gradient-to-r from-red-700 to-red-500";
}