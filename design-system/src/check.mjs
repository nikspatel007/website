// Run the three independent suites and check a throwaway site build. The
// personal site generator's --prepare mode would rewrite a tracked HTML file.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildPersonal} from '../../scripts/build-personal-site.mjs'
const root=fileURLToPath(new URL('../../',import.meta.url))
const run=args=>execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd:root,stdio:'inherit'})
run(['test','--prefix','design-system'])
run(['run','test:content'])
run(['test','--prefix','design-system/films'])
const outDir=mkdtempSync(join(tmpdir(),'nik-design-'))
try{
  const {catalog}=buildPersonal({outDir})
  const read=file=>readFileSync(join(outDir,file),'utf8')
  assert.equal(read('tokens.css'),readFileSync(join(root,'design-system/dist/design/tokens.css'),'utf8'))
  const paths=[catalog.profile,...catalog.sections,...catalog.articles].map(item=>new URL(item.url).pathname)
  for(const route of paths){
    const html=read(route+'index.html')
    assert.ok(read(route+'index.md').startsWith('# '),route)
    assert.equal((html.match(/<h1\b/g)||[]).length,1,route)
    assert.doesNotMatch(html,/\/design\/|data-checker|mark-study|nav-choices|reference\.js/)
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1])
    assert.equal(new Set(ids).size,ids.length,route)
    for(const [,ref] of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)){
      const target=new URL(ref,catalog.site)
      const file=target.pathname+(target.pathname.endsWith('/')?'index.html':'')
      const asset=existsSync(join(outDir,file))||existsSync(join(root,'public',file))
      assert.ok(asset,route+' has a missing target '+ref)
      if(target.hash&&file.endsWith('.html'))assert.ok(read(file).includes('id="'+target.hash.slice(1)+'"'),ref)
    }
    for(const image of html.match(/<img\b[^>]*>/g)||[])assert.match(image,/\salt="[^"]*"/,route)
  }
  console.log('Checked shared tokens, page structure, local assets, links and Markdown for '+paths.length+' pages.')
}finally{rmSync(outDir,{recursive:true,force:true})}
