import type { StudentStatus, StudentStatusSnapshot } from '../_types'

interface StatusInput {
  hasActiveSession: boolean
  hasActiveExit: boolean
  exitIsOverdue: boolean
}

/**
 * Resolves student status from attendance and exit pass state.
 * Priority: overdue > on_exit > in_class > no_session
 */
export function resolveStatus(input: StatusInput): StudentStatus {
  const { hasActiveSession, hasActiveExit, exitIsOverdue } = input

  if (exitIsOverdue) return 'overdue'
  if (hasActiveExit) return 'on_exit'
  if (hasActiveSession) return 'in_class'
  return 'no_session'
}

/**
 * Derives StatusInput from a snapshot so hooks can call resolveStatus
 * without manually decomposing the snapshot.
 */
export function resolveStatusFromSnapshot(snapshot: StudentStatusSnapshot): StudentStatus {
  return resolveStatus({
    hasActiveSession: !!snapshot.sessionId,
    hasActiveExit: !!snapshot.exitPassId && snapshot.status !== 'overdue',
    exitIsOverdue: snapshot.status === 'overdue',
  })
}

/**
 * Returns time remaining (or overdue) for an expected-back ISO timestamp.
 * Used by LocationBlock to show "X minutes remaining" or "X minutes overdue".
 */
export function getTimeRemaining(expectedBackIso: string): {
  minutes: number
  isOverdue: boolean
} {
  const expected = new Date(expectedBackIso).getTime()
  const now = Date.now()
  const diffMs = expected - now
  const minutes = Math.abs(Math.round(diffMs / 60_000))

  return {
    minutes,
    isOverdue: diffMs < 0,
  }
}
