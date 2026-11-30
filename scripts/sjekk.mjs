// `npm run sjekk`: kjører alle automatiske kontroller og skriver en samlet oversikt.
// Alle steg kjøres selv om ett feiler, slik at oversikten viser hele bildet.
import { spawnSync } from 'node:child_process'
import { createConnection } from 'node:net'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const backend = join(root, 'backend')
const frontend = join(root, 'frontend')
const e2ePorts = [
  Number(process.env.E2E_API_PORT ?? 8110),
  Number(process.env.E2E_WEB_PORT ?? 5190),
]

const portInUse = port => new Promise(resolve => {
  const socket = createConnection({ host: 'localhost', port })
  socket.once('connect', () => { socket.destroy(); resolve(true) })
  socket.once('error', () => resolve(false))
})

const steps = [
  ['Backend: avhengigheter', backend, 'uv sync --locked'],
  ['Backend: tester (pytest)', backend, 'uv run --locked pytest'],
  ['Backend: lint (ruff check)', backend, 'uv run --locked ruff check .'],
  ['Backend: formatering (ruff format)', backend, 'uv run --locked ruff format --check .'],
  ['Frontend: avhengigheter', frontend, 'npm ci'],
  ['Frontend: lint (oxlint)', frontend, 'npm run lint'],
  ['Frontend: tester (vitest)', frontend, 'npm test'],
  ['Frontend: typesjekk og bygg', frontend, 'npm run build'],
  ['Nettleser for e2e (Playwright)', frontend, 'npm exec --no -- playwright install chromium'],
  ['Nettlesertester (Playwright e2e)', frontend, 'npm run e2e', 'ports'],
]

const results = []
for (const [name, cwd, command, needs] of steps) {
  console.log(`\n=== ${name}: ${command}`)
  if (needs === 'ports') {
    if (e2ePorts.some(port => !Number.isInteger(port) || port < 1 || port > 65535)
      || e2ePorts[0] === e2ePorts[1]) {
      const note = 'E2E_API_PORT og E2E_WEB_PORT må være ulike heltall fra 1 til 65535'
      results.push([name, 'FEILET', note])
      continue
    }
    const busy = []
    for (const port of e2ePorts) if (await portInUse(port)) busy.push(port)
    if (busy.length) {
      const note = `testport ${busy.join(' og ')} er opptatt. Velg ledige porter med E2E_API_PORT og E2E_WEB_PORT`
      console.log(`Hoppet over: ${note}.`)
      results.push([name, 'IKKE KJØRT', note])
      continue
    }
  }
  const started = Date.now()
  const run = spawnSync(command, { cwd, shell: true, stdio: 'inherit' })
  const seconds = ((Date.now() - started) / 1000).toFixed(0)
  results.push([name, run.status === 0 ? 'OK' : 'FEILET', `${seconds} s`])
}

console.log('\n=== Samlet oversikt')
const width = Math.max(...results.map(([name]) => name.length))
for (const [name, status, note] of results) console.log(`${name.padEnd(width)}  ${status.padEnd(10)}  ${note}`)
const failed = results.filter(([, status]) => status !== 'OK').length
console.log(failed ? `\n${failed} av ${results.length} steg besto ikke.` : `\nAlle ${results.length} steg besto.`)
process.exit(failed ? 1 : 0)
