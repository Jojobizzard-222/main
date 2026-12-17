import { Networks } from '@stellar/stellar-sdk'
import { CliUsageError } from './args.js'

/** Network used when `--network` is not given. */
export const DEFAULT_NETWORK_PASSPHRASE: string = Networks.TESTNET

const NETWORK_ALIASES: Record<string, string> = {
  testnet: Networks.TESTNET,
  mainnet: Networks.PUBLIC,
  public: Networks.PUBLIC,
  futurenet: Networks.FUTURENET,
}

/** Accepted `--network` aliases, in help and error message order. */
export const ACCEPTED_NETWORK_ALIASES: readonly string[] = [
  'testnet',
  'mainnet',
  'public',
  'futurenet',
]

const MAX_PASSPHRASE_LENGTH = 256

/**
 * Checks whether a value has the shape of a full Stellar network passphrase:
 * printable ASCII text with a semicolon separating two non-empty parts
 * (for example `Test SDF Network ; September 2015`).
 */
export function isStellarPassphrase(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > MAX_PASSPHRASE_LENGTH) return false
  if (!/^[\x20-\x7E]+$/.test(trimmed)) return false
  const separator = trimmed.indexOf(';')
  if (separator === -1) return false
  return trimmed.slice(0, separator).trim().length > 0 && trimmed.slice(separator + 1).trim().length > 0
}

/**
 * Resolves a `--network` value to a Stellar network passphrase.
 *
 * `testnet`, `mainnet` (or `public`) and `futurenet` map to the
 * `@stellar/stellar-sdk` `Networks.*` passphrases, matched case-insensitively
 * and ignoring surrounding whitespace. Any other value is accepted unchanged
 * only when it has the shape of a full Stellar passphrase (printable ASCII
 * with a semicolon separating two non-empty parts). Unrecognised values that
 * are not passphrases throw a `CliUsageError` that lists the accepted aliases.
 */
export function resolveNetwork(value: string): string {
  const alias = NETWORK_ALIASES[value.trim().toLowerCase()]
  if (alias) return alias
  if (isStellarPassphrase(value)) return value
  throw new CliUsageError(
    `invalid --network value "${value}"; accepted values are ${ACCEPTED_NETWORK_ALIASES.join(', ')}, or a full Stellar passphrase such as "${Networks.TESTNET}"`,
  )
}
