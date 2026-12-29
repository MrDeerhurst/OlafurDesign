let popupEl = null;
let messageEl = null;
let okBtnEl = null;
let currentOnOk = null;

function ensurePopupElement() {
  if (popupEl && document.body.contains(popupEl)) {
    return popupEl;
  }

  popupEl = document.createElement("div");
  popupEl.id = "walkthrough-popup-toast";
  popupEl.setAttribute("role", "dialog");
  popupEl.setAttribute("aria-live", "polite");

  Object.assign(popupEl.style, {
    position: "fixed",
    right: "1rem",
    bottom: "1rem",
    zIndex: "9999",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    maxWidth: "24rem",
    padding: "0.7rem 0.9rem",
    borderRadius: "0.6rem",
    background: "rgba(15, 23, 42, 0.96)",
    color: "#f8fafc",
    border: "1px solid rgba(56, 189, 248, 0.45)",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)",
    fontSize: "0.84rem",
    lineHeight: "1.45",
    opacity: "0",
    transform: "translateY(8px)",
    pointerEvents: "none",
    transition: "opacity 180ms ease, transform 180ms ease",
  });

  messageEl = document.createElement("span");
  messageEl.className = "walkthrough-popup-message";

  okBtnEl = document.createElement("button");
  okBtnEl.type = "button";
  okBtnEl.className = "walkthrough-popup-ok-btn";
  okBtnEl.textContent = "OK";

  Object.assign(okBtnEl.style, {
    flexShrink: "0",
    padding: "0.3rem 0.7rem",
    borderRadius: "0.4rem",
    border: "1px solid rgba(56, 189, 248, 0.6)",
    background: "rgba(56, 189, 248, 0.18)",
    color: "#f8fafc",
    fontSize: "0.78rem",
    fontWeight: "600",
    cursor: "pointer",
  });

  okBtnEl.addEventListener("click", (e) => {
    e.stopPropagation();
    const callback = currentOnOk;
    hidePopup();
    if (typeof callback === "function") {
      callback();
    }
  });

  popupEl.appendChild(messageEl);
  popupEl.appendChild(okBtnEl);
  document.body.appendChild(popupEl);

  return popupEl;
}

export function hidePopup() {
  currentOnOk = null;
  if (!popupEl) return;

  popupEl.style.opacity = "0";
  popupEl.style.transform = "translateY(8px)";
  popupEl.style.pointerEvents = "none";
}

export function showPopup(message, { onOk } = {}) {
  if (!message) return;

  const el = ensurePopupElement();
  currentOnOk = typeof onOk === "function" ? onOk : null;
  messageEl.textContent = message;

  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateY(0)";
    el.style.pointerEvents = "auto";
  });
}
