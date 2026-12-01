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

1. Ask the prompter, in one `AskUserQuestion` call. Skip any they already answered.
   - Host: name one, or let the remixer decide.
   - Limits, like "keep B's cards."
   - Remix budget:
     - **Medium:** swap the shell, change layouts, and change steps. This is the default.
     - **Big:** also change the entry point and the page around the flow, and add ideas no direction had.
     - **Small:** borrow clippings and swap components inside screens. Keep the shell and steps.
   No answer means the remixer decides, at medium.
2. Start one `remixer` agent, with `model` = `remixer_model` and `effort` = `remixer_effort` from `settings.md`. If `settings.md` has neither, use fable and high, and say so. Give it the run folder, the plugin folder, the canvas links, the design system line from `settings.md`, the remix budget, and the prompter's notes. Tell it: "Write `remix/remix-plan.md`."
3. ⏸ Show the plan in chat: the remix budget, the host and why, then one row per screen. Name each borrowed clipping, its direction and round, and the reason. Show the component swaps, what the remixer left out, and how many components it checked. Then make one `AskUserQuestion` call:
   - One question per open item (max 3).
   - One multi-select question for "Worth trying." Only the ones the prompter picks go in the plan.
4. Fix the plan until the prompter says yes. For small edits, change the plan yourself. Don't re-run the remixer.
5. Save it to `remix/remix-plan.md`, with the answers and the remix budget. Log the choices in `decisions.md`, and note that the remixer made them.

## Build and fix

Follow the steps in `remix-shared`.
