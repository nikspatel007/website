import {readFileSync} from 'node:fs'

// Shared by the CSS generator, the guide and tools that read plain JSON.
export const tokens = JSON.parse(readFileSync(new URL('../../tokens.json', import.meta.url), 'utf8'))

const declarations = group => Object.entries(group).map(([key,value])=>'--'+key+':'+value+';').join('')
const {home,...global} = tokens
export const tokenCSS = ':root{'+Object.values(global).map(declarations).join('')+'}\n'+
  Object.entries(home).map(([breakpoint,values])=>{
    const rule='.home{'+declarations(values)+'}'
    return breakpoint==='default'?rule:'@media'+breakpoint+'{'+rule+'}'
  }).join('\n')+'\n'
