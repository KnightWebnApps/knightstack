import type { EngineInterface } from 'claude-code'

import type { Found } from '../types'

// Mirrors "Find the stage" in knightstack's own SKILL.md: read-only checks, in
// that order, first match wins. Change them together.

type Issue = { number: number; title: string; url: string; body: string; labels: { name: string }[] }
type Check = { status?: string; conclusion?: string; state?: string }
type Pr = { number: number; title: string; url: string; state: string; isDraft: boolean; statusCheckRollup: Check[] | null }

const BAD = /^(FAILURE|ERROR|TIMED_OUT|CANCELLED|ACTION_REQUIRED|STARTUP_FAILURE)$/

async function run($: EngineInterface, ...argv: string[]) {
  try {
    const { exitCode, stdout, stderr } = await $.process.run(argv, { timeoutMs: 15_000 })
    return { ok: exitCode === 0, out: stdout.trim(), err: stderr }
  } catch (error) {
    return { ok: false, out: '', err: String(error) }
  }
}

async function list($: EngineInterface, path: string) {
  try {
    return await $.fs.list(path)
  } catch {
    return []
  }
}

async function text($: EngineInterface, path: string) {
  try {
    return await $.fs.read(path)
  } catch {
    return ''
  }
}

const checksOf = (checks: Check[]) => {
  const failing = checks.filter(c => BAD.test(c.conclusion || c.state || '')).length
  const pending = checks.filter(c => (c.status ? c.status !== 'COMPLETED' : c.state === 'PENDING')).length
  if (failing > 0) return `, ${failing} failing check${failing === 1 ? '' : 's'}`
  if (pending > 0) return ', checks running'
  return checks.length > 0 ? ', checks pass' : ''
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export async function detect($: EngineInterface): Promise<Found | null> {
  const top = await run($, 'git', 'rev-parse', '--show-toplevel')
  if (!top.ok) return null
  const root = top.out

  const [branchRun, defaultRun, sha, remote] = await Promise.all([
    run($, 'git', 'branch', '--show-current'),
    run($, 'git', 'rev-parse', '--abbrev-ref', 'origin/HEAD'),
    run($, 'git', 'rev-parse', 'HEAD'),
    run($, 'git', 'remote', '-v'),
  ])
  const branch = branchRun.out
  const base = defaultRun.ok ? defaultRun.out : 'origin/main'
  const isDefault = branch === base.replace(/^origin\//, '')
  const hasGitHub = remote.out.includes('github.com')
  let isPartial = false

  const at = (stage: number | null, detail: string, next: string, url: string | null = null, mark = ''): Found => ({
    stage, detail, next, url, isPartial, key: `${branch}:${stage}:${mark}`,
  })

  // 1. A PR for this branch.
  if (hasGitHub && branch !== '' && !isDefault) {
    const view = await run($, 'gh', 'pr', 'view', '--json', 'number,title,url,state,isDraft,statusCheckRollup')
    if (view.ok) {
      const pr = JSON.parse(view.out) as Pr
      const mark = `${sha.out}:${pr.state}`
      if (pr.state === 'OPEN') {
        const kind = pr.isDraft ? 'draft PR' : 'PR'
        return at(5, `${kind} #${pr.number}${checksOf(pr.statusCheckRollup ?? [])}`, 'babysit-pr', pr.url, mark)
      }
      if (pr.state === 'MERGED') return at(5, `PR #${pr.number} merged`, '', pr.url, mark)
    } else if (!/no pull requests found/i.test(view.err)) {
      isPartial = true
    }
  }

  // 2. Commits ahead of the default branch.
  const ahead = Number((await run($, 'git', 'rev-list', '--count', `${base}..HEAD`)).out) || 0
  if (ahead > 0) return at(4, `${count(ahead, 'commit')}, no PR`, 'review')

  // 3–5. Tickets, a spec without tickets, a wayfinder map: GitHub, then .scratch.
  let specs: { name: string; url: string | null }[] = []
  let maps: { name: string; url: string | null }[] = []
  let ready: { name: string; url: string | null }[] = []
  if (hasGitHub) {
    const issues = await run($, 'gh', 'issue', 'list', '--state', 'open', '--limit', '100', '--json', 'number,title,url,body,labels')
    if (issues.ok) {
      for (const issue of JSON.parse(issues.out) as Issue[]) {
        const labels = issue.labels.map(label => label.name)
        const one = { name: `#${issue.number}`, url: issue.url }
        if (labels.includes('wayfinder:map')) maps.push(one)
        // to-spec labels the spec ready-for-agent too: its headings tell it apart.
        else if (/^## User Stories/m.test(issue.body) && /^## Problem Statement/m.test(issue.body)) specs.push(one)
        else if (labels.includes('ready-for-agent')) ready.push(one)
      }
    } else {
      isPartial = true
    }
  }
  for (const feature of await list($, `${root}/.scratch`)) {
    if (feature.kind !== 'dir') continue
    const folder = `${root}/.scratch/${feature.name}`
    const names = (await list($, folder)).map(entry => entry.name)
    const tickets = (await list($, `${folder}/issues`)).filter(entry => entry.name.endsWith('.md'))
    const bodies = await Promise.all(tickets.map(ticket => text($, `${folder}/issues/${ticket.name}`)))
    const open = bodies.filter(body => !/^\W*Status:\W*(resolved|done|closed|wontfix)/im.test(body))
    const one = { name: feature.name, url: null }
    if (names.includes('map.md')) {
      if (open.length > 0 || tickets.length === 0) maps.push(one)
    } else if (open.length > 0) {
      ready.push(...open.map(() => one))
    } else if (names.includes('spec.md') && tickets.length === 0) {
      specs.push(one)
    }
  }
  if (ready.length > 0) return at(3, `${count(ready.length, 'ticket')} ready`, ready.length > 1 ? 'implement-spec' : 'implement', ready[0]?.url)
  if (specs[0]) return at(2, `spec ${specs[0].name}, no tickets`, 'to-tickets', specs[0].url)
  if (maps[0]) return at(2, `wayfinder map ${maps[0].name}`, 'wayfinder', maps[0].url)

  // 6. An idea brief and its verdict.
  let tested: Found | null = null
  for (const brief of await list($, `${root}/docs/ideas`)) {
    if (!brief.name.endsWith('.md')) continue
    const verdict = /\*\*Verdict:\*\*\s*(Build|Test first)\b(?!\s*\/)/i.exec(await text($, `${root}/docs/ideas/${brief.name}`))?.[1]
    const name = brief.name.replace(/\.md$/, '')
    if (verdict?.toLowerCase() === 'build') return at(1, `idea ${name}: build`, 'grill-me')
    if (verdict) tested ??= at(0, `idea ${name}: run its test first`, 'grill-my-idea')
  }
  if (tested) return tested

  // 7. Nothing.
  return at(null, 'nothing in progress', 'grill-my-idea or grill-me')
}
