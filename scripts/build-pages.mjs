import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const base = '/stack-by-ai/'
const baseSegments = base.split('/').filter(Boolean).length

execSync('npx tsc --noEmit', { stdio: 'inherit' })
execSync('npx vite build', { stdio: 'inherit', env: { ...process.env, VITE_BASE: base } })

const dist = resolve('dist')
writeFileSync(resolve(dist, '.nojekyll'), '')

writeFileSync(
  resolve(dist, '404.html'),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Stack by AI</title>
    <script>
      ;(function (l) {
        var baseSegments = ${baseSegments}
        l.replace(
          l.protocol + '//' + l.hostname + (l.port ? ':' + l.port : '') +
            l.pathname.split('/').slice(0, 1 + baseSegments).join('/') + '/?/' +
            l.pathname.slice(1).split('/').slice(baseSegments).join('/').replace(/&/g, '~and~') +
            (l.search ? '&' + l.search.slice(1).replace(/&/g, '~and~') : '') +
            l.hash,
        )
      })(window.location)
    </script>
  </head>
  <body></body>
</html>
`,
)
