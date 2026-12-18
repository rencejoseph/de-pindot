/** @type {import('tailwindcss').Config} */
module.exports = {
  // On phones, a tapped element keeps its :hover style until something else is
  // tapped. Only apply hover: utilities on devices that can actually hover.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ["./public/index.html", "./public/404.html", "./public/app.js", "./public/dictation.js", "./public/recall.js"],
  safelist: ["font-mono", "font-sans", "font-serif"],
  theme: {
    extend: {
      // Design tokens. The values are CSS custom properties set on <body> in
      // src/input.css (dark by default, body.light-mode for light, and
      // data-accent for the accent colour), so one class works in every
      // theme and no light-mode override is needed. See DESIGN.md.
      // Tokens hold whole colours, so opacity modifiers (bg-accent/20) do
      // not apply to them.
      colors: {
        canvas: "var(--color-canvas)",
        surface: {
          DEFAULT: "var(--color-surface)",
          raised: "var(--color-surface-raised)",
          sunken: "var(--color-surface-sunken)",
          hover: "var(--color-surface-hover)",
        },
        field: "var(--color-field)",
        line: {
          DEFAULT: "var(--color-line)",
          subtle: "var(--color-line-subtle)",
          strong: "var(--color-line-strong)",
        },
        fg: {
          DEFAULT: "var(--color-fg)",
          soft: "var(--color-fg-soft)",
        },
        muted: "var(--color-muted)",
        faint: "var(--color-faint)",
        danger: "var(--color-danger)",
        accent: {
          DEFAULT: "var(--app-accent)",
          hover: "var(--app-accent-hover)",
          soft: "var(--app-accent-soft)",
          ring: "var(--app-accent-ring)",
          on: "var(--app-on-accent)",
        },
      },
      borderRadius: {
        control: "0.375rem", // buttons, inputs, menu rows
        tile: "0.5rem", // small boxes inside a panel (stats, notices)
        card: "0.75rem", // panels, cards, dialogs
      },
      transitionDuration: {
        fast: "150ms",
        base: "200ms",
        slow: "300ms",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.2, 0, 0, 1)",
        bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};
