import {catalog} from './design/icons.mjs'
import {findIcons} from './design/catalog.mjs'

const query=process.argv.slice(2).join(' ').trim()
if(!query||query==='--help'){
  console.log('Use node design-system/src/find-icon.mjs "camera lens" or --list')
}else{
  console.log(JSON.stringify(query==='--list'?catalog:findIcons(catalog,query),null,2))
}
