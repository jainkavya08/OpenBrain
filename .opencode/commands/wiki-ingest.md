---
description: Ingest new/changed sources into the Personal AI/ML Knowledge Wiki
---

Using the llm-wiki skill workflow in `Personal Wiki/AI/AGENTS.md`, run `/wiki-ingest`:

1. If `$ARGUMENTS` names a source path, target that file; otherwise run `python3 "Personal Wiki/AI/scripts/wiki.py" scan` to detect new/changed sources in `<Domain>/raw/` (empty folders are ignored; `raw/` is immutable).
2. Run `python3 "Personal Wiki/AI/scripts/wiki.py" brief --source "<path>"` to get the skill's ingest brief (title, word count, SHA-256, preview, existing summary check, cross-domain concept hits). For PDFs, read the PDF directly with the file-reading tool (`pdftotext -layout` is available).
3. **Discuss before writing:** report title/author(s), 2–3 sentence TL;DR, 3–7 key claims, existing wiki pages this source will touch, and any contradictions. Wait for my confirmation.
4. After confirmation, create or merge the source summary page in `<Domain>/wiki/sources/` (merge mode appends `## Re-ingest <date>`; never overwrite), update 5–15 relevant concept/entity/comparison/synthesis pages with `[[full/path]]` citations, flag contradictions on both sides with `> ⚠️ Contradiction:`, then run:
   - `python3 "Personal Wiki/AI/scripts/wiki.py" crosslink --apply`
   - `python3 "Personal Wiki/AI/scripts/wiki.py" index`
   - `python3 "Personal Wiki/AI/scripts/wiki.py" log --op ingest --title "<title>" --detail "<pages touched>" --domain <Domain>` (appends a Timeline-plugin entry to `<Domain>/wiki/log.md` and refreshes `LOG.md`)
5. Never claim ingestion succeeded unless the summary page and `scripts/ingest-state.json` entry exist. Report touched pages as clickable wikilinks.

Arguments: $ARGUMENTS
