"use strict";

const root = document.documentElement;
const body = document.body;

function getSavedValue(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function saveValue(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The page can still switch themes and languages when storage is unavailable.
  }
}

const storedLanguage = getSavedValue("site-language", "ar");
const storedTheme = getSavedValue("site-theme", "light");

function setLanguage(language) {
  const isEnglish = language === "en";

  root.lang = isEnglish ? "en" : "ar";
  root.dir = isEnglish ? "ltr" : "rtl";
  body.classList.toggle("lang-en", isEnglish);

  document.querySelectorAll("[data-ar][data-en]").forEach((element) => {
    const value = isEnglish ? element.dataset.en : element.dataset.ar;

    if (element.classList.contains("button")) {
      const icon = element.querySelector(":scope > span");
      element.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.remove();
      });
      element.insertAdjacentText("afterbegin", value);
      if (icon) element.append(icon);
    } else {
      element.innerHTML = value;
    }
  });

  document.querySelectorAll("[data-ar-alt][data-en-alt]").forEach((element) => {
    element.alt = isEnglish ? element.dataset.enAlt : element.dataset.arAlt;
  });

  document.querySelectorAll(".lang-toggle").forEach((button) => {
    button.textContent = "EN";
    button.setAttribute(
      "aria-label",
      isEnglish ? "Switch to Arabic" : "Switch to English"
    );
  });

  document.querySelectorAll(".menu-toggle").forEach((button) => {
    button.setAttribute(
      "aria-label",
      isEnglish ? "Open menu" : "فتح القائمة"
    );
  });

  saveValue("site-language", language);
  document.title = isEnglish
    ? "Dr. Mohamed Elwasify | Mental Wellbeing"
    : "د. محمد الوصيفي | مساحة للصحة النفسية";
}

function setTheme(theme) {
  const isDark = theme === "dark";
  body.classList.toggle("dark", isDark);

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    const icon = button.querySelector(".theme-icon");
    if (icon) icon.textContent = isDark ? "☀" : "☾";
    button.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Toggle dark mode"
    );
  });

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", isDark ? "#172721" : "#f5f7f3");

  saveValue("site-theme", theme);
}

document.addEventListener("DOMContentLoaded", () => {
  setLanguage(storedLanguage === "en" ? "en" : "ar");
  setTheme(storedTheme === "dark" ? "dark" : "light");

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll(".lang-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      setLanguage(root.lang === "en" ? "ar" : "en");
    });
  });

  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(body.classList.contains("dark") ? "light" : "dark");
    });
  });

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.textContent = isOpen ? "×" : "☰";
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "☰";
      });
    });

    document.addEventListener("click", (event) => {
      if (
        navigation.classList.contains("open") &&
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "☰";
      }
    });
  }

  document.querySelectorAll(".faq-list details").forEach((detail) => {
    detail.addEventListener("toggle", () => {
      if (!detail.open) return;

      document.querySelectorAll(".faq-list details").forEach((other) => {
        if (other !== detail) other.open = false;
      });
    });
  });

  const toast = document.querySelector(".toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.addEventListener("click", () => {
      showToast(
        root.lang === "en"
          ? "Opening an official external resource..."
          : "جارٍ فتح مورد خارجي رسمي..."
      );
    });
  });
});