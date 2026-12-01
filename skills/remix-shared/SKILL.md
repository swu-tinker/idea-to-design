---
name: remix-shared
description: Shared start, build, fix, and finish steps for idea-to-design remixes. Load from remix-manual or remix-auto.
---

# Remix: shared steps

Load this skill at the start of a remix. It has the words below, the start steps, and the steps after the plan is approved.

This skill's file sits in `<plugin folder>/skills/remix-shared/`. Work out the plugin folder from that path.

Use the glossary in `<plugin folder>/skills/idea-to-design/SKILL.md`, plus:

| Word | Means |
|---|---|
| **host** | The direction whose flow the remix keeps. Its newest round, unless the prompter names one. |
| **borrowed clipping** | A piece of a screen from another direction or round that goes into the remix, like a set of cards or a form. The prompter picks it with a KEEP or CHANGE comment, or the remixer picks it. |
| **remix plan** | `remix/remix-plan.md`: one row per screen, saying what it's built from and what changes. It may also list component swaps. |
| **remix budget** | How far a remix may move from the host: **small**, **medium** (the default), or **big**. Not the same as a direction's change budget. |

## Start

1. **Find the run.** If the prompter named one, use `design-runs/<slug>/`. If not, list the folders in `design-runs/` with the date each last changed, and ask which one.
2. **Catch up.** Read the files your own skill lists. If `remix/remix-plan.md` exists, also read `remix/canvas.md`, and pick up where it stopped.
3. **Check what changed.** Tell the prompter in one line each. Don't fix anything; the prompter decides.
   - The design system's version stamp differs from `settings.md`.
   - The repo has commits since the run started, in the files `context.md` lists.
4. Tell the prompter where things stand, in 3 lines.

## Build ⏸

1. Make the remix canvas. Call `Artifact` with `quickstart` and `intent: "design"`. Then publish once with that `type_url`, a `title` like "<Feature> – Remix", and `auto_open: "after_first_write"`. Save the link in `remix/canvas.md`.
2. Start one `designer` agent, with `model` = `designer_model` and `effort` = `designer_effort` from `settings.md`. Tell it: "Your job is the remix. Build the first screen the plan changes in each view, plus the unchanged screens before it, then stop." Give it the run folder, the plugin folder, the canvas link, the design system line from `settings.md`, and the source canvas links. If the plan has a "Component swaps" table, tell it to build each swap with the design system's real component, and to say so if it can't.
3. ⏸ Show the prompter those screens, and anything the agent couldn't match. Ask: build the rest, or fix it first.
4. Send the same agent "Build the rest" with `SendMessage`. If it can't be reached, start a new one with the same brief. It catches up from `remix/canvas.md`.

## Fix loop ⏸

1. ⏸ Show the canvas link. Ask: fix more, or done.
2. **To fix:** the prompter pins CHANGE comments on the remix canvas. Read them back as a numbered fix list. ⏸ Wait for a yes.
3. Send the list to the designer agent. It builds the next page ("Remix 2", "Remix 3") and leaves the old page as it was.
4. Ask again.

## Done

The remix canvas is now the picked direction, and its designer agent owns it. Go back to the main skill: Stage 7 if `decisions.md` says "Big flow: yes", otherwise Stage 8. In a fresh session, load the main skill, which resumes from the run folder.

## Bookkeeping

If the run has `pipeline.json`, use `run-log.mjs` as the main skill says:

- At the start: `stage <run> next Remix`.
- When the canvas exists: `line <run> remix "Remix: [canvas](<link>) ● Remix 1"`. Update it on each new page.

An older run has no `pipeline.json`. Skip bookkeeping there.
