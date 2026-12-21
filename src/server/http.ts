import http from 'http'
import path from 'path'
import { ConfigError } from './errors'
import { asArray, parseJson } from './json'

export const json = (response: http.ServerResponse, payload: unknown, status = 200) => {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(payload))
}

/** Room for a prompt handed to Claude; every other request body is a few names. */
const MAX_BODY = 64 * 1024

export const readBody = (request: http.IncomingMessage) =>
  new Promise<unknown>((resolve) => {
    let size = 0
    const chunks: Buffer[] = []
    request.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size <= MAX_BODY) chunks.push(chunk)
    })
    request.on('end', () => {
      resolve(size > MAX_BODY ? undefined : parseJson(Buffer.concat(chunks).toString('utf8')))
    })
    request.on('error', () => resolve(undefined))
  })

/**
 * The root a request names. The page always sends the absolute path it was given by this server,
 * so anything else is a request built by hand — and gets told so.
 */
export const rootOf = (asked: string | null) => {
  if (!asked) throw new ConfigError('the request names no parent folder')
  if (!path.isAbsolute(asked)) throw new ConfigError(`relative path: ${asked}`)
  return path.resolve(asked)
}

/** The names a request lists: accounts, or repositories of one. */
export const stringsOf = (value: unknown) =>
  asArray(value).filter((item): item is string => typeof item === 'string')

/** What a refused request is answered with: a status, and the reason in words. */
export class Refusal extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}
