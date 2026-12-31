import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new:post -- descriptive-slug')
  process.exit(1)
}
const dir = resolve(root, 'content/posts')
mkdirSync(dir, { recursive: true })
const target = resolve(dir, slug + '.md')
const template = readFileSync(resolve(root, 'content/post-template.md'), 'utf8')
const date = new Date().toISOString().slice(0, 10)
writeFileSync(target, template.replace('YYYY-MM-DD', date), { flag: 'wx' })
console.log('Created ' + target + ' with draft: true. Review before committing to the public repository.')
