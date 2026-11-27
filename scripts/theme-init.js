/* Initialize theme before first paint without inline scripts (CSP strict).
 * Defaults to canonical Tase dark graphite unless the user explicitly chose light.
 */
(function () {
  var saved = null;
  try {
    saved = window.localStorage.getItem("tase-theme");
  } catch (_) {}
  var theme = saved === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
})();
