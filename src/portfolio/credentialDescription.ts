interface CredentialDescription {
  facts: Array<{ label: string; value: string }>;
  paragraph: string;
  singleLine: boolean;
}

const wordSet = (text: string): Set<string> => new Set(text.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []);

const repeatsTitle = (sentence: string, titleWords: Set<string>): boolean => {
  const separator = sentence.indexOf(":");
  if (separator > 0 && sentence.slice(0, separator).trim() && sentence.slice(separator + 1).trim()) return false;
  const sentenceWords = wordSet(sentence);
  if (!sentenceWords.size || !titleWords.size) return false;
  const shared = [...sentenceWords].filter((word) => titleWords.has(word)).length;
  return shared / sentenceWords.size >= 0.8 && shared / titleWords.size >= 0.8;
};

/** Split only at sentence breaks so a decimal or colon inside a value stays intact. */
export const parseCredentialDescription = (description: string, title: string): CredentialDescription => {
  const titleWords = wordSet(title);
  const sentences = description.trim().split(/(?<=[.!?])\s+/u)
    .filter((sentence) => {
      const words = wordSet(sentence);
      return words.size > 0 && !repeatsTitle(sentence, titleWords);
    });
  if (sentences.length <= 1) return { facts: [], paragraph: sentences[0] ?? "", singleLine: sentences.length === 1 };

  const facts: CredentialDescription["facts"] = [];
  const prose: string[] = [];
  for (const sentence of sentences) {
    const separator = sentence.indexOf(":");
    const label = sentence.slice(0, separator).trim();
    const value = sentence.slice(separator + 1).trim().replace(/[.!?]$/u, "").trimEnd();
    const isTimeOrUrl = /\d:\d/u.test(sentence.slice(separator - 1, separator + 2)) || value.startsWith("//");
    if (separator > 0 && label && value && !isTimeOrUrl) facts.push({ label, value });
    else prose.push(sentence);
  }

  return { facts, paragraph: prose.join(" "), singleLine: false };
};
