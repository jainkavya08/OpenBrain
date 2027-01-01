---
description: Verify/repair the Personal AI/ML Knowledge Wiki structure and regenerate indexes
---

Using the llm-wiki skill and the schema in `Personal Wiki/AI/AGENTS.md`, run `/wiki-init` for the AI/ML knowledge wiki:

1. Run `python3 "Personal Wiki/AI/scripts/wiki.py" init` (idempotent: creates missing folders, copies skill page templates, regenerates each domain `wiki/index.md` plus central `INDEX.md` and `LOG.md`; never modifies `raw/`).
2. Verify the skill scripts at `/home/jainkavya/.agents/skills/llm-wiki/scripts` are reachable and that `AGENTS.md`, `README.md`, `INDEX.md`, `LOG.md`, `scripts/wiki.py`, and `scripts/concept-map.json` exist.
3. Run `python3 "Personal Wiki/AI/scripts/wiki.py" lint --json` and report a compact summary of structure, skill integration, and any issues.

$ARGUMENTS
