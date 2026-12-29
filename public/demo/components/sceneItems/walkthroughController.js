import {
  buildCardOptions,
  escapeHTML,
  renderQuizCardView,
  scrollContainerToBottom,
} from "./quizCardRenderer.js";
import { showPopup } from "../uiItems/popupToast.js";

function buildFlowEntries({ modulesByKey, moduleOrder }) {
  const entries = [];

  (moduleOrder || []).forEach((modKey, moduleOrderIdx) => {
    const mod = modulesByKey[modKey];
    if (!mod) return;

    const sections = mod.sections || [];
    const quizCards = mod.quizCards || [];

    sections.forEach((sec, secIdx) => {
      entries.push({
        id: sec.id || `${mod.key}-sec-${secIdx + 1}`,
        type: sec.type || "content",
        stageGroup: "module",
        moduleKey: mod.key,
        moduleOrderIdx,
        totalModules: moduleOrder.length,
        moduleTitle: mod.title,
        sectionIndex: secIdx,
        totalSections: sections.length,
        moduleCardIds: quizCards.map((c) => c.id),
        data: sec,
        camPos: sec.camPos,
        target: sec.target,
      });
    });

    quizCards.forEach((card, cardIdx) => {
      entries.push({
        id: card.id || `${mod.key}-card-${cardIdx + 1}`,
        type: card.type || "quizCard",
        stageGroup: "module",
        moduleKey: mod.key,
        moduleOrderIdx,
        totalModules: moduleOrder.length,
        moduleTitle: mod.title,
        cardIndex: cardIdx,
        totalCards: quizCards.length,
        moduleCardIds: quizCards.map((c) => c.id),
        data: card,
        options: buildCardOptions(card),
        camPos: card.camPos,
        target: card.target,
      });
    });
  });

  return entries;
}

export function createWalkthroughController({
  containerEl,
  titleEl,
  descriptionEl,
  contentSlotEl,
  quizSlotEl,
  backBtnEl,
  nextBtnEl,
  collapseBtnEl,
  statusBadgeEl,
  modulesByKey,
  moduleOrder,
  customStepRenderers = {},
  onStepViewChange,
  onTriggerEvent,
  onClearEventMode,
  onAllModulesComplete,
}) {
  const entries = buildFlowEntries({
    modulesByKey,
    moduleOrder,
  });

  let currentIdx = 0;
  let activeTriggerId = null;
  let isCollapsed = false;

  // Stores answers keyed by card ID: { answered, isCorrect, selectedIndices }
  const cardAnswers = {};

  const toggleBtn =
    collapseBtnEl || containerEl?.querySelector("#walkthrough-collapse-btn");

  function syncCollapseState() {
    if (!containerEl) return;
    containerEl.classList.toggle("is-collapsed", isCollapsed);

    if (!toggleBtn) return;
    const expanded = !isCollapsed;
    toggleBtn.setAttribute("aria-expanded", String(expanded));
    toggleBtn.setAttribute(
      "aria-label",
      expanded ? "Collapse walkthrough box" : "Expand walkthrough box",
    );
    toggleBtn.setAttribute("title", expanded ? "Collapse" : "Expand");

    const chevron = toggleBtn.querySelector(".scene-quiz-collapse-chevron");
    if (chevron) {
      chevron.classList.toggle("is-collapsed", isCollapsed);
    }
  }

  toggleBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    isCollapsed = !isCollapsed;
    syncCollapseState();
    if (!isCollapsed) {
      scrollContainerToBottom(containerEl);
    }
  });

  function scrollToTop() {
    if (!containerEl) return;
    requestAnimationFrame(() => {
      containerEl.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }

  function scrollToBottom() {
    if (!containerEl) return;
    const scrollTarget =
      containerEl.querySelector(".walkthrough-body") || containerEl;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollTarget.scrollTo({
          top: scrollTarget.scrollHeight,
          behavior: "smooth",
        });
      });
    });
  }

  function isSpaceWeatherSection(entry) {
    return (
      Boolean(entry) &&
      entry.moduleKey === "spaceWeather" &&
      entry.type !== "quizCard"
    );
  }

  const badgeEl =
    statusBadgeEl || containerEl?.querySelector("#walkthrough-status-badge");

  function syncQuizStatusBadge(entry) {
    if (!badgeEl) return;

    if (entry.type !== "quizCard") {
      badgeEl.hidden = true;
      badgeEl.style.display = "none";
      badgeEl.textContent = "";
      badgeEl.classList.remove("is-unanswered", "is-passed", "is-retry");
      return;
    }
    if (entry.type === "quizCard") {
      badgeEl.hidden = false;
      badgeEl.style.display = "";
    }

    const card = entry.data;
    const isMultiSelect =
      Array.isArray(card.correctTexts) && card.correctTexts.length > 1;
    const saved = cardAnswers[card.id] || {
      answered: false,
      isCorrect: false,
      selectedIndices: [],
    };

    const label =
      isMultiSelect && !saved.answered
        ? `Select all (${card.correctTexts.length} correct)`
        : saved.answered
          ? saved.isCorrect
            ? "Passed"
            : "Try Again"
          : "Unanswered";

    const statusClass = saved.answered
      ? saved.isCorrect
        ? "is-passed"
        : "is-retry"
      : "is-unanswered";

    badgeEl.style.hidden = false;
    badgeEl.textContent = label;
    badgeEl.classList.remove("is-unanswered", "is-passed", "is-retry");
    badgeEl.classList.add(statusClass);
  }

  function isCurrentEntryNextAllowed(entry) {
    if (!entry) return true;

    if (entry.type === "quizCard" || entry.type === "custom") {
      if (entry.type === "quizCard") {
        const saved = cardAnswers[entry.data.id];
        if (!saved || !saved.answered || !saved.isCorrect) {
          return false;
        }
      }
      const moduleBlock = entries[currentIdx].data.blocker;
      //console.log(JSON.stringify(moduleBlock, null, 4));
      // If this is the last card in a module, require every card in that module to be correct
      if (
        entry.stageGroup === "module" &&
        Array.isArray(entry.moduleCardIds) &&
        entry.moduleCardIds.length > 0 &&
        entry.cardIndex === entry.totalCards - 1
      ) {
        if (moduleBlock === false) {
          return entry.moduleCardIds.every(
            (cardId) => cardAnswers[cardId]?.isCorrect === true,
          );
        } else if (moduleBlock === true) {
          showPopup(
            "You have reached the end of this demo, further content will be delivered later.",
          );
          return false;
        }
      }
    }

    return true;
  }

  function renderContentEntry(entry) {
    if (!contentSlotEl) return;
    const data = entry.data || {};
    const sections = Array.isArray(data.sections)
      ? data.sections
      : [
          {
            id: data.id,
            title: data.title,
            body: data.body || [],
            eventTriggers: data.eventTriggers || [],
          },
        ];

    const sectionsHtml = sections
      .map((sec) => {
        const bodyHtml =
          Array.isArray(sec.body) && sec.body.length > 0
            ? `<ul class="walkthrough-body-list">${sec.body
                .map(
                  (item) =>
                    `<li class="walkthrough-body-item">${escapeHTML(item)}</li>`,
                )
                .join("")}</ul>`
            : "";

        let triggersHtml = "";
        const showTriggers =
          entry.moduleKey !== "spaceWeather" &&
          Array.isArray(sec.eventTriggers) &&
          sec.eventTriggers.length > 0;

        if (showTriggers) {
          const itemsHtml = sec.eventTriggers
            .map((trg) => {
              const isActive = activeTriggerId === trg.id;
              return `
                  <button
                    type="button"
                    class="walkthrough-trigger-btn ${isActive ? "is-active" : ""}"
                    data-trigger-id="${escapeHTML(trg.id)}"
                    data-mode="${escapeHTML(trg.mode)}"
                  >
                    <strong>${escapeHTML(trg.label)}</strong>
                    <span>${escapeHTML(trg.detail)}</span>
                  </button>
                `;
            })
            .join("");

          triggersHtml = `<div class="walkthrough-triggers">${itemsHtml}</div>`;
        }

        return `
          <div class="walkthrough-section-card">
            ${sec.title ? `<div class="walkthrough-section-heading">${escapeHTML(sec.title)}</div>` : ""}
            ${bodyHtml}
            ${triggersHtml}
          </div>
        `;
      })
      .join("");

    contentSlotEl.innerHTML = sectionsHtml;

    contentSlotEl.querySelectorAll("[data-trigger-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trgId = btn.getAttribute("data-trigger-id");
        const mode = btn.getAttribute("data-mode");
        activeTriggerId = trgId;
        render();
        if (typeof onTriggerEvent === "function") {
          onTriggerEvent({ id: trgId, mode });
        }
        scrollContainerToBottom(containerEl);
      });
    });
  }

  function renderQuizCardEntry(entry) {
    if (!quizSlotEl) return;
    const card = entry.data;
    const saved = cardAnswers[card.id] || {
      answered: false,
      isCorrect: false,
      selectedIndices: [],
    };

    const metaLeftText =
      entry.stageGroup === "initialQuiz"
        ? `Initial Check · ${entry.cardIndex + 1}/${entry.totalCards}`
        : `${entry.moduleTitle} · Card ${entry.cardIndex + 1}/${entry.totalCards}`;

    const metaRightText = saved.answered
      ? saved.isCorrect
        ? "Passed"
        : "Try Again"
      : "Unanswered";

    renderQuizCardView({
      hostEl: quizSlotEl,
      scrollBoxEl: containerEl,
      card,
      options: entry.options,
      metaLeftText: "",
      metaRightText: "",
      state: saved,
      onStateChange: (nextState) => {
        cardAnswers[card.id] = nextState;
        if (!nextState.answered) {
          render();
          scrollToBottom();
        }
      },
      onSubmitted: () => {
        render();
        scrollToBottom();
      },
      onRetry: () => {
        render();
        scrollToBottom();
      },
    });
  }

  function renderCustomEntry(entry) {
    const targetSlot = quizSlotEl || contentSlotEl;
    if (!targetSlot) return;
    const renderer =
      customStepRenderers[entry.customType] || customStepRenderers.default;

    if (typeof renderer === "function") {
      renderer({
        slotEl: targetSlot,
        scrollBoxEl: containerEl,
        entry,
        state: cardAnswers[entry.id] || null,
        setState: (nextState) => {
          cardAnswers[entry.id] = nextState;
          render();
        },
      });
    } else {
      targetSlot.innerHTML = `<p class="walkthrough-body-p">Interactive step "${escapeHTML(entry.customType || entry.id)}".</p>`;
    }
  }

  const STEP_RENDERERS = {
    content: renderContentEntry,
    quizCard: renderQuizCardEntry,
    custom: renderCustomEntry,
  };

  function updateHeaderAndNav(entry) {
    if (titleEl) {
      if (entry.stageGroup === "module") {
        titleEl.textContent = `${entry.moduleTitle}`;
      } else {
        titleEl.textContent = entry.headerTitle || entry.data?.title || "";
      }
    }
    syncQuizStatusBadge(entry);

    if (descriptionEl) {
      if (entry.stageGroup === "module") {
        descriptionEl.textContent =
          entry.type === "quizCard"
            ? `Quiz Card ${entry.cardIndex + 1} of ${entry.totalCards}`
            : `Section ${entry.sectionIndex + 1} of ${entry.totalSections}`;
      } else {
        descriptionEl.textContent = entry.headerDescription || "";
      }
    }

    if (backBtnEl) {
      backBtnEl.disabled = currentIdx === 0;
    }

    if (nextBtnEl) {
      const isLast = currentIdx === entries.length - 1;
      const allowed = isCurrentEntryNextAllowed(entry);
      nextBtnEl.disabled = !allowed;
      if (isLast) {
        nextBtnEl.textContent = allowed ? "Complete" : "Answer All Correctly";
      } else if (!allowed) {
        nextBtnEl.textContent = "Answer Correctly to Continue";
      } else {
        nextBtnEl.textContent = "Next";
      }
    }
  }

  function render() {
    const entry = entries[currentIdx];
    if (!entry) return;

    if (containerEl) {
      containerEl.hidden = false;
      containerEl.classList.add("is-open");
    }

    const usesQuizSlot =
      entry.type === "quizCard" ||
      (entry.type === "custom" && Boolean(quizSlotEl));

    if (contentSlotEl) contentSlotEl.hidden = usesQuizSlot;
    if (quizSlotEl) quizSlotEl.hidden = !usesQuizSlot;

    const renderer = STEP_RENDERERS[entry.type] || renderContentEntry;
    renderer(entry);

    updateHeaderAndNav(entry);

    if (typeof onStepViewChange === "function") {
      onStepViewChange({
        entry,
        camPos: entry.camPos,
        target: entry.target,
      });
    }
    const activeRenderedEntry = entries[currentIdx];
    const prevEntry = activeRenderedEntry;

    if (isSpaceWeatherSection(prevEntry) && !isSpaceWeatherSection(entry)) {
      if (typeof onClearEventMode === "function") {
        onClearEventMode();
      }
    }

    if (isSpaceWeatherSection(entry) && entry.data?.mode) {
      if (entry.data.mode === "none") {
        if (typeof onClearEventMode === "function") {
          onClearEventMode();
        }
      } else if (typeof onTriggerEvent === "function") {
        onTriggerEvent({ mode: entry.data.mode });
      }
    }

    syncCollapseState();
  }

  function handleBack() {
    if (currentIdx <= 0) return;
    const leavingEntry = entries[currentIdx];
    activeTriggerId = null;

    currentIdx -= 1;
    render();
    scrollToTop();
  }

  function handleNext() {
    const currentEntry = entries[currentIdx];
    if (!currentEntry) return;

    if (!isCurrentEntryNextAllowed(currentEntry)) {
      updateHeaderAndNav(currentEntry);
      scrollContainerToBottom(containerEl);
      return;
    }

    activeTriggerId = null;
    if (typeof onClearEventMode === "function") {
      onClearEventMode();
    }

    if (currentIdx < entries.length - 1) {
      currentIdx += 1;
      render();
      scrollToTop();
      return;
    }

    if (typeof onAllModulesComplete === "function") {
      onAllModulesComplete();
    }
  }

  backBtnEl?.addEventListener("click", handleBack);
  nextBtnEl?.addEventListener("click", handleNext);

  return {
    start() {
      currentIdx = 0;
      activeTriggerId = null;
      render();
      scrollToTop();
    },
    registerStepRenderer(typeName, fn) {
      if (typeName && typeof fn === "function") {
        STEP_RENDERERS[typeName] = fn;
      }
    },
    getState() {
      return {
        currentIdx,
        totalSteps: entries.length,
        entry: entries[currentIdx] || null,
        isCollapsed,
      };
    },
    getFunction() {
      scrollToBottom();
    },
  };
}
