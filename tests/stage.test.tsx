import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'knightstack',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 }, view: {},
  },
} as const

let clock: ReturnType<typeof mock.clock>
type Out = { out?: string; err?: string; code?: number }

const world = (on: any, answers: Record<string, Out>, files: Record<string, string> = {}) => {
  clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'stage' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('turn.complete', () => ({ text: '' }))
  on('skill.prompt', (_: any, e: any) => ({ text: e.text }))
  on('process.run', (_: any, e: any) => {
    const line = e.argv.join(' ')
    const hit = Object.keys(answers).find(start => line.startsWith(start))
    const { out = '', err = '', code = hit ? 0 : 1 } = hit ? answers[hit]! : {}
    return { value: { exitCode: code, stdout: out, stderr: err, isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('fs.list', (_: any, e: any) => {
    const under = Object.keys(files).filter(p => p.startsWith(`${e.path}/`)).map(p => p.slice(e.path.length + 1))
    const names = [...new Set(under.map(p => p.split('/')[0]!))]
    return { value: names.map(name => ({ name, kind: under.includes(name) ? 'file' : 'dir', size: 1, mtimeMs: 0 })) }
  })
  on('fs.read', (_: any, e: any) => ({ value: files[e.path] ?? '' }))
}

const REPO = {
  'git rev-parse --show-toplevel': { out: '/r' },
  'git branch': { out: 'feat' },
  'git rev-parse --abbrev-ref': { out: 'origin/main' },
  'git rev-parse HEAD': { out: 'abc' },
  'git remote': { out: 'origin git@github.com:x/y.git' },
  'git rev-list': { out: '0' },
  'gh pr view': { code: 1, err: 'no pull requests found for branch "feat"' },
  'gh issue list': { out: '[]' },
}

const shown = async ($: any, surface: string = 'desktop') => {
  await $.session.start({ cwd: '/r', surface: 'desktop', isInteractive: true })
  await clock.settle() // the look is not awaited by session.start
  const ui = await $.ui.mount({ ...BAND, surface })
  const stage = (await ui.find({ type: 'Text', text: /●/ }))?.text
  return { ui, stage, has: async (text: RegExp) => (await ui.find({ text })) !== undefined }
}

const pr = (over: object) => ({
  out: JSON.stringify({ number: 12, title: 't', url: 'https://github.com/x/y/pull/12', state: 'OPEN', isDraft: false, statusCheckRollup: [], ...over }),
})
const issue = (labels: string[], body = '') => ({
  number: 7, title: 't', url: 'https://github.com/x/y/issues/7', body, labels: labels.map(name => ({ name })),
})

test('an open PR is Ship, on every surface', async ($, on) => {
  world(on, { ...REPO, 'gh pr view': pr({ statusCheckRollup: [{ status: 'COMPLETED', conclusion: 'FAILURE' }] }) })
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile']) {
    const { ui, stage, has } = await shown($, surface)
    expect(stage).toBe('● Ship')
    expect(await has(/1 failing check/)).toBe(true)
    await ui.unmount()
  }
})

test('commits without a PR are Review', async ($, on) => {
  world(on, { ...REPO, 'git rev-list': { out: '3' } })
  expect((await shown($)).stage).toBe('● Review')
})

test('ready tickets are Build', async ($, on) => {
  world(on, { ...REPO, 'gh issue list': { out: JSON.stringify([issue(['ready-for-agent'])]) } })
  expect((await shown($)).stage).toBe('● Build')
})

test('a spec labelled ready-for-agent is still Plan', async ($, on) => {
  const body = '## Problem Statement\n\nx\n\n## User Stories\n\n1. y'
  world(on, { ...REPO, 'gh issue list': { out: JSON.stringify([issue(['ready-for-agent'], body)]) } })
  const { stage, has } = await shown($)
  expect(stage).toBe('● Plan')
  expect(await has(/to-tickets/)).toBe(true)
})

test('local tickets count until resolved', async ($, on) => {
  world(on, { ...REPO, 'git remote': { out: '' } }, {
    '/r/.scratch/a/spec.md': 'x',
    '/r/.scratch/a/issues/01-x.md': '**Status:** resolved',
    '/r/.scratch/a/issues/02-y.md': '**Status:** ready-for-agent',
  })
  const { stage, has } = await shown($)
  expect(stage).toBe('● Build')
  expect(await has(/1 ticket ready/)).toBe(true)
})

test('a Build brief is Think', async ($, on) => {
  world(on, REPO, { '/r/docs/ideas/shop.md': '**Verdict:** Build (2026-01-01)' })
  expect((await shown($)).stage).toBe('● Think')
})

test('a GitHub failure says so and is not read as no PR', async ($, on) => {
  world(on, { ...REPO, 'gh pr view': { code: 1, err: 'error connecting to api.github.com' }, 'git rev-list': { out: '1' } })
  expect(await (await shown($)).has(/GitHub unreachable/)).toBe(true)
})

test('a running skill leads until the repo moves on', async ($, on) => {
  const answers: Record<string, Out> = { ...REPO, 'git rev-list': { out: '2' } }
  world(on, answers)
  const { ui, stage } = await shown($)
  expect(stage).toBe('● Review')
  await $.skill.prompt({ skill: 'knightstack:implement', text: '' })
  expect((await ui.find({ type: 'Text', text: /●/ }))?.text).toBe('● Build')
  // Another plugin's skill of the same name moves nothing.
  await $.skill.prompt({ skill: 'other:review', text: '' })
  expect((await ui.find({ type: 'Text', text: /●/ }))?.text).toBe('● Build')

  answers['gh pr view'] = pr({})
  await $.turn.complete({ reason: 'answer' } as any)
  await clock.settle()
  expect((await ui.find({ type: 'Text', text: /●/ }))?.text).toBe('● Ship')
})

test('outside a git repo nothing is drawn', async ($, on) => {
  world(on, {})
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  expect((await shown($)).stage).toBe(undefined)
})

test('/stage hides the row and brings it back', async ($, on) => {
  world(on, { ...REPO, 'git rev-list': { out: '1' } })
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  const { ui, stage } = await shown($)
  expect(stage).toBe('● Review')
  const toggle = () => $.command.run({ command: 'stage', args: '' } as any)
  await toggle()
  expect(await ui.find({ type: 'Text', text: /●/ })).toBe(undefined)
  await toggle()
  expect((await ui.find({ type: 'Text', text: /●/ }))?.text).toBe('● Review')
})
