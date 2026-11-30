// An external file because the CSP blocks inline scripts; it applies the saved light theme.
try {
  if (localStorage.getItem("de-pindot-theme") === "light") document.body.classList.add("light-mode");
} catch {
  // Site data is blocked: keep the dark default.
}
