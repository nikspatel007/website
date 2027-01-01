import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {decisionStudy} from '../src/design/decision.mjs'

// Reuse the web specimens and their two fonts, with no external media.
const {examples,subject}=decisionStudy(readFileSync('../../content/work.md','utf8'))
mkdirSync('public',{recursive:true})
mkdirSync('out',{recursive:true})
for (const face of ['news','sans']) copyFileSync('../dist/'+face+'.woff2','public/'+face+'.woff2')
writeFileSync('out/decisions.json',JSON.stringify({examples,subject}))
