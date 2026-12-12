# Agents Guide (Quisharoo/colmquish)

This is my personal website. Use this guide to add features while keeping the same stack, look, and patterns.

## Where changes belong

- The terminal lives in `assets/js/terminal.js`. Update the command and its search keywords together.
- Project links also appear in `README.md`. Keep both destinations in sync.
- External links use `target="_blank" rel="noopener"`.
- Themes live in `assets/css/styles.css`. Check midnight and contrast on desktop and a phone-sized viewport.
- The [README](README.md) has the local preview and keyboard smoke test. Also check Tab completion and Ctrl+L.

## Git Workflow
- Branch from `main`; small, focused PRs.
- Fast-forward merges only; open a PR for all changes.
- Commit style: `feat:`, `fix:`, `docs:` etc.; write clear messages.
- Before opening PR: preview locally, test dark mode + mobile, verify keyboard shortcuts still work.

## Coding Conventions
- Keep it simple (HTML/CSS/vanilla JS). Avoid adding frameworks or build tooling.
- Reuse existing CSS tokens and classes; match spacing, sizes, and icon style.
- Put images in `assets/images/`; follow `assets/images/README.md` for required icons (`favicon.png`, `apple-touch-icon.png`, `card.jpg`).
- Keep Markdown concise; prefer lists; maintain consistent tone.
