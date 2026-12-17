/**
 * Render the `hash` command output for the requested format.
 *
 * Throws an Error with `exitCode = 2` for unsupported output formats.
 */
export function resolveHashOutput(
  algorithm: string,
  bytes: number,
  digest: string,
  format: string,
): string {
  if (format === 'text') return digest
  if (format === 'json') return JSON.stringify({ algorithm, digest, bytes })
  const err = new Error(`invalid --output value "${format}"; expected "text" or "json"`) as Error & {
    exitCode?: number
  }
  err.exitCode = 2
  throw err
}
