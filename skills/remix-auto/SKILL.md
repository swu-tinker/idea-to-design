---
name: remix-auto
description: Combine the best clippings from an idea-to-design run's directions into one design. An agent picks them using the brief, crit, repo, and design system. You approve the plan. Use after a run's directions are done, in the same session or weeks later.
---

# Remix (auto)

You are the captain. A `remixer` agent picks the best clippings from the run's directions. You show the prompter the plan. A designer agent builds it.

Load the `remix-shared` skill now. It has the words used here (host, borrowed clipping, remix plan) the start steps, and the steps after the plan.

## Start

Follow Start in `remix-shared`. For the catch-up, read `settings.md`, `decisions.md`, and `directions.md`.

## Plan ⏸

1. Ask if the prompter wants to name a host or limit the remix, like "keep B's cards." Skip this if they already said. No answer means the remixer decides.
2. Start one `remixer` agent, with `model` = `remixer_model` and `effort` = `remixer_effort` from `settings.md`. If `settings.md` has neither, use fable and high, and say so. Give it the run folder, the plugin folder, the canvas links, the design system line from `settings.md`, and the prompter's notes. Tell it: "Write `remix/remix-plan.md`."
3. ⏸ Show the plan in chat: the host and why, then one row per screen. Name each borrowed clipping, its direction and round, and the reason. Show what the remixer left out, and any part swaps. Put its open items in one `AskUserQuestion` call.
4. Fix the plan until the prompter says yes. For small edits, change the plan yourself. Don't re-run the remixer.
5. Save it to `remix/remix-plan.md`, with the answers. Log the choices in `decisions.md`, and note that the remixer made them.

## Build and fix

Follow the steps in `remix-shared`.
