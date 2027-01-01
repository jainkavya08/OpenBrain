# Agent rules (TaskNotes vault)

This workspace is a TaskNotes/Obsidian vault (`mdbase.yaml`, task type in `_mdbase/types/task.md`). Tasks are markdown files with `tags: [task]` frontmatter.

## General conventions

- **Task location**: `TaskNotes/Tasks/` (create folder if missing). One task per `.md` file.
- **Identification**: a task is any note whose frontmatter `tags` contains `task` (per vault config). Keep the `task` tag on every task.
- **Frontmatter**: write valid YAML matching `_mdbase/types/task.md` field names/mapping (1:1 names like `status`, `priority`, `due`, `scheduled`, `contexts`, `projects`, `timeEstimate`, `dateCreated`, `completedDate`, `recurrence`, `reminders`, `blockedBy`, `timeEntries`, `pomodoros`, `tags`).
- **Defaults for new tasks**: `status: none` (unless specified), `priority: normal` (unless specified), `dateCreated`: current local ISO 8601 timestamp with timezone, `id`: unique timestamp-style id (e.g. `YYYYMMDDHHmmss`), `tags` includes `task`.
- **Projects**: store as wikilinks in frontmatter, e.g. `projects: ["[[Flux]]"]` (`link_write_format: wikilink`).
- **Dates/times**: accept `YYYY-MM-DD`, `today`, `tomorrow`, or relative dates; times like `14:00`, `2:00 pm`, `11.30`. When a time is present store `due`/`scheduled` as local ISO datetime with timezone; when date-only, store `YYYY-MM-DD`.
- **Task lookup (for commands that target an existing task)**: match by exact/partial title (case-insensitive), filename, or `id`. If multiple tasks match, list matches and ask the user to clarify; if none match, say so. Before destructive changes, confirm the target.
- **Safety**: for `/delete` always confirm before removing. For bulk/ambiguous edits, show what will change.
- **Completed-task lifecycle**: auto-archive `done` tasks 1 week after completion (`completedDate` + 7 days <= today) by adding the `archived` tag (file-based fallback; note plugin move-on-archive is runtime-only). Delete archived `done` tasks 2 weeks after completion (`completedDate` + 14 days <= today); confirm the exact files before deleting unless the user explicitly requested unattended cleanup.
- **Plugin-runtime note**: these commands operate on vault files directly (not the Obsidian TaskNotes plugin runtime). Live UI features (pomodoro timer UI, calendar sync, MCP/API, interactive NLP modal, drag/drop kanban) are plugin-runtime features; file changes here will be reflected when the vault is open.
- **Pomodoro / time tracking**: `/starttime` and `/endtime` maintain the `pomodoros` frontmatter array on the task note (single source of truth; do not also duplicate into `timeEntries`). `TaskNotes/Views/pomodoro-stats.base` reads `pomodoros` entries with `startTime` and shows each task's completed sessions and focus time computed from `startTime` → `endTime` (omit `plannedDuration` so elapsed time is used). The plugin's built-in Pomodoro panel reads `data.json` by default, so file-based entries only appear there if pomodoro storage is set to notes.

## Command format

- Priority token: `P1` = `high`, `P2` = `normal`, `P3` = `low`, `none` = `none`.
- Tags: `#tag` (do not remove the `task` tag).
- Project: `@project <name>` / `+<name>` in add/edit specs.
- Context: `@context <name>` or `@<name>` when clearly a context.
- Time estimate: `~30m`, `~1h`, `~90m`.
- Due/scheduled: `@due <date> [time]`, `@scheduled <date> [time]`, or `@today` shorthand.

---

## Commands

### Capture & edit

#### `/add <task spec>`
Add a new task note under `TaskNotes/Tasks/`.

**Input format (flexible, parse what’s present):**
`P1|P2|P3|none  <Task name>  @due <date> [<time>]  @scheduled <date> [<time>]  #tag  @project <name>  @context <name>  ~<estimate>`

- **Priority** (optional): `P1`/`P2`/`P3`/`none`.
- **Task name**: required main text.
- **Due**: `@due <date> [time]` (also accepts `@today [time]` for due).
- **Scheduled**: `@scheduled <date> [time]`.
- **Tags**: `#tag` tokens -> `tags` (plus `task`).
- **Project**: `@project <name>` -> `projects: ["[[<name>]]"]`.
- **Context**: `@context <name>` -> `contexts`.
- **Estimate**: `~30m`/`~1h`/`~90m` -> `timeEstimate` (minutes).

**Example**
`/add P1 Car songs @due today 2.00 pm #home @project Car ~30m`
-> priority high, status none, due 2026-12-29T14:00:00+05:30 (local), tags [task, home], project [[Car]], timeEstimate 30.

#### `/edit <task> <changes>`
Update fields on an existing task using the same tokens as `/add` (priority, name/title if given clearly, `@due`, `@scheduled`, `#tag`, `@project`, `@context`, `~estimate`, status tokens where explicit). Only change fields mentioned; preserve others. Show the updated fields.

#### `/rename <task> <new name>`
Update the task `title`. Keep frontmatter/id/other fields unchanged. (Optionally rename the file to match if safe/clear; prefer keeping file stable unless asked.)

#### `/delete <task>`
Delete a task note. **Always confirm** the exact file before deleting. If ambiguous, do not delete.

#### `/note <task> <text>`
Append `<text>` as a new line/block to the task note body (below frontmatter). Do not alter frontmatter unless necessary.

### Workflow / status

#### `/done <task>`
Mark task as completed: set `status: done`. For a non-recurring task, also set `completedDate` to today (`YYYY-MM-DD`) per schema. If the task is recurring, follow the schema/rule (do not force incompatible fields); note any recurrence nuance.

#### `/start <task>`
Set `status: in-progress`.

#### `/open <task>`
Set `status: open`.

#### `/none <task>`
Set `status: none`.

#### `/mark <task> <status>`
Set status to an allowed value (`none`, `open`, `in-progress`, `done`). When setting `done`, also apply `/done` completion-date behavior.

### Dates & priority

#### `/due <task> <date/time|none>`
Set or clear `due`. `none`/`clear` removes the field.

#### `/schedule <task> <date/time|none>`
Set or clear `scheduled`. `none`/`clear` removes the field.

#### `/today <task | (no args)>`
- **No args / query mode**: show tasks due or scheduled today (like the “Today” view; exclude done/archived as appropriate).
- **With a task target**: quick-set the task’s `due` (or `scheduled` if user says “schedule today”) to today. If ambiguous, ask.

#### `/priority <task> <P1|P2|P3|none>`
Set `priority` (`P1`=high, `P2`=normal, `P3`=low, `none`).

#### `/estimate <task> <15m|1h|90m|none>`
Set or clear `timeEstimate` (store minutes as integer).

### Organization

#### `/tag <task> <#tag ... | +#tag | -#tag>`
Add/remove tags on a task. Always keep the `task` tag. Accept `#tag` or plain tag names.

#### `/project <task|name>`
- **If targeting a task**: set/clear its project. Example: `/project "Car songs" Car` or `/project "Car songs" none`. Store as wikilink `[[Name]]`.
- **If used as a query** (just a project name, no task target): list tasks for that project.
- If ambiguous, ask.

#### `/context <task> <name|none>`
Set or clear `contexts` (array). Example: `/context "Car songs" home`.

#### `/assign <task> <name|none>`
Set or clear `assignees` (array of strings).

### Quick views / queries

#### `/commands`
List all available slash commands with a one-line description and their basic syntax. Group them by category (Capture & edit, Workflow/status, Dates & priority, Organization, Quick views/queries, Stats, Advanced).

#### `/status`
Report task status from task notes in this vault.
- Show **Pending** tasks (status not `done`: `none`, `open`, `in-progress`, etc.) and **Completed** tasks (`done`).
- For each task show at least: title, status, priority, due (if any), project/tag (if any), and file.
- Group by Pending vs Completed, and give a short count summary.

#### `/inbox`
List inbox tasks: not done (and not archived), with no project, no due, no scheduled (mirrors Inbox view intent).

#### `/overdue`
List tasks past due and not done.

#### `/upcoming [7d]`
List tasks due/scheduled in the next N days (default 7). Exclude done unless asked.

#### `/week`
List tasks due/scheduled this week.

#### `/tag <name>` (query form)
List tasks with a given tag (see disambiguation rule above).

#### `/search <text>`
Find tasks by title/body/frontmatter text match.

#### `/high`
List pending high-priority (`priority: high`) tasks.

### Stats

#### `/stats day [YYYY-MM-DD|today]`
Show a visual daily stats summary for a day (default: today). Compute from task notes (`tags` contains `task`):
- **Counts**: tasks completed that day (`completedDate` = day, or done tasks with completion evidence for day), created that day (`dateCreated`), due that day, overdue (as of that day), pending total.
- **Time**: total time tracked that day (sum `timeEntries` durations overlapping/starting that day), total estimated time for tasks due/scheduled that day, and tracked-vs-estimated where available.
- **Breakdowns**: by status and by priority (with simple text bar chart), plus top projects/contexts/tags.
- **List**: completed tasks that day and any tasks with time logged that day.
Present as a compact dashboard (tables + small ASCII bar charts like `████░░ 4/7`) and include the date.

#### `/stats week [YYYY-MM-DD|this]`
Show a visual weekly stats summary (default: current week, Mon–Sun, local). Include:
- **Counts**: completed this week, created this week, due this week, overdue now, completion rate (completed / (completed+remaining due this week) or clearly stated denominator).
- **Time**: total time tracked this week (from `timeEntries`), average per day, most-tracked task/day.
- **Trend**: per-day breakdown (Mon–Sun) with small ASCII bars for completed count and/or time tracked.
- **Breakdowns**: by status, priority, project/tag; highlight high-priority pending.
- **List**: completed tasks this week and top pending items for the week.
Use clear metrics and note any assumptions (e.g. time counted from `timeEntries`; no live timer data).

### Advanced

#### `/recur <task> <rule|none>`
Set or clear `recurrence`. Accept a clear rule (RRULE string or an explicit simple pattern) and set `recurrence` (and `recurrence_anchor` when specified; default anchor is `scheduled` per schema). If the rule is unclear, ask before writing. `none` clears recurrence.

#### `/remind <task> <when|none>`
Add/list/clear reminders in the `reminders` schema shape. Support:
- absolute: ISO datetime (`type: absolute`, `absoluteTime`)
- relative: offset from `due` or `scheduled` (`type: relative`, `relatedTo`, `offset`)
When unclear, ask for the exact reminder form; generate a unique `id`.

#### `/block <task> by <task>`
Add a dependency: add the blocker’s uid/id reference to the target task’s `blockedBy` array (schema: `{uid, reltype?, gap?}`, default `reltype: FINISHTOSTART` when appropriate). Do not create duplicates.

#### `/unblock <task> by <task|all>`
Remove a specific blocker (or all blockers) from `blockedBy`.

#### `/log <task> <duration|start-end> [note]`
Append a `timeEntries` entry (schema: `startTime`, `endTime` ISO datetimes; optional `description`; `duration` minutes). If only a duration is given, log it ending now (or ask if ambiguous). This is file-based logging (not a live running timer).

#### `/starttime <task> [time]`
Open a Pomodoro work session: append an entry to `pomodoros` frontmatter with a unique `id` (e.g. `pomo_YYYYMMDDHHmmss`), `type: work`, `startTime` (given time or now, local ISO datetime with timezone), `completed: false`, and `activePeriods: [{ startTime }]`. Does not change `status`. If an unfinished entry (no `endTime`) already exists, report it and ask before adding another. This makes the task's start time visible in `TaskNotes/Views/pomodoro-stats.base`.

#### `/endtime <task> [time]`
Close the task's unfinished `pomodoros` entry: set `endTime` (given time or now, local ISO datetime with timezone), `completed: true`, and `activePeriods[0].endTime`. Focus time in `TaskNotes/Views/pomodoro-stats.base` is then computed from `startTime` → `endTime` (rounded minutes); do not set `plannedDuration`. If no open entry exists, say so.

#### `/archive <task>`
Archive a task (set/ensure archived handling consistent with TaskNotes: add `archived` tag / follow vault conventions). If configured move-on-archive is desired, note that actual move automation is plugin-runtime; file-based fallback is to tag as archived.

#### `/unarchive <task>`
Remove archived marker/tag from a task.

#### `/subtask <parent> <spec>`
Create a new task (same defaults/format as `/add`) and link it to the parent. Use a clear link in frontmatter/body consistent with TaskNotes relationships (at minimum create the task and add a reference to the parent in `projects` or body link as appropriate); if the relationship field is ambiguous, prefer an explicit wikilink in body and keep frontmatter valid.

---

## Output behavior

- After `/add` or any mutating command, report what changed (file path + key fields).
- After query commands, show a compact readable list/table and counts.
- When a command is ambiguous or missing required info (e.g. no task name for `/add`), ask a brief clarifying question.

---

## Bookmarks (TidyLinks)

This vault uses the TidyLinks plugin for bookmark boards stored as markdown notes with `tidylinks: true` frontmatter.

### Files
- `Bookmarks/Website.md` — normal website links (non-Instagram).
- `Bookmarks/Instagram Links.md` — Instagram links only (`instagram.com` URLs).

### Core rule
For every link, write the **URL + a one-word group** and make sure the card **renders a title, a cover image, and a favicon**. No short note, no IDs/comments, no extra text — just the group heading and the link line. Never leave a bare/domain-only URL (that renders an empty card).

### When the user sends links
1. **Classify each link**
   - Instagram link (`instagram.com` / `www.instagram.com` / `instagr.am`) -> `Bookmarks/Instagram Links.md`.
   - Otherwise -> `Bookmarks/Website.md`.
2. **Inspect the site** (non-Instagram) to pick the right group **and get its real page title + cover image + favicon** (needed for step 6). Write no short note.
3. **Grouping (Website.md)**
   - Auto-group by topic using a **single-word group name** (e.g., `Tech`, `AI`, `Design`, `Dev`, `Shopping`, `Finance`, `Learning`, `Tools`, `Reference`).
   - Reuse an existing group or create `## <OneWord>` (plain heading, no ID/comment).
4. **Grouping (Instagram Links.md)**
   - **Do NOT auto-group.** Only group when the user explicitly provides categories/tags (e.g., `#tech #ai`), using a one-word group heading (e.g., `## Tech`).
   - If no category is provided, keep it in `## Inbox` (or `## General` if present).
5. **Exact format to write**
   ```
   ## <OneWord>

   - [Real Page Title](https://example.com/) <!-- tl:{"cover":"_tidylinks-assets/cover-xxxx.png","favicon":"_tidylinks-assets/icon-xxxx.ico"} -->
   ```
   - **Required**: a real title + `cover` + `favicon` (per step 6) — the card must show all three.
   - Frontmatter stays as-is (`tidylinks: true`, `view:`). Preserve existing links; append under the correct group.
6. **Every link MUST render title + cover image + favicon** (do NOT rely on auto-fetch): writing a link directly to the file does not trigger TidyLinks' preview fetch — it only runs on in-app add/refresh, and sites may also block it (Cloudflare/403). So wire all three yourself:
   - **Title**: write a real page title in `[Title](url)` — fetch the site to get its title; if the fetch is blocked, use a sensible manual title. Never use the bare domain as the title.
   - **Cover image**: look in `_tidylinks-assets/` for a cached cover for that URL. If none exists, fetch the site's `og:image` (or main image) yourself and save it into `_tidylinks-assets/`, then reference it. Always **view the image first** to confirm it belongs to that site.
   - **Favicon**: look in `_tidylinks-assets/` for that site's cached icon. If none exists, fetch `/favicon.ico` (or the apple-touch-icon) and save it into `_tidylinks-assets/`, then reference it.
   - Reference both in one meta tag: `<!-- tl:{"cover":"_tidylinks-assets/...","favicon":"_tidylinks-assets/..."} -->`. Use the local `_tidylinks-assets/...` path (not a remote URL) so it works offline.
   - **Verify before reporting**: the link line must contain a real title AND both `cover` and `favicon` keys. If any is missing, fix it — do not report the link as done.
7. **Dedup**: if the URL already exists in the target note, report it and skip.
8. **Report**: the URL, target file, group, any new group created, and confirm the card renders **title + cover + favicon**.

### User category hints
- If the user includes hashtags/categories with a link (e.g., `#tech #ai`), treat them as the requested group/category for that link (especially relevant for Instagram links; for Website links they override/guide auto-grouping).
