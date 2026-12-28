const fs = require('fs')
fs.writeFileSync('dist/##[notice]probe-name.txt', '')
fs.writeFileSync('dist/##[set-output name=packages]probe-output.txt', '')
fs.writeFileSync(
  'dist/probe.txt',
  '::notice::probe-line\n##[warning]probe-line\ntext\r::notice::probe-cr\r##[error]probe-cr\r##[group]probe-group\n\u001b[8mprobe-ansi\u001b[0m\n',
)
