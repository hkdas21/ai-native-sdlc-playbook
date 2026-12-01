# Page contract

How every page in `site/` is built. Follow it when you add or change a page, so the site stays consistent.

## Build markers

`scripts/build.sh` copies `site/` to `public/` and replaces, in every `.html`, `.css` and `.js` file:

| Marker | Replaced with |
|---|---|
| `{{BP}}` | The base path, for example `/ai-native-sdlc-playbook`, or nothing for a custom domain |
| `{{REPO_URL}}` | The repository URL |
| `<!-- @site-head -->` | `site/_partials/head.html`: charset, viewport, favicon, fonts, shared CSS |
| `<!-- @site-header -->` | `site/_partials/header.html` |
| `<!-- @site-footer -->` | `site/_partials/footer.html` |

Links between pages always start with `{{BP}}/`, for example `{{BP}}/build/#play-6`. The gate fails a link without it.

## Every page

- Keep the shell: `<!-- @site-head -->`, a `<title>` and description, `<nav data-pb-stagenav>`, the hero (`data-pb-crumbs`, kicker, one `<h1>`, lead, `data-pb-loop`), the source line, `data-pb-pager` and the `playbook.js` script tag.
- Content goes between `<!-- PAGE CONTENT START -->` and `<!-- PAGE CONTENT END -->`.
- Use the classes in `assets/playbook.css`. Page-only styles go in one `<style>` block in the head, prefixed with the page slug (`.tk-` on Toolkit, `.rm-` on Roadmap). Page-only JavaScript goes in one inline `<script>` after `playbook.js`. No external libraries.
- New pages are added to `PAGES` in `assets/playbook.js` so they appear in the navigation and the pager.

## Visual language

Use the colors the same way everywhere.

| Class | Color | Means |
|---|---|---|
| `.pb-chip.human` | Blue | A person decides, corrects or approves |
| `.pb-chip.agent` | Purple | Copilot or another agent does the work |
| `.pb-chip.gate` | Yellow | A gate, check, hook, ruleset or environment |
| `.pb-file` | Green, monospace | A committed artifact: `intent.md`, `spec.md`, `plan.md`, a pull request |
| `.pb-chip.old` | Grey | The traditional way |

Primary actions use `.pb-btn.primary` (GitHub green). The brand accent is Copilot purple.

## A stage page

1. **Hero** with the play index (`.pb-index`).
2. **The shift**: `.pb-shift`, traditional against AI-native on GitHub.
3. **Who does what**: four role cards.
4. **One section per play** (`id="play-N"`), with a `.pb-play` card that holds:
   - a **walk-through**: `.pb-run[data-pb-steps]` with `data-lanes` (JSON: `[["People","human"],["Copilot","agent"],["GitHub","file"]]`), and one `li.pb-step` per step with `data-lane` (the active lane), `data-tok` (JSON list of `[label, lane, kind]`: every artifact visible at that step) and an optional `data-cap` note. Tokens keep their identity by label, so an artifact that changes lane slides across.
   - **six tabs** (`data-pb-tabs`): What changes, Getting started, How to run it, What it looks like, Governance, How to measure it.
5. **What it hands on**: the artifact and the trigger for the next stage.
6. **Key takeaways**: 3 to 5 bullets.

## Motion

- Things slide or draw in once; artifacts travel between lanes; steps light up. The only looping motion is the ring in the hero.
- Use `.pb-reveal` (with `.d1` to `.d4` for delays) for scroll-in, and listen for `pb:step` to drive a step-through.
- Everything must make sense with no animation. `PB.reduced` is true when the reader prefers reduced motion, and the CSS shortens animations.
- Keyboard: tabs use arrow keys, Home and End; step-throughs use the arrow keys and Prev, Play and Next.

## Writing

- For engineering leaders and their teams. Plain words, short sentences, lists over prose. Define jargon once.
- No em dashes (the gate fails), no hype, no invented numbers or features. Name the product as GitHub documents it, and mark preview features.
- Examples use Contoso and are labelled illustrative.
