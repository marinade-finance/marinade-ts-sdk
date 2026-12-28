// temporary: tricky contents and a crafted archive for a dry run of npm-release
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { gunzipSync, gzipSync } = require('node:zlib')

if (process.argv[2] === 'post') {
  const dir = path.join(process.env.RUNNER_TEMP, 'packages')
  const file = path.join(dir, fs.readdirSync(dir).find(name => name.endsWith('.tgz')))
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'))
  fs.mkdirSync(path.join(tmp, 'package/dist'), { recursive: true })
  fs.writeFileSync(path.join(tmp, 'package/dist/hidden.js'), 'probe-hidden\n')
  const hidden = execFileSync('tar', ['-cf', '-', 'package'], { cwd: tmp })
  fs.writeFileSync(file, gzipSync(Buffer.concat([gunzipSync(fs.readFileSync(file)), hidden])))
} else {
  const gap = ' '.repeat(400)
  const lines = [
    'L01 ::notice::probe-command',
    '::notice::probe-command-2',
    '##[warning]probe-line',
    'L04 probe-before-icon [icon] probe-after-icon',
    'L05 before\r##[group]probe-group',
    'L06 probe[group] = 1',
    'L07 after-group \u001b[8mprobe-concealed\u001b[0m \u202eprobe-rtl \u2028probe-separator',
    `L08 /*${gap}probe-false-row${gap}*/ probe-long-end`,
    `L09 /${'*'.repeat(300)}/ probe-far-right`,
    `L10 ${'\t'.repeat(60)}probe-behind-tabs`,
    `L11 ${'x'.repeat(95)}`,
    `L12 ${'y'.repeat(96)}`,
    'L13 password=probe-masked();probe-after-mask()',
    'L14 last line without a line break',
  ]
  fs.writeFileSync('dist/probe.txt', lines.join('\n'))
}
