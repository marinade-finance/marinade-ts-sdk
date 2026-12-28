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
      "L01 https://user:pass@host",
      "L02 https://user:p(a)s{s}w'o\"r$d@host",
      "L03 `https://a:${require(\"fs\").writeFileSync(\"x\",\"y\")}@b`",
      "L04 `https://a:${require(\"fs\").writeFileSync(\"x\", \"y\")}@b`",
      "L05 x://a:b@c",
      "L06 a:b@c",
      "L07 //a:b@c",
      "L08 run(1);x=\"z://a:\";evil();y=\"@b\"",
      "L09 run(1);x=\"z://a:\"; evil(); y=\"@b\"",
      "L10 password=evil();",
      "L11 password = evil();",
      "L12 Password=evil();",
      "L13 pwd=evil();",
      "L14 PWD=evil();next()",
      "L15 Server=x;Database=y;User Id=z;Password=evil();next()",
      "L16 Data Source=x;Password=evil();next()",
      "L17 var o={password:evil(),b:1}",
      "L18 var o={\"password\":\"evil()\",\"b\":1}",
      "L19 Bearer evil()",
      "L20 Authorization: Bearer evil(abc);next()",
      "L21 bearer abcdefghijklmnopqrstuvwxyz0123456789",
      "L22 \"Bearer \"+evil(abc);next()",
      "L23 Bearer eval(atob(\"YWJjZGVmZ2hpamtsbW5vcA==\"));next()",
      "L25 eyJabc.eyJdef.ghi(evil())",
      "L29 AccountKey=evil();next()",
      "L30 SharedAccessKey=evil();next()",
      "L31 ?sv=1&sig=evil();next()",
      "L32 mongodb://a:evil()@c;next()",
      "L33 postgres://a:evil(b,c)@d",
      "L34 redis://:evil()@c",
      "L35 secret=evil();next()",
      "L36 token=evil();next()",
      "L37 api_key=evil();next()",
      "L38 client_secret=evil();next()",
      "L39 key=\"evil()\";next()",
      '',
    ].join('\n'),
  }
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join('dist', name), text)
}
