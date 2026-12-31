(() => {
  "use strict";

  const storageKey = "portfolio-language";
  const languageButtons = document.querySelectorAll("[data-language]");
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Remember the German originals; the English versions live in data attributes.
  const texts = [...document.querySelectorAll("[data-en]")].map((element) => ({
    de: element.textContent,
    en: element.dataset.en,
    set: (value) => (element.textContent = value),
  }));
  const attributes = [
    ["data-label-en", "aria-label"],
    ["data-alt-en", "alt"],
    ["data-href-en", "href"],
  ].flatMap(([source, target]) =>
    [...document.querySelectorAll(`[${source}]`)].map((element) => ({
      de: element.getAttribute(target),
      en: element.getAttribute(source),
      set: (value) => element.setAttribute(target, value),
    })),
  );

  function setLanguage(language, remember) {
    [...texts, ...attributes].forEach((item) => item.set(item[language]));
    document.documentElement.lang = language;
    languageButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.language === language),
      );
    });
    if (!remember) return;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // Switching still works when browser storage is unavailable.
    }
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () =>
      setLanguage(button.dataset.language, true),
    );
  });

  // Agent demo: all steps are visible by default and can be replayed.
  const steps = [...document.querySelectorAll("#agent-steps li")];
  const play = document.getElementById("agent-play");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  play?.addEventListener("click", () => {
    if (calm.matches) return;
    play.disabled = true;
    steps.forEach((step) => step.classList.add("waiting"));
    steps.forEach((step, index) =>
      setTimeout(
        () => {
          step.classList.remove("waiting");
          if (index === steps.length - 1) play.disabled = false;
        },
        500 + index * 900,
      ),
    );
  });

  let saved = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Start in German when storage is blocked.
  }
  setLanguage(saved === "en" ? "en" : "de", false);
})();
