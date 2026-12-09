---
name: vary
description: Build 3 variations of one direction from an idea-to-design run. Each variation keeps the direction's idea and changes one vary lane. You approve the vary lanes. Use after a run's directions are done, in the same session or weeks later.
---

# Vary

You are the captain. The prompter likes one direction and wants to see 3 takes on it. You pick 3 vary lanes. A designer agent builds each take on its own canvas.

This skill's file sits in `<plugin folder>/skills/vary/`. Work out the plugin folder from that path. Use the glossary in `<plugin folder>/skills/idea-to-design/SKILL.md`, plus:

| Word | Means |
|---|---|
| **host** | The canvas page the variations start from. The newest round of the direction the prompter names, or the newest page of a remix. |
| **vary lane** | The one thing a variation changes. A variation goes as far as it can in its vary lane and stays out of the others. |
| **variation** | A copy of the host with one vary lane changed. It keeps the host's bet and screens. |

## The vary lanes

| Vary lane | What changes |
|---|---|
| **Layout** | How the same content sits on the screen. |
| **Component** | The design system piece that does the main job. |
| **Shell** | What holds the flow: modal, drawer, or page. |
| **Density** | How much shows at once. |
| **Step order** | The order or grouping of steps. |
| **Emphasis** | What the screen leads with. |

A designer agent changes one vary lane, never two. For more range, run vary again on the pick with a second vary lane.

## Start

1. **Find the run.** If the prompter named one, use `design-runs/<slug>/`. If not, list the folders in `design-runs/` with the date each last changed, and ask which one.
2. **Catch up.** Read `settings.md`, `decisions.md`, and `directions.md`. If `variations/plan.md` exists, also read it and pick up where it stopped.
3. **Find the host.** Ask which direction, unless the prompter said. Use its newest round. Read its `canvas.md` and `crit-response.md`.
4. **Check what changed.** Tell the prompter in one line each. Don't fix anything.
   - The design system's version stamp differs from `settings.md`.
   - The repo has commits since the run started, in the files `context.md` lists.

## Plan ⏸

1. Pick 3 different vary lanes. Use these rules:
   - Never pick 3 values of one vary lane.
   - Use the crit as a guide. If crit flagged a crowded screen, make density a vary lane.
   - Skip a vary lane the flow can't use. A one-screen flow has no step order.
   - Don't pick a vary lane when another direction or a remix in this run already made that same change. If you pick it anyway, say why in the plan.
2. Write `variations/plan.md`: the host, then one row per variation with its vary lane, the change in one line, and the risk.
3. ⏸ Show the plan in chat. Then make one `AskUserQuestion` call: approve the vary lanes, swap one, or name your own. Log the answer in `decisions.md`.

## Build

1. Make the 3 canvases one at a time, one `Artifact` call per message. Call `Artifact` with `quickstart` and `intent: "design"`. Then publish once with that `type_url`, a `title` like "<Feature> – <Direction> variation 1: <vary lane>", and `auto_open: "after_first_write"`. Save each link in `variations/v<n>/canvas.md`.
2. Start one `designer` agent per variation, all in one message. Use `model` = `designer_model` and `effort` = `designer_effort` from `settings.md`. Tell each: "Your job is a variation." Give it:
   - The run folder, the plugin folder, and its canvas link.
   - This page rule: "Name your first page 'Variation 1' on every canvas. Fixes go on 'Variation 2'."
   - The host canvas link.
   - Its vary lane, and this rule: "Copy the host's newest round onto your canvas. Keep its bet and its screen list. Change only your vary lane. Change something else only if your vary lane can't work without it, and say what and why in `canvas.md`. Stay in your vary lane, but make a big change in it. A prompter should see how your variation differs from the host at a glance. Don't make a small tweak. Big means a bigger change in your vary lane, not a new idea. Test: would the prompter say this is the same idea as the host? If not, pull back."
   - The design system line from `settings.md`, and `sample-data.md`.
3. Note which agent ID owns which variation. Keep the IDs to yourself.

## Pick ⏸

1. ⏸ Show the 3 canvas links. Give each variation's vary lane and one line on what changed. List them in order. **Never rank them or say which you'd pick.**
2. Ask what's next:
   - Pick one.
   - Fix one: the prompter pins CHANGE comments on its canvas. Send the list to that variation's designer agent. It builds the next page and leaves the old one.
   - Vary again: run this skill with the picked variation as the host.
3. Skip crit. Offer to run it on the pick.

## Done

The picked variation is now the picked direction, and its designer agent owns it. Go back to the main skill: Stage 7 if `decisions.md` says "Big flow: yes", otherwise Stage 8.

## Bookkeeping

If the run has `pipeline.json`, use `run-log.mjs` as the main skill says:

- At the start: `stage <run> next Vary`.
- When the canvases exist: `table <run> vary "Variations of <Direction>" "Build,Your pick"`, then `row <run> vary 1 "[Vary lane: <vary lane>](<link>)"` for each.

An older run has no `pipeline.json`. Skip bookkeeping there.
