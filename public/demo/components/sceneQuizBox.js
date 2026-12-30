import {
  ARTICULITE_CARDS,
  getMotivationalSummaryCopy,
} from "./spaceWeatherData.js";
import {
  buildCardOptions,
  escapeHTML,
  renderQuizCardView,
  scrollContainerToBottom,
  shuffleArray,
} from "./sceneItems/quizCardRenderer.js";

export class SceneQuizBox {
  constructor(sourceCards, containerEl, options = {}) {
    this.sourceCards = sourceCards;
    this.containerEl = containerEl;
    this.onNextStage = options.onNextStage || null;
    this.deck = [];
    this.currentIndex = 0;
    this.score = 0;
    this.activeOptions = [];
    this.cardState = null;
    this.isCollapsed = false;

    if (this.containerEl) {
      this.startNewAttempt();
    }
  }

  startNewAttempt() {
    this.currentIndex = 0;
    this.score = 0;
    this.activeOptions = [];
    this.cardState = null;
    this.deck = shuffleArray(this.sourceCards).map((card) => ({ ...card }));
    this.renderCard();
  }

  getCollapseButtonMarkup() {
    const expanded = !this.isCollapsed;
    return `
      <button
        type="button"
        class="scene-quiz-collapse-btn"
        id="scene-quiz-collapse-btn"
        aria-expanded="${expanded}"
        aria-label="${expanded ? "Collapse quiz box" : "Expand quiz box"}"
        title="${expanded ? "Collapse" : "Expand"}"
      >
        <svg
          class="scene-quiz-collapse-chevron ${this.isCollapsed ? "is-collapsed" : ""}"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
    `;
  }

  bindCollapseToggle() {
    if (!this.containerEl) return;
    this.containerEl.classList.toggle("is-collapsed", this.isCollapsed);

    const btn = this.containerEl.querySelector("#scene-quiz-collapse-btn");
    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.isCollapsed = !this.isCollapsed;
      this.containerEl.classList.toggle("is-collapsed", this.isCollapsed);

      const expanded = !this.isCollapsed;
      btn.setAttribute("aria-expanded", String(expanded));
      btn.setAttribute(
        "aria-label",
        expanded ? "Collapse quiz box" : "Expand quiz box",
      );
      btn.setAttribute("title", expanded ? "Collapse" : "Expand");

      const chevron = btn.querySelector(".scene-quiz-collapse-chevron");
      if (chevron) {
        chevron.classList.toggle("is-collapsed", this.isCollapsed);
      }

      if (!this.isCollapsed) {
        scrollContainerToBottom(this.containerEl);
      }
    });
  }

  renderCard() {
    if (!this.containerEl) return;

    const card = this.deck[this.currentIndex];
    const total = this.deck.length;
    if (!this.cardState) {
      this.activeOptions = buildCardOptions(card);
      this.cardState = {
        answered: false,
        isCorrect: false,
        selectedIndices: [],
      };
    }

    const isLast = this.currentIndex === total - 1;
    const collapseBtnHtml = this.getCollapseButtonMarkup();
    const metaLeftText = `Quiz Check · ${this.currentIndex + 1}/${total}`;
    const metaRightText = `Score: ${this.score}`;

    renderQuizCardView({
      hostEl: this.containerEl,
      scrollBoxEl: this.containerEl,
      card,
      options: this.activeOptions,
      metaLeftText,
      metaRightText,
      state: this.cardState,
      onStateChange: (nextState) => {
        this.cardState = nextState;
        if (!nextState.answered) {
          this.renderCard();
        }
      },
      onSubmitted: (nextState) => {
        if (nextState.isCorrect) {
          this.score += 1;
        }
        this.renderCard();
      },
      footerAction: {
        label: isLast ? "View Score" : "Next Question",
        onClick: () => {
          this.cardState = null;
          if (isLast) {
            this.renderSummary();
          } else {
            this.currentIndex += 1;
            this.renderCard();
          }
        },
      },
    });
    function scrollToBottom() {
      if (!containerEl) return;
      requestAnimationFrame(() => {
        containerEl.scrollTo({
          top: containerEl.scrollHeight,
          behavior: "smooth",
        });
      });
    }

    const rightBadgeMarkup = metaRightText
      ? `<span class="scene-quiz-score">${escapeHTML(metaRightText)}</span>`
      : "";

    // Wrap card body so collapsing hides everything except the header row
    const headerEl = this.containerEl.querySelector(".scene-quiz-header");
    if (headerEl) {
      headerEl.innerHTML = `
        <div class="scene-quiz-header-left">
          ${collapseBtnHtml}
          <span class="scene-quiz-meta">${escapeHTML(metaLeftText)}</span>
        </div>
        
      `;

      const bodyEl = document.createElement("div");
      bodyEl.className = "scene-quiz-body";
      while (headerEl.nextSibling) {
        bodyEl.appendChild(headerEl.nextSibling);
      }
      this.containerEl.appendChild(bodyEl);
    }

    this.bindCollapseToggle();
  }

  renderSummary() {
    if (!this.containerEl) return;

    const total = this.deck.length;
    const allCorrect = total > 0 && this.score === total;
    const percent = total > 0 ? Math.round((this.score / total) * 100) : 0;
    const copy = getMotivationalSummaryCopy(this.score, total);

    const nextStageButtonMarkup = allCorrect
      ? `
        <button type="button" class="scene-quiz-btn-secondary" id="scene-quiz-next-stage-btn">
          Next Stage: Radio Blackouts
        </button>
      `
      : "";

    this.containerEl.innerHTML = `
      <div class="scene-quiz-header">
        <div class="scene-quiz-header-left">
          ${this.getCollapseButtonMarkup()}
          <span class="scene-quiz-meta">Quick Check Complete</span>
        </div>
        <span class="scene-quiz-score">${percent}%</span>
      </div>
      <div class="scene-quiz-body">
        <div class="scene-description-title">${escapeHTML(copy.title)}</div>
        <p class="scene-quiz-summary-text">${escapeHTML(copy.description)}</p>
        <button type="button" class="scene-quiz-btn" id="scene-quiz-retry-btn">
          Shuffle &amp; Retry
        </button>
        ${nextStageButtonMarkup}
      </div>
    `;

    const retryBtn = this.containerEl.querySelector("#scene-quiz-retry-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => this.startNewAttempt());
    }

    const nextStageBtn = this.containerEl.querySelector(
      "#scene-quiz-next-stage-btn",
    );
    if (nextStageBtn && typeof this.onNextStage === "function") {
      nextStageBtn.addEventListener("click", () => this.onNextStage());
    }

    this.bindCollapseToggle();
    scrollContainerToBottom(this.containerEl);
  }
}

export function initSceneQuizBox(options = {}) {
  const containerEl = document.getElementById("scene-quiz-box");
  if (!containerEl) return null;
  return new SceneQuizBox(ARTICULITE_CARDS, containerEl, options);
}
