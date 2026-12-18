/** What the repo itself says, by knightstack's "Find the stage" checks. */
export type Found = {
  /** 0 Validate … 5 Ship; null when nothing in the repo places it. */
  stage: number | null
  detail: string
  next: string
  url: string | null
  /** True when GitHub could not be read, so a PR or ticket may be missing. */
  isPartial: boolean
  /** Changes when the work moves on: that is when a skill's say expires. */
  key: string
}

/** The last stage skill run in this session. */
export type Ran = { stage: number; skill: string; key: string }

declare module 'claude-code' {
  interface PluginState {
    'knightstack': {
      found: Shaped<Found | null>
      ran: Shaped<Ran | null>
      isHidden: boolean
    }
  }
}
