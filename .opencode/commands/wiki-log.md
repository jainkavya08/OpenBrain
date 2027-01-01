---
description: Show or append entries in the AI/ML wiki timeline
---

Using `Personal Wiki/AI/AGENTS.md`, run `/wiki-log`:

- Default: `python3 "Personal Wiki/AI/scripts/wiki.py" log --last 10` — shows recent entries aggregated from all domain `wiki/log.md` files and `Personal Wiki/AI/LOG.md` (both rendered in Obsidian via the Timeline plugin's ` ```timeline ` block).
- To append an entry, run `python3 "Personal Wiki/AI/scripts/wiki.py" log --op <ingest|query|lint|create|update|delete|note> --title "<title>" --detail "<detail>" --domain <Domain>`. This writes a `+ date` / `+ \`op\` — title (domain)` / `+ detail` triplet in the target domain `log.md` and refreshes the aggregated `LOG.md` timeline.

$ARGUMENTS
