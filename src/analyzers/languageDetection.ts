export function detectLanguage(text: string): "pt" | "en" | "unknown" {
  const ptWords = ["que", "não", "com", "uma", "para", "por", "mais", "os", "as", "dos", "das"];
  const enWords = ["the", "and", "to", "of", "in", "is", "for", "that", "with"];

  const words = text.toLowerCase().split(/\s+/).slice(0, 100); // Primeiras 100 palavras

  const ptMatches = words.filter((w) => ptWords.includes(w)).length;
  const enMatches = words.filter((w) => enWords.includes(w)).length;

  if (ptMatches > enMatches * 1.5) return "pt";
  if (enMatches > ptMatches * 1.5) return "en";
  return "unknown";
}
