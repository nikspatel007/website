import { copyFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const font = fileURLToPath(
  import.meta.resolve('@fontsource-variable/newsreader/files/newsreader-latin-standard-normal.woff2'),
)
mkdirSync('public', { recursive: true })
copyFileSync(font, 'public/news.woff2')
