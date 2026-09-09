(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const header = document.getElementById("header");
  const navbar = document.getElementById("navbar");
  const menuButton = document.getElementById("menu-btn");
  const languageButtons = document.querySelectorAll("[data-language]");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sections = navLinks
    .map((link) => ({
      link,
      section: document.getElementById(link.hash.slice(1)),
    }))
    .filter((item) => item.section);
  const year = document.getElementById("year");
  const languageStorageKey = "portfolio-language";
  let scrollFramePending = false;
  let viewportWidth = window.innerWidth;

  if (year) year.textContent = String(new Date().getFullYear());

  // Translate text leaves so surrounding icons and layout stay intact.
  const translatedText = [...document.querySelectorAll("[data-en]")].map(
    (element) => ({
      element,
      de: element.textContent,
      en: element.dataset.en,
    }),
  );
  const translatedLabels = [
    ...document.querySelectorAll("[data-label-en]"),
  ].map((element) => ({
    element,
    de: element.getAttribute("aria-label"),
    en: element.dataset.labelEn,
  }));
  const translatedImages = [...document.querySelectorAll("[data-alt-en]")].map(
    (element) => ({
      element,
      de: element.getAttribute("alt") || "",
      en: element.dataset.altEn,
    }),
  );

  function setLanguage(language) {
    const selectedLanguage = language === "en" ? "en" : "de";
    translatedText.forEach((item) => {
      item.element.textContent = item[selectedLanguage];
    });
    translatedLabels.forEach((item) => {
      const label = item[selectedLanguage];
      if (label === null) item.element.removeAttribute("aria-label");
      else item.element.setAttribute("aria-label", label);
    });
    translatedImages.forEach((item) => {
      item.element.setAttribute("alt", item[selectedLanguage]);
    });
    document.documentElement.lang = selectedLanguage;
    languageButtons.forEach((button) => {
      const active = button.dataset.language === selectedLanguage;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("active", active);
    });
    try {
      localStorage.setItem(languageStorageKey, selectedLanguage);
    } catch {
      // Language switching also works when browser storage is unavailable.
    }
    requestScrollUpdate();
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () =>
      setLanguage(button.dataset.language),
    );
  });

  function setMenuOpen(open, restoreFocus = false) {
    if (!menuButton || !navbar) return;
    menuButton.classList.toggle("active", open);
    menuButton.setAttribute("aria-expanded", String(open));
    navbar.classList.toggle("active", open);
    if (open) navbar.querySelector("a[href]")?.focus({ preventScroll: true });
    if (restoreFocus) menuButton.focus();
  }

  if (menuButton && navbar) {
    menuButton.addEventListener("click", () => {
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });
    navbar.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (
        !navbar.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("focusin", (event) => {
      if (
        !navbar.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuButton.getAttribute("aria-expanded") === "true"
      ) {
        event.preventDefault();
        setMenuOpen(false, true);
      }
    });
  }

  function updateScrollState() {
    scrollFramePending = false;
    const scrollY = window.scrollY;
    if (header) header.classList.toggle("scrolled", scrollY > 24);
    if (!sections.length) return;

    const topOffset = (header ? header.getBoundingClientRect().height : 0) + 32;
    const scrollPadding =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    let currentSection = sections[0].section;
    sections.forEach(({ section }) => {
      const scrollMargin =
        parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const activationOffset = Math.max(
        topOffset,
        scrollPadding + scrollMargin + 2,
      );
      if (section.getBoundingClientRect().top <= activationOffset)
        currentSection = section;
    });
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0 && scrollY >= maxScroll - 2) {
      currentSection = sections[sections.length - 1].section;
    }
    sections.forEach(({ link, section }) => {
      const active = section === currentSection;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function requestScrollUpdate() {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth !== viewportWidth) {
        viewportWidth = window.innerWidth;
        setMenuOpen(false);
      }
      requestScrollUpdate();
    },
    { passive: true },
  );
  window.addEventListener("load", requestScrollUpdate);
  document.querySelectorAll("details").forEach((details) => {
    details.addEventListener("toggle", requestScrollUpdate);
  });

  let initialLanguage = "de";
  try {
    initialLanguage = localStorage.getItem(languageStorageKey) || "de";
  } catch {
    // Keep the initial German version if storage is blocked.
  }
  setLanguage(initialLanguage);
})();
