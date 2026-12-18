// An external file because the CSP blocks inline scripts. It applies the
// theme the user picked in the app or, if none, the system's light or dark
// setting, like the app does.
let theme = null;
try {
  theme = localStorage.getItem("de-pindot-theme");
} catch {
  // Site data is blocked: follow the system.
}
if (theme ? theme === "light" : window.matchMedia("(prefers-color-scheme: light)").matches) {
  document.body.classList.add("light-mode");
}
