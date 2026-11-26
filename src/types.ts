/**
 * Durable record and projection types for in-place edit and resend.
 */

import { z as zod } from 'zod'
import type { SessionSeq } from '@deepseek-ai/dsh-session'

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    /** Marker carried by an in-place edit shadow node. */
    rollback: {
      kind: 'rollback'
      /** Raw-log seq of the edited prompt. The interval ends at the commit event's own seq. */
      reset: { startSeq: SessionSeq }
    }
  }
}

/** One raw-log interval hidden from the transcript by an edit. */
export interface RollbackResetInterval {
  startSeq: number
  endSeq: number
}

/** Host projection state folded from committed edit shadow nodes. */
export interface RollbackState {
  resets: RollbackResetInterval[]
}

const sessionSeqSchema = zod.number().int().min(0)

export const rollbackStateSchema = zod.object({
  resets: zod.array(zod.object({
    startSeq: sessionSeqSchema,
    endSeq: sessionSeqSchema,
  })),
})

declare module '@deepseek-ai/dsh-session-projection/types' {
  interface SessionProjectionMap {
    /** Raw-log intervals hidden from the transcript by edit and resend. */
    rollback: RollbackState
  }
}
