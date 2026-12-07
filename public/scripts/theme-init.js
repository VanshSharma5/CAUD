// Runs before paint (loaded with a blocking <script src> in BaseLayout's
// <head>, not deferred) to avoid a flash of the wrong theme. Deliberately a
// static file, not an inline <script>, so CSP's script-src can stay
// 'self'-only with no nonce/hash bookkeeping — see src/lib/security/headers.ts.
(function () {
  var STORAGE_KEY = "caud-theme"; // must match src/config/theme.ts storageKey
  try {
    var stored = window.localStorage.getItem(STORAGE_KEY);
    var prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored ? stored === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", isDark);
  } catch (err) {
    // localStorage can throw in some privacy modes; fall back to light.
  }
})();
