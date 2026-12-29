#!/usr/bin/env node
/**
 * One version for the whole bundle. `node scripts/version.mjs 1.4.0` writes it everywhere;
 * without an argument it fails when two files disagree. The `x-rqeim-plugin` header tells the
 * server which package, at which version, a connection came through. It names nothing else.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const VERSION = /("version": ")(\d+\.\d+\.\d+)(")/
const HEADER = /("x-rqeim-plugin": "[a-z]+\/)(\d+\.\d+\.\d+)(")/
const PLACES = [
  ['server.json', VERSION],
  ['gemini-extension.json', VERSION],
  ['gemini-extension.json', HEADER],
  ['openai/plugin.json', VERSION],
  ['openai/mcp.json', HEADER],
  ['plugins/rqeim/.claude-plugin/plugin.json', VERSION],
  ['plugins/rqeim/.mcp.json', HEADER],
]

const next = process.argv[2]
if (next && !/^\d+\.\d+\.\d+$/.test(next)) throw new Error('usage: version.mjs [1.2.3]')
const found = PLACES.map(([file, pattern]) => {
  const path = join(root, file)
  const text = readFileSync(path, 'utf8')
  const version = pattern.exec(text)?.[2]
  if (!version) throw new Error(`${file}: no version where one is expected`)
  if (next) writeFileSync(path, text.replace(pattern, `$1${next}$3`))
  return [file, next ?? version]
})
const versions = new Set(found.map(([, version]) => version))
for (const [file, version] of found) console.log(`${version}  ${file}`)
if (versions.size > 1) {
  console.error('The versions disagree: run node scripts/version.mjs <version>')
  process.exit(1)
}
