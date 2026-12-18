import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { detect } from './detect'

const STAGES = ['Validate', 'Think', 'Plan', 'Build', 'Review', 'Ship']

// knightstack's own table. Resume skills (catch-up, takeover…) move no stage.
const STAGE_OF: Record<string, number> = {
  'grill-my-idea': 0,
  'grill-me': 1, grilling: 1, reframe: 1,
  'to-spec': 2, 'to-tickets': 2, wayfinder: 2,
  implement: 3, 'implement-spec': 3, tdd: 3, prototype: 3, 'diagnosing-bugs': 3, ponytail: 3,
  review: 4, deslop: 4, 'blast-radius': 4, 'thermo-nuclear-review': 4,
  'file-pr': 5, pr: 5, 'babysit-pr': 5, 'full-stop': 5, 'full-send': 5,
}

const MOVES = /\bgit\s+(commit|push|switch|checkout|merge|rebase|reset)\b|\bgh\s+(pr|issue)\s+(create|merge|close|edit|reopen|ready)\b/

const found = atom({ plugin: 'knightstack', key: 'found' } as const, null, { shape: 'found-1' })
const ran = atom({ plugin: 'knightstack', key: 'ran' } as const, null, { shape: 'ran-1' })
const isHidden = atom({ plugin: 'knightstack', key: 'isHidden' } as const, false)

let isLooking = false
let isStale = false

const look = async ($: EngineInterface) => {
  if (isLooking) {
    isStale = true
    return
  }
  isLooking = true
  try {
    do {
      isStale = false
      const now = await detect($)
      await update($, found, () => now)
    } while (isStale)
  } catch (error) {
    $.ui.log(`knightstack: ${String(error)}`, { to: 'debug' })
  } finally {
    isLooking = false
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'stage', description: 'Show or hide the knightstack stage above the prompt' })
    void look($)
    // Only an open PR changes while nothing happens here (checks, a merge).
    $.clock.every(120_000, async () => {
      if ((await read($, found))?.stage === 5) await look($)
    })

    return next(e)
  })

  on('command.run', { command: 'stage' }, async $ => {
    const wasHidden = await read($, isHidden)
    await update($, isHidden, () => !wasHidden)
    if (wasHidden) void look($)

    return { text: wasHidden ? 'Stage shown.' : 'Stage hidden. /stage brings it back.' }
  })

  on('skill.prompt', async ($, e, next) => {
    const [plugin, name] = e.skill.includes(':') ? e.skill.split(':') : [e.pluginName, e.skill]
    const stage = plugin === 'knightstack' && name ? STAGE_OF[name] : undefined
    if (stage !== undefined && name) {
      const key = (await read($, found))?.key ?? ''
      await update($, ran, () => ({ stage, skill: name, key }))
    }

    return next(e)
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const result = await next(e)
    if (MOVES.test(e.command)) void look($)

    return result
  })

  on('turn.complete', ($, e, next) => {
    void look($)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const repo = await read($, found)
    const skill = await read($, ran)
    if (e.props.hasSurvey || repo === null || (await read($, isHidden))) return next(e)

    // A skill run here says more than the repo can, until the repo moves on.
    const live = skill !== null && skill.key === repo.key ? skill : null
    const current = live?.stage ?? repo.stage
    const { Box, Link, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        <Box flexWrap="wrap" columnGap="sm">
          {STAGES.map((name, i) =>
            i === current ? (
              <Text color="claude" weight="bold">● {name}</Text>
            ) : (
              <Text dimColor>○ {name}</Text>
            ),
          )}
        </Box>
        <Box flexWrap="wrap" columnGap="sm">
          {live && <Text dimColor>from {live.skill}</Text>}
          {repo.url ? <Link href={repo.url} label={repo.detail} /> : <Text dimColor>{repo.detail}</Text>}
          {!live && repo.next !== '' && <Text dimColor>Next → {repo.next}</Text>}
          {repo.isPartial && <Text color="warning">GitHub unreachable, may be out of date</Text>}
        </Box>
      </Box>
    )
  })
}
