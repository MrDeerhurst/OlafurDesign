import {
  ARTICULITE_CARDS,
  getMotivationalSummaryCopy,
} from "./spaceWeatherData.js";

export class ArticuliteQuiz {
  constructor(sourceCards, elements) {
    this.sourceCards = sourceCards;
    this.stageEl = elements.stage;
    this.progressWrapperEl = elements.progressWrapper;
    this.progressLabelEl = elements.progressLabel;
    this.progressPercentEl = elements.progressPercent;
    this.progressBarEl = elements.progressBar;
    this.liveScoreEl = elements.liveScore;

    this.deck = [];
    this.currentIndex = 0;
    this.score = 0;
    this.hasAnsweredCurrent = false;
    this.activeCardOptions = [];
    this.history = [];

    this.startNewAttempt();
  }

  escapeHTML(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  pickShuffledTexts(pool, count) {
    if (!Array.isArray(pool) || pool.length === 0 || count <= 0) {
      return [];
    }
    const picked = [];
    while (picked.length < count) {
      const batch = this.shuffleArray(pool);
      for (const item of batch) {
        picked.push(item);
        if (picked.length === count) break;
      }
    }
    return picked;
  }

  buildPresentedOptions(card) {
    const correctCount = card.correctSlotCount || 1;
    const incorrectCount = card.incorrectSlotCount || 3;

    const chosenCorrect = this.pickShuffledTexts(
      card.correctTexts,
      correctCount,
    ).map((text) => ({
      text,
      isCorrect: true,
    }));

    const chosenIncorrect = this.pickShuffledTexts(
      card.incorrectTexts,
      incorrectCount,
    ).map((text) => ({
      text,
      isCorrect: false,
    }));

    return this.shuffleArray([...chosenCorrect, ...chosenIncorrect]);
  }

  updateProgress(completedCount) {
    const total = this.deck.length;
    const percent = Math.round((completedCount / total) * 100);
    const currentCardNum = Math.min(this.currentIndex + 1, total);

    if (this.progressLabelEl) {
      this.progressLabelEl.textContent = `Card ${currentCardNum} of ${total}`;
    }
    if (this.progressPercentEl) {
      this.progressPercentEl.textContent = `${percent}% Complete`;
    }
    if (this.progressBarEl) {
      this.progressBarEl.style.width = `${percent}%`;
    }
  }

  startNewAttempt() {
    this.currentIndex = 0;
    this.score = 0;
    this.hasAnsweredCurrent = false;
    this.activeCardOptions = [];
    this.history = [];

    this.deck = this.shuffleArray(this.sourceCards).map((card) => ({
      ...card,
    }));

    if (this.liveScoreEl) {
      this.liveScoreEl.textContent = "Score: 0";
    }
    if (this.progressWrapperEl) {
      this.progressWrapperEl.classList.remove("is-hidden");
    }

    this.renderCurrentCard();
  }

  renderCurrentCard() {
    if (!this.stageEl) return;
    this.hasAnsweredCurrent = false;

    const card = this.deck[this.currentIndex];
    const total = this.deck.length;
    const optionLetters = ["A", "B", "C", "D", "E", "F"];

    this.activeCardOptions = this.buildPresentedOptions(card);
    this.updateProgress(this.currentIndex);

    const optionsMarkup = this.activeCardOptions
      .map(
        (opt, idx) => `
        <button
          type="button"
          data-option-index="${idx}"
          aria-pressed="false"
          class="option-btn"
        >
          <div class="option-btn-content">
            <span class="option-badge" aria-hidden="true">
              ${optionLetters[idx] || idx + 1}
            </span>
            <span class="fluid-option-text">
              ${this.escapeHTML(opt.text)}
            </span>
          </div>
          <span class="option-status-pill"></span>
        </button>
      `,
      )
      .join("");

    this.stageEl.innerHTML = `
      <article class="animate-card-enter quiz-card-surface">
        <div class="quiz-card-meta">
          <span class="quiz-category-badge">
            ${this.escapeHTML(card.category)}
          </span>
          <span id="selection-hint" class="quiz-selection-hint">
            Choose 1 answer
          </span>
        </div>

        <div class="quiz-card-title-wrap">
          <h2 class="fluid-word-title">
            ${this.escapeHTML(card.word)}
          </h2>
        </div>

        <p class="fluid-prompt-text">
          ${this.escapeHTML(card.question)}
        </p>

        <div id="options-container" class="quiz-options-list">
          ${optionsMarkup}
        </div>

        <div id="feedback-box" class="quiz-feedback-box is-hidden animate-fade-in">
          <div class="quiz-feedback-row">
            <span id="feedback-icon" class="quiz-feedback-icon-wrap"></span>
            <div class="quiz-feedback-body">
              <p id="feedback-title" class="quiz-feedback-title"></p>
              <p id="feedback-text" class="quiz-feedback-text">
                ${this.escapeHTML(card.explanation)}
              </p>
            </div>
          </div>
        </div>

        <div id="post-answer-actions" class="quiz-post-actions is-hidden animate-fade-in">
          <button
            id="next-card-btn"
            type="button"
            class="action-btn quiz-primary-btn"
          >
            <span>${this.currentIndex === total - 1 ? "View Summary & Explanations" : "Next Card"}</span>
            <svg class="quiz-next-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </article>
    `;

    const optionButtons = this.stageEl.querySelectorAll(".option-btn");
    optionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-option-index"));
        this.handleSelectOption(idx);
      });
    });

    const nextBtn = document.getElementById("next-card-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        this.handleNext();
      });
    }
  }

  handleSelectOption(selectedIndex) {
    if (this.hasAnsweredCurrent) return;
    this.hasAnsweredCurrent = true;

    const card = this.deck[this.currentIndex];
    const presentedOptions = this.activeCardOptions;
    const chosenOption = presentedOptions[selectedIndex];
    const isCorrect = Boolean(chosenOption && chosenOption.isCorrect);

    if (isCorrect) {
      this.score += 1;
      if (this.liveScoreEl) {
        this.liveScoreEl.textContent = `Score: ${this.score}`;
      }
    }

    this.history.push({
      category: card.category,
      word: card.word,
      question: card.question,
      selectedText: chosenOption ? chosenOption.text : "",
      isCorrect,
      options: presentedOptions.map((o) => ({ ...o })),
      explanation: card.explanation,
    });

    const selectionHintEl = document.getElementById("selection-hint");
    if (selectionHintEl) {
      selectionHintEl.textContent = "Answer Locked";
    }

    const buttons = this.stageEl.querySelectorAll(".option-btn");
    buttons.forEach((btn, idx) => {
      const opt = presentedOptions[idx];
      const wasSelected = idx === selectedIndex;
      const badge = btn.querySelector(".option-badge");
      const statusPill = btn.querySelector(".option-status-pill");

      btn.disabled = true;
      btn.setAttribute("aria-pressed", String(wasSelected));

      if (opt.isCorrect) {
        btn.classList.add("is-correct-option");
        if (badge) badge.textContent = "✓";
        if (statusPill) {
          const pillStyle = wasSelected
            ? "is-correct-solid"
            : "is-correct-outline";
          const pillLabel = wasSelected
            ? "Selected & Correct"
            : "Correct Answer";
          statusPill.innerHTML = `<span class="option-pill-tag ${pillStyle}">✓ ${pillLabel}</span>`;
        }
      } else {
        btn.classList.add("is-wrong-option");
        if (wasSelected) {
          btn.classList.add("is-selected");
        }
        if (badge) badge.textContent = "✕";
        if (statusPill) {
          const pillStyle = wasSelected ? "is-wrong-solid" : "is-wrong-outline";
          const pillLabel = wasSelected ? "Your Selection" : "Incorrect";
          statusPill.innerHTML = `<span class="option-pill-tag ${pillStyle}">✕ ${pillLabel}</span>`;
        }
      }
    });

    const feedbackBox = document.getElementById("feedback-box");
    const feedbackIcon = document.getElementById("feedback-icon");
    const feedbackTitle = document.getElementById("feedback-title");
    const postActions = document.getElementById("post-answer-actions");

    if (feedbackBox && feedbackIcon && feedbackTitle) {
      feedbackBox.classList.remove("is-hidden");
      if (isCorrect) {
        feedbackBox.classList.add("is-correct");
        feedbackTitle.classList.add("is-correct");
        feedbackTitle.textContent = "Correct! Well spotted.";
        feedbackIcon.innerHTML = `
          <svg class="quiz-feedback-svg is-correct" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        `;
      } else {
        feedbackBox.classList.add("is-wrong");
        feedbackTitle.classList.add("is-wrong");
        feedbackTitle.textContent =
          "Incorrect — see the explanation and continue to the next card.";
        feedbackIcon.innerHTML = `
          <svg class="quiz-feedback-svg is-wrong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        `;
      }
    }

    this.updateProgress(this.currentIndex + 1);
    if (postActions) {
      postActions.classList.remove("is-hidden");
    }
  }

  handleNext() {
    if (this.currentIndex < this.deck.length - 1) {
      this.currentIndex += 1;
      this.renderCurrentCard();
    } else {
      this.renderResults();
    }
  }

  animateAccomplishmentBar(targetPercent) {
    const arcFillEl = document.getElementById("accomplishment-arc-fill");
    const numberEl = document.getElementById("accomplishment-number");
    if (!arcFillEl || !numberEl) return;

    const clamped = Math.max(0, Math.min(100, targetPercent));
    const arcLength = arcFillEl.getTotalLength();

    arcFillEl.style.strokeDasharray = `${arcLength}`;
    arcFillEl.style.strokeDashoffset = `${arcLength}`;
    numberEl.textContent = "0%";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const targetOffset = arcLength * (1 - clamped / 100);
        arcFillEl.style.strokeDashoffset = `${targetOffset}`;
      });
    });

    const durationMs = 750;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(eased * clamped);
      numberEl.textContent = `${currentValue}%`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        numberEl.textContent = `${clamped}%`;
      }
    };

    requestAnimationFrame(step);
  }

  scrollSummaryIntoView() {
    const summarySection = document.getElementById("quiz-summary-section");
    if (!summarySection) return;

    requestAnimationFrame(() => {
      const rect = summarySection.getBoundingClientRect();
      const topOffset = 16;
      const targetY = Math.max(0, window.scrollY + rect.top - topOffset);
      window.scrollTo({
        top: targetY,
        behavior: "smooth",
      });
    });
  }

  renderResults() {
    if (!this.stageEl) return;

    const totalCards = this.history.length;
    const correctCount = this.history.filter((item) => item.isCorrect).length;
    const accuracy =
      totalCards > 0 ? Math.round((correctCount / totalCards) * 100) : 0;
    const motivational = getMotivationalSummaryCopy(correctCount, totalCards);

    this.updateProgress(totalCards);

    const cardsBreakdownMarkup = this.history
      .map((item, index) => {
        const panelId = `summary-question-panel-${index}`;
        const stateClass = item.isCorrect ? "is-correct" : "is-wrong";

        const optionsMarkup = item.options
          .map((opt) => {
            const optState = opt.isCorrect ? "is-correct" : "is-wrong";
            const optLabel = opt.isCorrect ? "✓ Correct" : "✕ Incorrect";
            return `
              <div class="quiz-breakdown-option ${optState}">
                <span class="quiz-breakdown-option-text">${this.escapeHTML(opt.text)}</span>
                <span class="quiz-breakdown-option-tag ${optState}">
                  ${optLabel}
                </span>
              </div>
            `;
          })
          .join("");

        return `
          <div class="quiz-accordion-item">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="${panelId}"
              data-accordion-toggle="${panelId}"
              class="quiz-accordion-trigger"
            >
              <div class="quiz-accordion-summary">
                <div class="quiz-accordion-meta">
                  <span class="quiz-accordion-qnum">Question ${index + 1}</span>
                  <span class="quiz-accordion-status ${stateClass}">
                    ${item.isCorrect ? "Correct" : "Incorrect"}
                  </span>
                </div>
                <p class="quiz-accordion-word">${this.escapeHTML(item.word)}</p>
              </div>
              <svg class="quiz-accordion-chevron" data-accordion-chevron viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div id="${panelId}" class="accordion-collapse">
              <div class="accordion-collapse-inner">
                <div class="quiz-accordion-body">
                  <p class="quiz-accordion-question">${this.escapeHTML(item.question)}</p>
                  <div class="quiz-breakdown-options">${optionsMarkup}</div>
                  <p class="quiz-breakdown-explanation">
                    ${this.escapeHTML(item.explanation)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    this.stageEl.innerHTML = `
      <section id="quiz-summary-section" class="animate-card-enter quiz-card-surface quiz-summary-card">
        <div class="quiz-summary-header">
          <span class="quiz-category-badge">
            Quiz Complete
          </span>
          <h2 class="fluid-word-title quiz-summary-title">
            ${this.escapeHTML(motivational.title)}
          </h2>
          <p class="fluid-excerpt-text quiz-summary-desc">
            ${this.escapeHTML(motivational.description)}
          </p>
        </div>

        <!-- Half-Circle Accomplishment Gauge -->
        <div class="quiz-gauge-wrap">
          <div class="quiz-gauge-box">
            <svg class="quiz-gauge-svg" viewBox="0 0 200 105">
              <path
                d="M 16 96 A 84 84 0 0 1 184 96"
                class="quiz-gauge-track"
              />
              <path
                id="accomplishment-arc-fill"
                d="M 16 96 A 84 84 0 0 1 184 96"
                class="quiz-gauge-fill"
              />
            </svg>
            <div class="quiz-gauge-readout">
              <div id="accomplishment-number" class="quiz-gauge-percent">${accuracy}%</div>
              <div class="quiz-gauge-sub">${correctCount} / ${totalCards} right</div>
            </div>
          </div>
        </div>

        <!-- Retry CTA -->
        <div class="quiz-retry-row">
          <button
            id="retry-quiz-btn"
            type="button"
            class="action-btn quiz-primary-btn is-retry"
          >
            Shuffle &amp; Retry Quiz
          </button>
        </div>

        <!-- Question Breakdown -->
        <div class="quiz-breakdown-section">
          <h3 class="quiz-breakdown-heading">Review Questions</h3>
          <div class="quiz-breakdown-list">
            ${cardsBreakdownMarkup}
          </div>
        </div>
      </section>
    `;

    this.stageEl.querySelectorAll("[data-accordion-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-accordion-toggle");
        const panel = document.getElementById(targetId);
        const chevron = btn.querySelector("[data-accordion-chevron]");
        const isExpanded = btn.getAttribute("aria-expanded") === "true";

        btn.setAttribute("aria-expanded", String(!isExpanded));
        if (panel) {
          panel.classList.toggle("is-open", !isExpanded);
        }
        if (chevron) {
          chevron.classList.toggle("is-rotated", !isExpanded);
        }
      });
    });

    const retryBtn = document.getElementById("retry-quiz-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        this.startNewAttempt();
      });
    }

    this.animateAccomplishmentBar(accuracy);
    this.scrollSummaryIntoView();
  }
}

export function initSpaceWeatherQuiz() {
  new ArticuliteQuiz(ARTICULITE_CARDS, {
    stage: document.getElementById("quiz-stage"),
    progressWrapper: document.getElementById("progress-wrapper"),
    progressLabel: document.getElementById("progress-label"),
    progressPercent: document.getElementById("progress-percent"),
    progressBar: document.getElementById("progress-bar"),
    liveScore: document.getElementById("live-score"),
  });
}
