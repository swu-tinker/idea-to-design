#!/usr/bin/env node
// Bookkeeping for one idea-to-design run: pipeline.md and timings.md.
//
// The captain sends one short command per event. This script keeps the run's
// state in pipeline.json, rebuilds pipeline.md from it (the side panel reads
// that file), and adds a line to timings.md with the computer's clock.
//
// Usage (every command takes the run folder first):
//   run-log.mjs init     <run> [--now "<sentence>"]
//   run-log.mjs stage    <run> start|end|fail|skip <Stage> [--count 1/4]
//   run-log.mjs stage    <run> next <Stage>          ends every working stage, starts <Stage>
//   run-log.mjs stage    <run> count <Stage> <text>  like "1/4"; no time line
//   run-log.mjs helper   <run> start|end|fail <name> [<name> ...]
//   run-log.mjs wait     <run> "<what the prompter must answer>"
//   run-log.mjs answered <run>
//   run-log.mjs line     <run> <key> "<text>"        a line under the header, like the baseline link
//   run-log.mjs table    <run> <key> "<title>" "<col>,<col>,..."
//   run-log.mjs row      <run> <key> <row> "<label>" adds a row, every cell ○
//   run-log.mjs cell     <run> <key> <row> "<col>" "<value>"
//   run-log.mjs summary  <run>                       adds the time table to timings.md
//
// Any command also takes --now "<sentence>" to set the "Now" line.
// Lines and tables show in the order they were first made.

import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const STAGES = ['Setup', 'Scout', 'Brief', 'Baseline', 'Directions', 'Design', 'Crit', 'Revise', 'Your pick', 'Remix', 'Vary', 'Build-out', 'Figma']
const OPTIONAL = new Set(['Remix', 'Vary', 'Build-out'])
const MARK = { start: '●', end: '✓', fail: '✗', skip: '–' }

function die(msg) {
  console.error(`run-log: ${msg}`)
  process.exit(1)
}

// Pull --now and --count out of the arguments.
function takeFlags(args) {
  const flags = {}
  const rest = []
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--now' || args[i] === '--count') flags[args[i].slice(2)] = args[++i] ?? ''
    else rest.push(args[i])
  }
  return { flags, rest }
}

function stamp(d = new Date()) {
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function stageName(name) {
  const found = STAGES.find(s => s.toLowerCase() === String(name).toLowerCase())
  if (!found) die(`unknown stage "${name}". Use one of: ${STAGES.join(', ')}`)
  return found
}

function load(run) {
  const file = join(run, 'pipeline.json')
  if (!existsSync(file)) die(`no pipeline.json in ${run}. Run "init" first.`)
  return JSON.parse(readFileSync(file, 'utf8'))
}

function save(run, state) {
  const json = join(run, 'pipeline.json')
  writeFileSync(`${json}.tmp`, JSON.stringify(state, null, 2) + '\n')
  renameSync(`${json}.tmp`, json)
  const md = join(run, 'pipeline.md')
  writeFileSync(`${md}.tmp`, render(state))
  renameSync(`${md}.tmp`, md)
}

function log(run, lines) {
  const at = stamp()
  appendFileSync(join(run, 'timings.md'), lines.map(([what, event]) => `${at} | ${what} | ${event}\n`).join(''))
}

// Columns line up with 3 spaces, so cells may hold single spaces ("● working").
function renderTable(t) {
  const head = [t.title, ...t.cols]
  const rows = t.rows.map(r => [r.label, ...t.cols.map(c => r.cells[c] ?? '○')])
  const all = [head, ...rows]
  const widths = head.map((_, i) => Math.max(...all.map(r => [...r[i]].length)))
  return all.map(r => r.map((c, i) => (i === r.length - 1 ? c : c + ' '.repeat(widths[i] - [...c].length + 3))).join('')).join('\n')
}

function render(state) {
  const stages = STAGES
    .filter(s => !OPTIONAL.has(s) || state.stages[s])
    .map(s => {
      const st = state.stages[s] ?? { mark: '○' }
      if (st.mark === '–') return `– ${s} skipped`
      return [st.mark, s, st.count].filter(Boolean).join(' ')
    })
  const out = [`Stages: ${stages.join(' · ')}`]
  if (state.now) out.push(`Now: ${state.now}`)
  if (state.helpers.length) out.push(`Helpers: ${state.helpers.map(h => `${h.mark} ${h.name}`).join(' · ')}`)
  out.push(`Waiting on you: ${state.waiting || 'nothing'}`)
  for (const b of state.blocks) {
    out.push('')
    out.push(b.kind === 'line' ? b.text : renderTable(b))
  }
  return out.join('\n') + '\n'
}

function block(state, key, kind) {
  let b = state.blocks.find(x => x.key === key)
  if (!b) {
    b = kind === 'line' ? { kind, key, text: '' } : { kind, key, title: '', cols: [], rows: [] }
    state.blocks.push(b)
  }
  if (b.kind !== kind) die(`"${key}" is a ${b.kind}, not a ${kind}`)
  return b
}

// Minutes per stage, waiting time, and the slowest helper, from timings.md.
function summary(run) {
  const file = join(run, 'timings.md')
  if (!existsSync(file)) die(`no timings.md in ${run}`)
  const events = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = /^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) \| (.+?) \| (start|end|waiting|answered)\s*$/.exec(line)
    if (m) events.push({ t: new Date(m[1].replace(' ', 'T')).getTime(), what: m[2], event: m[3] })
  }
  if (!events.length) die('timings.md has no time lines')
  const open = new Map()
  const work = new Map()
  const helpers = new Map()
  let waited = 0
  for (const e of events) {
    const isStage = STAGES.includes(e.what)
    if (e.event === 'start' || e.event === 'waiting') open.set(`${e.event === 'waiting' ? 'w' : 's'}|${e.what}`, e.t)
    if (e.event === 'end' || e.event === 'answered') {
      const key = `${e.event === 'answered' ? 'w' : 's'}|${e.what}`
      const from = open.get(key)
      if (from === undefined) continue
      open.delete(key)
      const span = e.t - from
      if (e.event === 'answered') {
        waited += span
        if (isStage) work.set(e.what, (work.get(e.what) ?? 0) - span)
      } else if (isStage) work.set(e.what, (work.get(e.what) ?? 0) + span)
      else helpers.set(e.what, (helpers.get(e.what) ?? 0) + span)
    }
  }
  const min = ms => (Math.max(0, ms) / 60000).toFixed(1)
  const total = events.at(-1).t - events[0].t
  const active = total - waited
  const rows = STAGES.filter(s => work.has(s)).map(s => `| ${s} | ${min(work.get(s))} |`)
  const slowStage = [...work].sort((a, b) => b[1] - a[1])[0]
  const slowHelper = [...helpers].sort((a, b) => b[1] - a[1])[0]
  const text = [
    '',
    `## Summary (${stamp()})`,
    '',
    '| Stage | Minutes of work |',
    '|---|---|',
    ...rows,
    '',
    `- Start to finish: ${min(total)} min`,
    `- Waiting on the prompter: ${min(waited)} min`,
    `- Work time: ${min(active)} min`,
    slowHelper ? `- Slowest helper: ${slowHelper[0]}, ${min(slowHelper[1])} min` : '- Slowest helper: none logged',
    '',
  ].join('\n')
  appendFileSync(file, text)
  console.log(`Work time ${min(active)} min (waiting ${min(waited)} min). Slowest stage: ${slowStage ? `${slowStage[0]}, ${min(slowStage[1])} min` : 'none'}.`)
}

const [cmd, run, ...raw] = process.argv.slice(2)
if (!cmd || !run) die('usage: run-log.mjs <command> <run folder> ... (see the top of this file)')
if (!existsSync(run)) die(`run folder not found: ${run}`)
const { flags, rest } = takeFlags(raw)

if (cmd === 'summary') {
  summary(run)
  process.exit(0)
}

let state
if (cmd === 'init') {
  if (existsSync(join(run, 'pipeline.json'))) die('pipeline.json already exists. This run has started; keep using it.')
  state = { stages: { Setup: { mark: '●' } }, now: 'Setup.', helpers: [], waiting: '', blocks: [] }
  log(run, [['Setup', 'start']])
} else {
  state = load(run)
}

const times = []
switch (cmd) {
  case 'init':
    break
  case 'stage': {
    const [event, name, extra] = rest
    if (event === 'next') {
      const to = stageName(name)
      for (const [s, st] of Object.entries(state.stages)) {
        if (st.mark === '●') {
          st.mark = '✓'
          times.push([s, 'end'])
        }
      }
      state.stages[to] = { mark: '●' }
      times.push([to, 'start'])
    } else if (event === 'count') {
      const s = stageName(name)
      state.stages[s] = { mark: state.stages[s]?.mark ?? '●', count: extra ?? '' }
    } else if (MARK[event]) {
      const s = stageName(name)
      state.stages[s] = { mark: MARK[event], count: flags.count ?? state.stages[s]?.count }
      if (event === 'start' || event === 'end') times.push([s, event])
      if (event === 'fail') times.push([s, 'end'])
    } else die('stage needs start, end, fail, skip, next, or count')
    break
  }
  case 'helper': {
    const [event, ...names] = rest
    if (!MARK[event] || event === 'skip' || !names.length) die('helper needs start, end, or fail, then one or more names')
    for (const name of names) {
      const h = state.helpers.find(x => x.name === name)
      if (h) h.mark = MARK[event]
      else state.helpers.push({ name, mark: MARK[event] })
      times.push([name, event === 'start' ? 'start' : 'end'])
    }
    break
  }
  case 'wait': {
    if (!rest[0]) die('wait needs what the prompter must answer')
    state.waiting = rest[0]
    const working = STAGES.filter(s => state.stages[s]?.mark === '●')
    state.waitingFor = working.at(-1) ?? 'Your pick'
    times.push([state.waitingFor, 'waiting'])
    break
  }
  case 'answered':
    times.push([state.waitingFor ?? 'Your pick', 'answered'])
    state.waiting = ''
    delete state.waitingFor
    break
  case 'line': {
    const [key, text] = rest
    if (!key || text === undefined) die('line needs a key and its text')
    block(state, key, 'line').text = text
    break
  }
  case 'table': {
    const [key, title, cols] = rest
    if (!key || !title || !cols) die('table needs a key, a title, and its columns')
    const t = block(state, key, 'table')
    t.title = title
    t.cols = cols.split(',').map(c => c.trim()).filter(Boolean)
    break
  }
  case 'row': {
    const [key, id, label] = rest
    const t = block(state, key, 'table')
    if (!id || !label) die('row needs a table key, a row id, and its label')
    const r = t.rows.find(x => x.id === id)
    if (r) r.label = label
    else t.rows.push({ id, label, cells: {} })
    break
  }
  case 'cell': {
    const [key, id, col, value] = rest
    const t = block(state, key, 'table')
    const r = t.rows.find(x => x.id === id)
    if (!r) die(`no row "${id}" in table "${key}"`)
    if (!t.cols.includes(col)) die(`no column "${col}" in table "${key}". Columns: ${t.cols.join(', ')}`)
    r.cells[col] = value ?? ''
    break
  }
  default:
    die(`unknown command "${cmd}"`)
}

if (flags.now !== undefined) state.now = flags.now
save(run, state)
if (times.length) log(run, times)
