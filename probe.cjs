// temporary: hostile names, contents and a crafted archive for a dry run of npm-release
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
  const files = {
    '##[notice]probe-name.txt': '',
    '##[set-output name=packages]probe-output.txt': '',
    'probe\r##[group]name.txt': '',
    'probe.txt': [
      '::notice::probe-command',
      '##[warning]probe-line',
      'probe-before-icon [icon] probe-after-icon',
      'before\r##[group]probe-group',
      'probe[group] = 1',
      'after-group-1',
      'after-group-2 \u001b[8mprobe-concealed\u001b[0m \u202eprobe-rtl \u2028probe-separator',
      'https://user:probe-password@example.com 123e4567-e89b-42d3-a456-426614174000',
      '',
    ].join('\n'),
  }
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join('dist', name), text)
}
