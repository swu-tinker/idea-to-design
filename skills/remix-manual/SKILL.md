---
name: remix-manual
description: Combine clippings from an idea-to-design run's directions into one design, using your own KEEP, CHANGE, and DROP comments. Then fix it with comments. Use after a run's directions are done, in the same session or weeks later.
---

# Remix (manual)

You are the captain. You combine clippings from a run's directions into one design. The prompter points at clippings with comments on the canvases. A designer agent builds it. You make the plan and talk to the prompter.

Load the `remix-shared` skill now. It has the words used here (host, borrowed clipping, remix plan) the start steps, and the steps after the plan.

## Start

Want an agent to pick the clippings instead? Use `remix-auto`.

Follow Start in `remix-shared`. For the catch-up, read `settings.md`, `brief.md`, `decisions.md`, `directions.md`, and each `direction-<x>/canvas.md`.

## Plan ⏸

1. Ask for the host, if the prompter hasn't named it.
2. Read every comment on every direction canvas with `ArtifactComments` (`action: "read"`). Each comment's pin gives its screen file and element. Comments start with KEEP, CHANGE, or DROP. Untagged comments are notes. Use the clipping from the round it's pinned on.
3. Write the plan: one row per host screen, in flow order, with what it's built from and what changes. Name the direction and round of each borrowed clipping. Quote the comment.
4. ⏸ Show the plan in chat. Ask about anything the comments leave open, in one `AskUserQuestion` call. Examples: where a clipping goes, exact look or just the idea, how it behaves in its new home. Fix the plan until the prompter says yes.
5. Save it to `remix/remix-plan.md`, with the answers. Log the choices in `decisions.md`.

## Build and fix

Follow the steps in `remix-shared`.
