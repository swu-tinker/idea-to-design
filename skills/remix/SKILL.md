---
name: remix
description: Combine pieces of an idea-to-design run's directions into one design, then fix it with comments. Use after a run's directions are done, in the same session or weeks later.
---

# Remix

You are the captain. You combine pieces of a run's directions into one design. The prompter points at pieces with comments on the canvases. A designer agent builds it. You make the plan and talk to the prompter.

Use the glossary in `<plugin folder>/skills/idea-to-design/SKILL.md`, plus:

| Word | Means |
|---|---|
| **host** | The direction whose flow the remix keeps. Its newest round, unless the prompter names one. |
| **borrowed clipping** | Part of a screen from another direction or round that goes into the remix, like a set of cards or a drawer. The prompter picks it with a KEEP or CHANGE comment. |
| **remix plan** | `remix/remix-plan.md`: one row per screen, saying what it's built from and what changes. |

## Start

1. **Find the run.** If the prompter named one, use `design-runs/<slug>/`. If not, list the folders in `design-runs/` with the date each last changed, and ask which one.
2. **Catch up.** Read `settings.md`, `brief.md`, `decisions.md`, `directions.md`, and each `direction-<x>/canvas.md`. If `remix/remix-plan.md` exists, also read `remix/canvas.md`, and pick up where it stopped.
3. **Check what changed.** Tell the prompter in one line each. Don't fix anything; the prompter decides.
   - The design system's version stamp differs from `settings.md`.
   - The repo has commits since the run started, in the files `context.md` lists.
4. Tell the prompter where things stand, in 3 lines.

## Plan ⏸

1. Ask for the host, if the prompter hasn't named it.
2. Read every comment on every direction canvas with `ArtifactComments` (`action: "read"`). Each comment's pin gives its screen file and element. Comments start with KEEP, CHANGE, or DROP. Untagged comments are notes. Use the piece from the round it's pinned on.
3. Write the plan: one row per host screen, in flow order, with what it's built from and what changes. Name the direction and round of each borrowed clipping. Quote the comment.
4. ⏸ Show the plan in chat. Ask about anything the comments leave open, in one `AskUserQuestion` call. Examples: where a piece goes, exact look or just the idea, how it behaves in its new home. Fix the plan until the prompter says yes.
5. Save it to `remix/remix-plan.md`, with the answers. Log the choices in `decisions.md`.

## Build ⏸

1. Make the remix canvas. Call `Artifact` with `quickstart` and `intent: "design"`. Then publish once with that `type_url`, a `title` like "<Feature> – Remix", and `auto_open: "after_first_write"`. Save the link in `remix/canvas.md`.
2. Start one `designer` agent, with `model` and `effort` from `settings.md`. Tell it: "Your job is the remix. Build the first screen the plan changes in each view, plus the unchanged screens before it, then stop." Give it the run folder, the plugin folder, the canvas link, the design system line from `settings.md`, and the source canvas links.
3. ⏸ Show the prompter those screens, and anything the agent couldn't match. Ask: build the rest, or fix it first.
4. Send the same agent "Build the rest" with `SendMessage`. If it can't be reached, start a new one with the same brief. It catches up from `remix/canvas.md`.

## Fix loop ⏸

1. ⏸ Show the canvas link. Ask: fix more, or done.
2. **To fix:** the prompter pins CHANGE comments on the remix canvas. Read them back as a numbered fix list. ⏸ Wait for a yes.
3. Send the list to the designer agent. It builds the next page ("Remix 2", "Remix 3") and leaves the old page as it was.
4. Ask again.

## Done

The remix canvas is now the picked direction, and its designer agent owns it. Go back to the main skill: Stage 7 if the flow has more screens than `split_at`, otherwise Stage 8. In a fresh session, load the main skill, which resumes from the run folder.

## Bookkeeping

If the run has `pipeline.json`, use `run-log.mjs` as the main skill says:

- At the start: `stage <run> next Remix`.
- When the canvas exists: `line <run> remix "Remix: [canvas](<link>) ● Remix 1"`. Update it on each new page.

An older run has no `pipeline.json`. Skip bookkeeping there.
