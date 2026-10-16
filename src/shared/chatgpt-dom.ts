const LEGACY_ASSISTANT_SELECTOR = "[data-message-author-role='assistant']";
const ASSISTANT_MARKDOWN_SELECTOR = "[data-markdown-text-style='assistant-message']";

/** Find the message containing each assistant response, on both ChatGPT layouts. */
export const findAssistantAnswers = (root: ParentNode = document): HTMLElement[] => {
  const answers = new Set<HTMLElement>();
  const candidates = root.querySelectorAll<HTMLElement>(
    `${LEGACY_ASSISTANT_SELECTOR},${ASSISTANT_MARKDOWN_SELECTOR}`
  );

  for (const candidate of candidates) {
    const answer = candidate.matches(LEGACY_ASSISTANT_SELECTOR)
      ? candidate
      : candidate.closest<HTMLElement>("[data-chatgpt-selection-message-id]") ?? candidate;

    // Some layouts expose both markers on the same response. Keep one outline.
    if (
      candidate.matches(LEGACY_ASSISTANT_SELECTOR) ||
      !candidate.closest(LEGACY_ASSISTANT_SELECTOR)
    ) {
      answers.add(answer);
    }
  }

  return [...answers];
};
