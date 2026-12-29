export function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickShuffledTexts(pool, count) {
  if (!Array.isArray(pool) || pool.length === 0 || count <= 0) return [];
  const picked = [];
  while (picked.length < count) {
    const batch = shuffleArray(pool);
    for (const item of batch) {
      picked.push(item);
      if (picked.length === count) break;
    }
  }
  return picked;
}

export function buildCardOptions(card) {
  const chosenCorrect = pickShuffledTexts(
    card.correctTexts,
    card.correctSlotCount || 1,
  ).map((text) => ({ text, isCorrect: true }));

  const chosenIncorrect = pickShuffledTexts(
    card.incorrectTexts,
    card.incorrectSlotCount || 3,
  ).map((text) => ({ text, isCorrect: false }));

  return shuffleArray([...chosenCorrect, ...chosenIncorrect]);
}

export function scrollContainerToBottom(boxEl) {
  if (!boxEl) return;
  requestAnimationFrame(() => {
    boxEl.scrollTo({
      top: boxEl.scrollHeight,
      behavior: "smooth",
    });
  });
}

function evaluateMultiSelect(options, selectedIndices) {
  const selectedSet = new Set(selectedIndices);
  const correctIndices = options
    .map((opt, idx) => (opt.isCorrect ? idx : -1))
    .filter((idx) => idx !== -1);

  const allPickedAreCorrect = selectedIndices.every(
    (idx) => options[idx]?.isCorrect,
  );
  const allCorrectPicked = correctIndices.every((idx) => selectedSet.has(idx));
  return allPickedAreCorrect && allCorrectPicked;
}

export function renderQuizCardView({
  hostEl,
  scrollBoxEl,
  card,
  options,
  metaLeftText = "",
  metaRightText = "",
  scoreText = "",
  state = null,
  onStateChange,
  onSubmitted,
  onRetry,
  footerAction = null,
}) {
  if (!hostEl || !card) return;
  const rightBadgeMarkup = metaRightText
    ? `<span class="scene-quiz-score">${escapeHTML(metaRightText)}</span>`
    : "";
  const isMultiSelect =
    Array.isArray(card.correctTexts) && card.correctTexts.length > 1;
  const currentState = state || {
    answered: false,
    isCorrect: false,
    selectedIndices: [],
  };
  const selectedSet = new Set(currentState.selectedIndices || []);

  const optionsMarkup = options
    .map((opt, idx) => {
      let stateClass = "";
      if (currentState.answered) {
        stateClass = opt.isCorrect ? "is-correct" : "is-wrong";
      } else if (isMultiSelect && selectedSet.has(idx)) {
        stateClass = "is-selected";
      }

      return `
        <button
          type="button"
          class="scene-quiz-option ${stateClass}"
          data-card-opt-index="${idx}"
          ${currentState.answered ? "disabled" : ""}
        >
          ${escapeHTML(opt.text)}
        </button>
      `;
    })
    .join("");

  const multiSubmitMarkup =
    isMultiSelect && !currentState.answered
      ? `
        <button
          type="button"
          class="scene-quiz-btn"
          id="shared-card-submit-multi-btn"
          ${selectedSet.size === 0 ? "disabled" : ""}
        >
          Check Selection
        </button>
      `
      : "";

  const retryMarkup =
    currentState.answered && !currentState.isCorrect
      ? `
        <button
          type="button"
          class="scene-quiz-btn-secondary"
          id="shared-card-retry-btn"
        >
          Try Again
        </button>
      `
      : "";

  const footerActionMarkup =
    currentState.answered && footerAction
      ? `
        <button
          type="button"
          class="scene-quiz-btn"
          id="shared-card-footer-btn"
        >
          ${escapeHTML(footerAction.label)}
        </button>
      `
      : "";

  const feedbackMarkup = currentState.answered
    ? `
      <div
        id="scene-quiz-feedback"
        class="scene-quiz-feedback ${currentState.isCorrect ? "is-correct" : "is-wrong"}"
      >
        <strong>${currentState.isCorrect ? "Correct!" : "Incorrect"}</strong>
        <span>${escapeHTML(card.explanation)}</span>
        ${retryMarkup}
        ${footerActionMarkup}
      </div>
    `
    : `<div id="scene-quiz-feedback" hidden></div>`;

  const selectionHint = isMultiSelect
    ? `Select all (${card.correctTexts.length} correct)`
    : metaRightText;

  const statusClass = currentState.answered
    ? currentState.isCorrect
      ? "is-passed"
      : "is-retry"
    : "is-unanswered";

  const metaLeftMarkup = metaLeftText
    ? `<span class="scene-quiz-meta">${escapeHTML(metaLeftText)}</span>`
    : `<span></span>`;

  const inlineScoreMarkup = scoreText
    ? `<span class="quiz-inline-score">${escapeHTML(scoreText)}</span>`
    : "";

  hostEl.innerHTML = `
    <div class="scene-quiz-header">
      ${metaLeftMarkup}
      ${rightBadgeMarkup}
    </div>
    <div class="quiz-title-row">
      <div class="scene-description-title">${escapeHTML(card.word)}</div>
      ${inlineScoreMarkup}
    </div>
    <p class="scene-quiz-question">${escapeHTML(card.question)}</p>
    <div class="scene-quiz-options">${optionsMarkup}</div>
    ${multiSubmitMarkup}
    ${feedbackMarkup}
  `;

  hostEl.querySelectorAll("[data-card-opt-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentState.answered) return;
      const idx = Number(btn.getAttribute("data-card-opt-index"));

      if (!isMultiSelect) {
        const nextState = {
          answered: true,
          isCorrect: Boolean(options[idx]?.isCorrect),
          selectedIndices: [idx],
        };
        if (typeof onStateChange === "function") onStateChange(nextState);
        if (typeof onSubmitted === "function") onSubmitted(nextState);
      } else {
        const nextSet = new Set(selectedSet);
        if (nextSet.has(idx)) nextSet.delete(idx);
        else nextSet.add(idx);
        const nextState = {
          answered: false,
          isCorrect: false,
          selectedIndices: Array.from(nextSet),
        };
        if (typeof onStateChange === "function") onStateChange(nextState);
      }
    });
  });

  const submitMultiBtn = hostEl.querySelector("#shared-card-submit-multi-btn");
  if (submitMultiBtn) {
    submitMultiBtn.addEventListener("click", () => {
      const chosen = Array.from(selectedSet);
      if (chosen.length === 0) return;
      const nextState = {
        answered: true,
        isCorrect: evaluateMultiSelect(options, chosen),
        selectedIndices: chosen,
      };
      if (typeof onStateChange === "function") onStateChange(nextState);
      if (typeof onSubmitted === "function") onSubmitted(nextState);
    });
  }

  const retryBtn = hostEl.querySelector("#shared-card-retry-btn");
  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      const resetState = {
        answered: false,
        isCorrect: false,
        selectedIndices: [],
      };
      if (typeof onStateChange === "function") onStateChange(resetState);
      if (typeof onRetry === "function") onRetry(resetState);
    });
  }

  const footerBtn = hostEl.querySelector("#shared-card-footer-btn");
  if (footerBtn && footerAction && typeof footerAction.onClick === "function") {
    footerBtn.addEventListener("click", footerAction.onClick);
  }

  if (currentState.answered) {
    scrollContainerToBottom(scrollBoxEl || hostEl);
  }
}
