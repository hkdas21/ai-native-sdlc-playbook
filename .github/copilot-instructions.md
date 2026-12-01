# AI-native SDLC Playbook for GitHub: instructions for Copilot

This repository is a static website. There is no framework and no package build: plain HTML, CSS and JavaScript in `site/`, assembled by `scripts/build.sh`.

## Commands

- Build: `bash scripts/build.sh` (writes `public/`).
- Check: `bash scripts/check-site.sh`. Healthy output ends with `GATE: PASS` and `0 problem(s)`.
- Browser check, after layout or script changes: `bash scripts/check-site.sh --browser` (needs `npm install` and `npx playwright install chromium`).

A task is done only when the check passes.

## Rules

- Follow `docs/page-contract.md` for page structure, the color meanings and the writing rules.
- Internal links start with `{{BP}}/`. Never hard-code the repository name.
- Shared components live in `site/assets/playbook.css` and `playbook.js`. Page-only styles and scripts stay inside the page and use the page prefix.
- Keep every interaction usable with the keyboard and with reduced motion.
- Do not add external scripts, trackers or libraries.
- Do not use em dashes. Do not invent numbers, product names or features; cite the documentation in the pull request.
