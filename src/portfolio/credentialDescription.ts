interface CredentialDescription {
  facts: Array<{ label: string; value: string }>;
  paragraph: string;
  singleLine: boolean;
}

const comparable = (text: string): string => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

/** Split only at sentence breaks so a decimal or colon inside a value stays intact. */
export const parseCredentialDescription = (description: string, title: string): CredentialDescription => {
  const titleKey = comparable(title);
  const sentences = description.trim().split(/(?<=[.!?])\s+/u)
    .filter((sentence) => {
      const key = comparable(sentence);
      return key && key !== titleKey;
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
