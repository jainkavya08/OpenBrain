---
description: Health-check the AI/ML wiki (skill lint + graph + cross-domain checks)
---

Using the llm-wiki lint workflow in `Personal Wiki/AI/AGENTS.md`, run `/wiki-lint`:

1. Run `python3 "Personal Wiki/AI/scripts/wiki.py" lint --json` — this runs the installed skill's `lint_wiki.py` and `graph_analyzer.py` for each domain plus central checks (duplicate titles, broken/ambiguous wikilinks, missing frontmatter, ledger consistency).
2. Perform semantic checks: contradictions between pages, stale claims, concepts mentioned across 3+ pages without their own page, cross-reference gaps, and `INDEX.md` drift.
3. Present a compact report with counts and suggested actions. Append a `lint` entry with `python3 "Personal Wiki/AI/scripts/wiki.py" log --op lint --title "health check" --detail "<findings>" --domain ML`.

$ARGUMENTS
