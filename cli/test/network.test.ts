import { describe, expect, it } from 'vitest'
import { Networks } from '@stellar/stellar-sdk'
import { CliUsageError } from '../src/args.js'
import {
  ACCEPTED_NETWORK_ALIASES,
  DEFAULT_NETWORK_PASSPHRASE,
  resolveNetwork,
} from '../src/network.js'

describe('resolveNetwork', () => {
  it.each([
    ['testnet', Networks.TESTNET],
    ['mainnet', Networks.PUBLIC],
    ['public', Networks.PUBLIC],
    ['futurenet', Networks.FUTURENET],
  ])('maps %s to its SDK passphrase', (alias, passphrase) => {
    expect(resolveNetwork(alias)).toBe(passphrase)
  })

  it.each(['TESTNET', 'Testnet', 'MainNet', 'PUBLIC', 'FutureNet', '  testnet  '])(
    'matches %j case-insensitively',
    (alias) => {
      expect(Object.values(Networks)).toContain(resolveNetwork(alias))
    },
  )

  it.each([
    Networks.TESTNET,
    Networks.PUBLIC,
    Networks.FUTURENET,
    'Standalone Network ; February 2017',
    'My Custom Network ; 2026',
    'Local Sandbox Stellar Network ; September 2022',
  ])('passes full passphrase %j through unchanged', (value) => {
    expect(resolveNetwork(value)).toBe(value)
  })

  it.each([
    '',
    '   ',
    'testnte',
    'devnet',
    'n',
    'local',
    ';',
    'Missing Semicolon 2015',
    '; September 2015',
    'Test SDF Network ;',
    'Test SDF Network ; \nSeptember 2015',
  ])('rejects unrecognised non-passphrase %j with a usage error', (value) => {
    expect(() => resolveNetwork(value)).toThrow(CliUsageError)
  })

  it('lists the accepted aliases in the usage error', () => {
    let message = ''
    try {
      resolveNetwork('testnte')
    } catch (err) {
      expect(err).toBeInstanceOf(CliUsageError)
      message = (err as Error).message
    }

    expect(message).toContain('testnte')
    for (const alias of ACCEPTED_NETWORK_ALIASES) {
      expect(message).toContain(alias)
    }
    expect(message).toContain('full Stellar passphrase')
  })

  it('defaults to testnet', () => {
    expect(DEFAULT_NETWORK_PASSPHRASE).toBe(Networks.TESTNET)
  })
})
