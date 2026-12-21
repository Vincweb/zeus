import type { JournalPayload } from '../../shared/types'
import { Refusal } from '../http'
import { bodyOf, type Handler } from './context'

/** The console of the page: what this server did, and the lines of one entry. */
export const journalEntries: Handler = ({ journal }) =>
  ({ entries: journal.list() }) satisfies JournalPayload

export const journalLines: Handler = ({ journal }, _request, url) => {
  const lines = journal.linesOf(
    Number(url.searchParams.get('id')),
    Number(url.searchParams.get('from') ?? 0) || 0,
  )
  if (!lines) throw new Refusal(404, 'this log entry no longer exists')
  return lines
}

/** Stopping names an entry of the journal, never a process. */
export const stopEntry: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  if (!context.journal.stop(Number(body.id))) {
    throw new Refusal(404, 'nothing runs under this number')
  }
  return { stopping: true }
}

/** Closing an entry that is over, or all of them: names an entry, never a process. */
export const dismissEntry: Handler = async (context, request) => {
  const body = await bodyOf(context, request)
  const closed = context.journal.dismiss(body.id === 'finished' ? 'finished' : Number(body.id))
  if (closed === 0 && body.id !== 'finished') {
    throw new Refusal(400, 'only a finished entry closes: stop it first')
  }
  return { closed }
}
