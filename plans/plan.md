# Plan: the AI-native SDLC Playbook site for GitHub

Status: built (version 1.0, December 2026)

## Pages

| Page | Path | Sections |
|---|---|---|
| Overview | `/` | One-minute animated tour; the race (traditional vs AI-native); the bottleneck; the line becomes a loop; Define, Deliver, Detect with Director, Performer and Assessor; what stays human; three steps to start |
| Stage 1: Plan | `/plan/` | Plays 1 and 2 |
| Stage 2: Design | `/design/` | Plays 3 and 4 |
| Stage 3: Build | `/build/` | Plays 5 to 10 |
| Stage 4: Test | `/test/` | Plays 11 and 12 |
| Stage 5: Deploy | `/deploy/` | Plays 13 to 15 |
| Stage 6: Maintain | `/maintain/` | Plays 16 to 18 |
| Toolkit | `/toolkit/` | Building blocks with filters; starter repository explorer; where a rule belongs; enterprise controls; Claude Code mapping; glossary |
| Roadmap | `/roadmap/` | Plays by stage; how to read a play; dependency graph; first plays; five levels and a 90-day plan; rules for the move; roles; measures; course outline; resources |

## The eighteen plays

| # | Play | Stage | Needs | Helped by |
|---|---|---|---|---|
| 1 | Capture intent as an issue and intent.md | Plan | | |
| 2 | Let agents triage and shape the backlog | Plan | 1 | |
| 3 | Spec-driven requirements and design with Spec Kit | Design | 1 | 7 |
| 4 | Architecture and policy review before code | Design | 3, 8 | 7 |
| 5 | Plan before code | Build | | 3, 6 |
| 6 | The repository instructions file | Build | | |
| 7 | Agent Skills as institutional knowledge | Build | | 6 |
| 8 | Custom agents and subagents | Build | 6 | |
| 9 | Hooks and a hardened agent environment | Build | | |
| 10 | Delegate to Copilot cloud agent | Build | 6, 11 | 9 |
| 11 | Give Copilot a feedback loop | Test | | |
| 12 | Continuous evals | Test | 6, 11 | |
| 13 | Copilot in the pull request review loop | Deploy | 6 | 7 |
| 14 | Rulesets, environments and approvals as gates | Deploy | | |
| 15 | Agents inside CI/CD | Deploy | 13, 14 | |
| 16 | Close the loop with Azure SRE Agent | Maintain | 1, 13, 14, 15 | |
| 17 | Continuous security with agentic autofix | Maintain | 1, 13, 14 | |
| 18 | Continuous AI for upkeep and on-call | Maintain | 10, 13, 14 | |

## Shared components (`site/assets/playbook.js`)

Stage navigation, breadcrumb, six-stage loop, pager, tabs, step-throughs, swimlane walk-throughs, scroll reveal and copy buttons. Page-specific interactions live in each page.

## Quality gate

`scripts/check-site.sh`: titles, language, one h1, unique ids, internal links and anchors, tab wiring, walk-through data, no leftover markers, no em dashes. With `--browser`: every page on desktop and phone, no errors, no sideways scrolling, every walk-through responds.

## Next

- Choose the owning organization, a license and the publishing name.
- Review product details against current documentation each quarter; preview features change often.
