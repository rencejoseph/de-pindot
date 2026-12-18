# de-pindot design system

How the interface is styled, so new screens look like the rest of the app and work in both themes without extra CSS. The source of truth is the token block at the top of `src/input.css` and `theme.extend` in `tailwind.config.js`; this page explains when to use what.

## Principles

- **One accent, calm neutrals.** Zinc greys for everything structural; the accent colour (emerald by default) marks headings, the main action, progress and correct answers. Amber is only for celebrations and warnings, rose only for errors.
- **Tokens, not palette colours.** Write `text-muted`, never `text-zinc-400`. A token has a value for each theme, so a component needs no `.light-mode` override. `tests/unit/design-tokens.test.js` fails if a palette class (`zinc-`, `emerald-`, `rose-`…) appears in the markup or scripts.
- **AA contrast in both themes.** Every text token passes WCAG AA on the surfaces it is used on; `tests/e2e/accessibility.spec.js` checks every screen in both themes.
- **Motion that explains, never decorates.** Short, eased, interruptible, and off under `prefers-reduced-motion`.

## Themes

Dark is the CSS default; `body.light-mode` swaps the token values. On a first visit the app follows the system setting (`prefers-color-scheme`) and keeps following it until the user picks a theme with the header's sun/moon button, which is then saved as `de-pindot-theme`. The 404 page does the same in `public/not-found.js`.

The accent is chosen per theme in Settings (`body[data-accent]`): `emerald` (default in both themes), `sunflower`, `blue` or `violet`. Each has a dark-theme and a light-theme value tuned for AA. The old name `teal` is read as `emerald`.

Under `prefers-contrast: more` the line tokens get darker (or lighter) and muted text gets stronger, so every outline and label stands out without per-component rules.

## Colour tokens

| Tailwind class | CSS variable | Dark | Light | Use for |
|---|---|---|---|---|
| `bg-canvas` | `--color-canvas` | `#18181b` | `#f4f4f5` | The page |
| `bg-surface` | `--color-surface` | zinc-800 at 50% | `#fff` | Panels, the typing box |
| `bg-surface-raised` | `--color-surface-raised` | `#27272a` | `#fff` | Menus, dialogs, the tour card |
| `bg-surface-sunken` | `--color-surface-sunken` | zinc-900 at 30% | `#fafafa` | Cards and stat tiles inside a panel |
| `bg-surface-hover` | `--color-surface-hover` | `#3f3f46` | `#f4f4f5` | Menu and settings rows under the pointer |
| `bg-field` | `--color-field` | `#18181b` | `#fff` | Inputs and selects (use `.field`) |
| `border-line` | `--color-line` | `#3f3f46` | `#d4d4d8` | Panel, menu and dialog borders, dividers |
| `border-line-subtle` | `--color-line-subtle` | zinc-700 at 70% | `#d4d4d8` | Card and tile borders |
| `border-line-strong` | `--color-line-strong` | `#52525b` | `#d4d4d8` | Inputs, secondary buttons |
| `text-fg` | `--color-fg` | `#f4f4f5` | `#18181b` | Main text |
| `text-fg-soft` | `--color-fg-soft` | `#d4d4d8` | `#3f3f46` | Body copy in dialogs and notes |
| `text-muted` | `--color-muted` | `#a1a1aa` | `#52525b` | Labels, descriptions, status lines |
| `text-faint` | `--color-faint` | `#71717a` | `#71717a` | Words not typed yet; decorative only (below AA for body text) |
| `text-danger` | `--color-danger` | `#fb7185` | `#be123c` | Error text, destructive buttons |
| `text-accent`, `bg-accent` | `--app-accent` | per accent | per accent | Headings, primary buttons, progress |
| `text-accent-hover` | `--app-accent-hover` | | | Hover state of accent things, the chart's peak |
| `bg-accent-soft` | `--app-accent-soft` | | | Selected and hovered icon buttons, highlights |
| `ring-accent-ring` | `--app-accent-ring` | | | Focus rings |
| `text-accent-on` | `--app-on-accent` | `#09090b` | `#fff` | Text on an accent background |

Also in the CSS only: `--color-icon` (icon-only buttons), `--color-surface-solid` (the surface as one opaque colour, for fades and chart outlines), `--color-danger-line`/`-soft`, `--color-warning`/`-line`/`-soft`, `--color-highlight` (stars and badges), `--shadow-overlay`, `--shadow-lift`, and `--typed-correct`.

Tokens hold whole colours, so opacity modifiers (`bg-accent/20`) don't work on them; use `color-mix()` in CSS when a tint is needed, as `.callout` does. SVG charts read tokens with `themeColor("--color-muted")` in `app.js`.

A few self-contained widgets keep their own colours in `src/input.css` because no token fits: the language switch, the keyboard tester's keys and heat map, the dictation picture tiles, confetti and the new-best badge.

## Shape, type and motion

| Token | Value | Use for |
|---|---|---|
| `rounded-control` | 0.375rem | Buttons, inputs, menu rows |
| `rounded-tile` | 0.5rem | Menus, stat tiles, notices, the controls bar |
| `rounded-card` | 0.75rem | Panels, cards, dialogs, the typing box |
| `rounded-full` | | Pills, chips, the language switch, dots |
| `duration-fast` / `-base` / `-slow` | 150 / 200 / 300 ms | Hover colour, entrances, bigger moves |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Almost everything |
| `ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Celebrations only (new best, right answer, stars) |

Headings have one class per level, so sizes don't drift:

| Class | Size | Use for |
|---|---|---|
| `.heading-page` | 1.5rem bold, accent | The title of a panel (Study, Progress, Dictation…) |
| `.heading-dialog` | 1.25rem bold, accent | Dialog titles and the results title |
| `.heading-section` | 1.125rem semibold | A section inside a panel |
| `.heading-small` | 1rem semibold | Small sections, the Settings title |

The interface font is the system sans-serif stack; the typing area uses the font chosen in Settings (monospace by default).

## Components

All in `@layer components` in `src/input.css`, so a utility on the same element (`mt-3`, `w-full`, `hidden`, `px-3`) still wins.

### Buttons

| Class | Looks like | Use when |
|---|---|---|
| `btn btn-primary` | Accent fill, bold | The one main action on a screen (Start, Save, Try again) |
| `btn btn-secondary` | Outline, accent border on hover | Other actions (Cancel, Add, Show guide) |
| `btn btn-danger` | Red text, red tint on hover | Delete and clear; ask for confirmation first |
| `btn-icon` | Square 40 px, icon only | Close buttons, record/play, header buttons; needs an `aria-label` |

- Buttons are 40 px tall, and 44 px on touch screens (`pointer: coarse`).
- Disabled buttons fade to 40% and show a not-allowed cursor.
- `btn-icon` turns accent-soft when hovered, and stays that way with `.is-active` or `aria-expanded="true"` (the Study and Settings buttons while their screen or menu is open).
- Keyboard focus shows a 2 px ring in `--app-accent-ring`; a tap or click shows none.
- Close buttons in panels and dialogs add `panel-close`, which pulls them into the corner.

### Containers

| Class | Use for |
|---|---|
| `.panel` | A screen's box (results, Progress, Study, the study tools, the keyboard tester); add the padding (`p-5 sm:p-8`) |
| `.card` | A list item or choice inside a panel (a dictation set, a Recall topic) |
| `rounded-tile border border-line-subtle bg-surface-sunken` | A stat tile or chart frame |
| `.menu` and `.menu-row` | A dropdown menu and its rows |
| `.dialog` | A `<dialog>` (custom content, Privacy) |
| `.callout` | An accent-tinted note (the typing tip) |
| `.notice` | A warning (no voice for a language, key chatter) |
| `.field` | Text inputs, selects and text areas |

### Do and don't

| Do | Don't |
|---|---|
| `class="text-muted"` | `class="text-zinc-400"` plus a `.light-mode … { color: #52525b }` rule |
| `btn btn-primary` | Rebuild a primary button from `bg-… px-4 py-2 font-bold …` |
| A state class (`.is-correct`, `.is-active`) that CSS styles | Toggling colour classes from JavaScript, or tests that look for colour classes |
| One heading class per level | Picking `text-xl`/`text-2xl` by eye |
| `var(--color-line)` in custom CSS | A hex value that only fits one theme |
| Hover styles inside `@media (hover: hover)` | Hover styles that stick after a tap on a phone |

## Adding something new

1. Build it from the components and token classes above. If it needs a colour that no token covers, add a token to both theme blocks in `src/input.css`, map it in `tailwind.config.js` if markup needs it, and add a row to the table here.
2. Write new custom CSS against `var(--…)` tokens, not hex values, and avoid ID selectors and `!important` unless they override a Tailwind utility on purpose.
3. Run `npm run build`, then `npm test`: the unit tests catch palette classes and missing tokens, and the accessibility tests check contrast in both themes.
