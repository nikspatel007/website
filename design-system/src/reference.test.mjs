import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {button,field} from './design/controls.mjs'
import {contrast,describe,enableChecker} from '../public/reference.js'
import {tokens} from './design/tokens.mjs'
import {catalog} from './design/icons.mjs'

const read=path=>readFileSync(path,'utf8')
const ref=ext=>read('dist/design/reference/index.'+ext)
const html=ref('html'),md=ref('md'),index=JSON.parse(ref('json'))

test('The guide, portable reference and inventory use the same real examples',()=>{
  assert.equal(index.schemaVersion,1)
  assert.deepEqual(index.templates.map(page=>page.name),[
    'Homepage','Blog','Essay','Lens','Pursuits','Work','Photographs','Film','Contact','Link previews'])
  for(const page of index.templates){
    assert.ok(catalog.some(item=>item.name===page.mark))
    assert.ok(existsSync('../'+page.source),page.source)
    assert.ok(md.includes(page.source))
    for(const view of [html,md]){
      assert.ok(view.includes(page.example),page.name)
      assert.ok(view.includes(page.rule),page.name)
    }
  }
  for(const key of ['controls','styles','decisions'])assert.ok(existsSync('../'+index[key]))
  for(const entry of index.states)for(const view of [md,html])assert.ok(view.includes(entry.rule))
  for(const check of index.checks)for(const view of [md,html])assert.ok(view.includes(check))
  assert.equal((md.match(/^- \[ \]/gm)||[]).length,index.checks.length)
  assert.doesNotMatch(md,/<(?:script|button|svg|input)\b/)
  assert.ok(html.includes('data-action="copy" href="/design/reading/horizon.md"'))
  assert.ok(html.includes('data-action="share" href="/design/reading/#horizon"'))
  assert.ok(read('dist/design/index.md').includes('](/design/reference/)'))
  assert.ok(html.includes('data-checker hidden'))
})

test('A field retains its visible label, invalid value and recovery text',()=>{
  assert.throws(()=>field('two words','Text'),/stable/)
  assert.throws(()=>field('one',''),/visible/)
  assert.throws(()=>button(' '),/visible/)
  const sample=field('name','A & B',{value:'"<test>',error:'Try again'})
  for(const text of ['for="name">A &amp; B','id="name"','&quot;&lt;test&gt;','aria-invalid="true"',
    'aria-describedby="name-help"','id="name-help" role="status">Try again'])assert.ok(sample.includes(text),text)
  assert.match(button('Reset',{disabled:true}),/type="button" disabled/)
  assert.match(button('Check',{submit:true}),/type="submit"/)
  assert.match(button('Copy',{mark:'copy'}),/icon-copy/)
  assert.ok(read('dist/controls.css').includes('min-height:var(--target)'))
})

test('Color contrast uses full precision for decisions on both surfaces',()=>{
  assert.equal(contrast('#FFF','#000'),21)
  assert.equal(contrast(' #aAbBcC ','#ABC'),1)
  for(const invalid of ['#ffff','#000000ff','#f1', 'blue','black','#12G',null])assert.equal(contrast(invalid,'#fff'),null)
  assert.match(describe(4.4999),/only for large/)
  assert.match(describe(2.9999),/Too little/)
  assert.match(describe(4.5),/Passes/)
  assert.ok(index.colorPairs.some(pair=>pair.background==='viewer'))
  for(const {foreground,background,ratio} of index.colorPairs){
    const value=contrast(tokens.colors[foreground],tokens.colors[background])
    assert.ok(value>=4.5,foreground)
    assert.equal(ratio,Math.floor(value*100)/100)
  }
  for(const name of ['rule','underline'])assert.ok(!index.colorPairs.some(p=>p.foreground===name))
})

test('Checker starts disabled for reset, focuses the first error and recovers without a network call',()=>{
  const listeners=new Map()
  function node(value){
    const attrs=new Map(),el={value,defaultValue:value,attrs,nextElementSibling:{},
      addEventListener(key,fn){el[key]=fn},
      setAttribute(key,v){attrs.set(key,v)},removeAttribute(key){attrs.delete(key)},focus(){el.focused=true}}
    return el
  }
  const fg=node('#b93223'),bg=node('#fff'),check=node('Check'),reset=node('Reset'),output={}
  const form={hidden:true,querySelector:()=>output,querySelectorAll:q=>q==='input'?[fg,bg]:[check,reset],
    addEventListener(key,fn){listeners.set(key,fn)},reset(){fg.value=fg.defaultValue;bg.value=bg.defaultValue}}
  const submit=()=>listeners.get('submit')({preventDefault(){}})
  const type=(el,value)=>{el.value=value;el.input()}
  enableChecker(form)
  assert.ok(!form.hidden&&reset.disabled&&!check.disabled)
  assert.match(output.textContent,/Passes/)
  type(fg,'')
  assert.equal(output.textContent,'')
  assert.ok(check.disabled)
  type(fg,'bad color')
  submit()
  assert.ok(fg.focused)
  assert.equal(fg.attrs.get('aria-invalid'),'true')
  assert.match(fg.nextElementSibling.textContent,/hex/)
  type(fg,'#eee')
  assert.ok(!fg.attrs.has('aria-invalid')&&!check.disabled)
  submit()
  assert.match(output.textContent,/Too little/)
  reset.click()
  assert.match(output.textContent,/Passes/)
  assert.ok(reset.disabled)
})

test('No semantic token is shadowed and all sample spacings resolve',()=>{
  const names=new Set()
  for(const [group,values] of Object.entries(tokens)){
    if(group==='home')continue
    for(const name of Object.keys(values)){
      assert.ok(!names.has(name),name)
      names.add(name)
    }
  }
  for(const path of ['reference.css','controls.css','design/reference/index.html']){
    for(const [,name] of read('dist/'+path).matchAll(/var\(--([\w-]+)\)/g))assert.ok(names.has(name),name)
  }
})

test('Template links reserve the scrollbar gutter and load both typefaces early',()=>{
  assert.match(read('dist/reference.css'),/:root\{scrollbar-gutter:stable\}/)
  for(const font of ['news','sans']){
    assert.ok(html.includes('rel="preload" as="font" crossorigin type="font/woff2" href="/'+font+'.woff2"'))
  }
  assert.ok(html.includes('href="#templates"'))
  assert.ok(html.includes('id="templates"'))
})
