# The AI-native SDLC Playbook for GitHub

An interactive, animated walk through an AI-native software development lifecycle on **GitHub and Azure**: six stages, eighteen plays, and the gates that keep people in charge of what ships.

It follows the structure of Anthropic's [AI-native SDLC playbook](https://academy.claude.com/courses/ai-native-sdlc-playbook) and maps every idea to GitHub Copilot, GitHub Actions, rulesets, environments, GitHub Agentic Workflows, Spec Kit and Azure SRE Agent.

## What is in the site

| Page | What it shows |
|---|---|
| Overview | A one-minute animated tour, a side-by-side race (traditional vs AI-native), the bottleneck, the line becoming a loop, GitHub's Define / Deliver / Detect frame, and the gates that stay human |
| Stage 1 to 6 | One page per stage: the shift, who does what, every play with a step-through walk-through and six tabs (what changes, getting started, how to run it, what it looks like, governance, how to measure it), and the hand-off to the next stage |
| Toolkit | Twenty building blocks, a starter repository you can explore file by file, a "where does this rule go?" helper, enterprise controls, the Claude Code to GitHub mapping and a glossary |
| Roadmap | Every play by stage, a dependency graph, the first plays to pick, five levels of autonomy with a 90-day plan, roles, measures, a 14-lesson course outline and official resources |

No frameworks and no build dependencies: plain HTML, CSS and JavaScript, with a small build step that inserts the shared header and footer and the base path.

## Publish it on GitHub Pages

1. Create a repository (for example `ai-native-sdlc-playbook`) and push this folder to `main`.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The **Deploy to GitHub Pages** workflow runs on every push to `main`. It checks the site, builds it with the right base path and deploys it. The URL appears on the workflow run and under Settings > Pages.

The base path comes from `actions/configure-pages`, so the site works under any repository name, as a user site, or on a custom domain without changes.

## Work on it locally

```bash
bash scripts/build.sh                               # build into public/ (base path empty)
python3 -m http.server 8888 --directory public      # preview at http://localhost:8888/
bash scripts/check-site.sh                          # the quality gate: links, anchors, titles, tabs, data
npm install && npx playwright install chromium      # once, for the browser test
bash scripts/check-site.sh --browser                # also loads every page on desktop and phone
```

`check-site.sh` builds with the base path `/<folder name>` by default. Set `BASE_PATH` to test another one.

## Layout

| Path | What it is |
|---|---|
| `site/` | The pages, one folder per page. Copied to `public/` by the build. |
| `site/assets/playbook.css`, `playbook.js` | Shared components: stage navigation, the six-stage loop, tabs, step-throughs with swimlanes, code panels, pager |
| `site/assets/site.css`, `site/_partials/` | The GitHub-style header, footer and shared `<head>` |
| `docs/page-contract.md` | How every page is built: sections, visual language, motion and writing rules |
| `plans/` | The intent and plan for this site |
| `scripts/` | Build, quality gate and browser test |
| `.github/` | Deployment and pull request workflows, issue form and Copilot instructions for contributors |

## Content and accuracy

The content reflects public GitHub and Microsoft documentation as of December 2026. Several capabilities are in public preview and change often; the roadmap page lists the official resources to check before rolling a play out. Examples use Contoso, a fictional retailer, and are illustrative.

This is an independent playbook. It is not an official GitHub or Microsoft publication. GitHub, the Invertocat logo and GitHub Copilot are trademarks of GitHub, Inc.; check the [GitHub logo guidelines](https://github.com/logos) before publishing it under your organization's name. Text uses [Mona Sans](https://github.com/github/mona-sans) (SIL Open Font License), loaded from Google Fonts, with a system font fallback.

## Credits

The idea of an interactive, animated version of Anthropic's playbook comes from Bitovi's [AI-native SDLC playbook](https://github.com/bitovi/ai-native-sdlc-playbook) site. This repository is an independent implementation with its own code and GitHub-specific content.

## License

Add a license before you publish this repository publicly.
