// Progressive enhancement for the theme toggle button(s) rendered by
// src/components/ThemeToggle.astro. External file (not inline) for the
// same CSP reason as theme-init.js.
(function () {
  var STORAGE_KEY = "caud-theme";

  function applyTheme(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch (err) {
      // ignore storage failures (private mode, quota, etc.)
    }
    document
      .querySelectorAll("[data-theme-toggle]")
      .forEach(function (button) {
        button.setAttribute("aria-pressed", String(isDark));
      });
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;
    var button = target.closest("[data-theme-toggle]");
    if (!button) return;
    var isDark = !document.documentElement.classList.contains("dark");
    applyTheme(isDark);
  });
})();
