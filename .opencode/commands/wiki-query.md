---
description: Query the AI/ML wiki with a 10-section, source-cited learning answer
---

Using the llm-wiki query workflow in `Personal Wiki/AI/AGENTS.md`, run `/wiki-query` for: $ARGUMENTS

1. Read `Personal Wiki/AI/INDEX.md` first, then relevant `<Domain>/wiki/index.md` catalogs, then 3–10 pages in full; follow wikilinks opportunistically. Fall back to `python3 "Personal Wiki/AI/scripts/wiki.py" query --question "$ARGUMENTS"` (skill's BM25 search) when needed.
2. If the question is a concept explanation (e.g. "Explain Gradient Descent"), answer with these 10 sections in order:
   1. Prerequisites 2. Intuition 3. Theory 4. Mathematics 5. Implementation (Python, where relevant)
   6. Applications (real-world ML/DL) 7. Connections (cross-domain `[[full/path]]` links)
   8. Comparisons (related algorithms/approaches) 9. Knowledge check (questions + exercises)
   10. Sources (citations to original materials via `[[<Domain>/wiki/sources/...]]`)
3. Label provenance explicitly on every section: `[Source-supported: [[...]]]`, `[AI-generated inference — not in your sources]`, or `[External research — URL, accessed YYYY-MM-DD]`. If no sources were ingested for the topic, state that plainly and never invent citations.
4. Link related concepts across domains using full paths from `scripts/concept-map.json`, and offer to file a good answer back into `Cross-Domain/synthesis/` or `<Domain>/wiki/synthesis/` (then update index and log).
