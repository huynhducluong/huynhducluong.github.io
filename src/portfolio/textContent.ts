export const isPortfolioPlaceholderText = (value: string): boolean => {
  const normalized = value.trim();
  return !normalized || /^step\s+[1-3]$/i.test(normalized) || /^none$/i.test(normalized);
};

export const isPublishableWorkflowStep = (label: string, text: string): boolean =>
  !isPortfolioPlaceholderText(label) && !isPortfolioPlaceholderText(text);
