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
    showAccount();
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

  // Identity demo: invented accounts, nothing leaves the browser.
  const words = {
    de: {
      status: "Konto",
      signIn: "Letzte Anmeldung",
      cases: "Offene Fälle",
      detections: "Erkennungen",
      reasons: "Risikofaktoren",
      risk: "Risiko",
      phrase: "MFA ANFORDERN",
      label: "Zum Bestätigen MFA ANFORDERN eingeben",
      wrong: "Bitte genau MFA ANFORDERN eingeben.",
      sent: "Anfrage übermittelt. Ob sie bestätigt wurde, zeigt erst das Ergebnis des Workflows.",
      refused: "Abgelehnt: Das Konto ist deaktiviert. Es wurde keine Anfrage gesendet.",
    },
    en: {
      status: "Account",
      signIn: "Last sign-in",
      cases: "Open cases",
      detections: "Detections",
      reasons: "Risk factors",
      risk: "Risk",
      phrase: "REQUEST MFA",
      label: "Type REQUEST MFA to confirm",
      wrong: "Please type exactly REQUEST MFA.",
      sent: "Request submitted. Only the workflow result will show whether it was approved.",
      refused: "Rejected: the account is disabled. No request was sent.",
    },
  };
  const accounts = [
    {
      name: "Mara Weber",
      active: true,
      de: { risk: "Hoch", status: "Aktiv", signIn: "Heute, 08:52 Uhr", reasons: "Ungewöhnlicher Anmeldeort, schwaches Passwort" },
      en: { risk: "High", status: "Active", signIn: "Today, 08:52", reasons: "Unusual sign-in location, weak password" },
      cases: 1,
      detections: 3,
    },
    {
      name: "Jonas Albrecht",
      active: true,
      de: { risk: "Niedrig", status: "Aktiv", signIn: "Gestern, 17:20 Uhr", reasons: "Keine" },
      en: { risk: "Low", status: "Active", signIn: "Yesterday, 17:20", reasons: "None" },
      cases: 0,
      detections: 0,
    },
    {
      name: "Aylin Demir",
      active: false,
      de: { risk: "Mittel", status: "Deaktiviert", signIn: "Vor 41 Tagen", reasons: "Konto noch in Admin-Gruppe" },
      en: { risk: "Medium", status: "Disabled", signIn: "41 days ago", reasons: "Account still in admin group" },
      cases: 0,
      detections: 1,
    },
  ];
  const people = document.getElementById("people");
  const profile = document.getElementById("profile");
  const form = document.getElementById("mfa");
  const input = document.getElementById("confirm");
  const label = document.getElementById("confirm-label");
  const result = document.getElementById("mfa-result");
  let selected = accounts[0];

  function row(term, value) {
    const wrapper = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = term;
    dd.textContent = String(value);
    wrapper.append(dt, dd);
    return wrapper;
  }

  function showAccount() {
    if (!profile) return;
    const language = document.documentElement.lang === "en" ? "en" : "de";
    const text = words[language];
    const details = selected[language];
    [...people.children].forEach((button, index) =>
      button.setAttribute("aria-pressed", String(accounts[index] === selected)),
    );
    const list = document.createElement("dl");
    list.append(
      row(text.risk, details.risk),
      row(text.reasons, details.reasons),
      row(text.status, details.status),
      row(text.signIn, details.signIn),
      row(text.cases, selected.cases),
      row(text.detections, selected.detections),
    );
    profile.replaceChildren(list);
    label.textContent = text.label;
    input.value = "";
    result.textContent = "";
  }

  accounts.forEach((account) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = account.name;
    button.addEventListener("click", () => {
      selected = account;
      showAccount();
    });
    people?.append(button);
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = words[document.documentElement.lang === "en" ? "en" : "de"];
    if (input.value.trim().toUpperCase() !== text.phrase) {
      result.textContent = text.wrong;
      input.focus();
      return;
    }
    result.textContent = selected.active ? text.sent : text.refused;
    input.value = "";
  });

  let saved = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Start in German when storage is blocked.
  }
  setLanguage(saved === "en" ? "en" : "de", false);
})();
