import {copyFileSync, mkdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'

// Key the artwork by the page being opened. Never inherit an image from a
// parent or publish an unused image just because it lives in the directory.
export function linkPreviews(contentDir,outDir){
  const images=JSON.parse(readFileSync(join(contentDir,'previews.json'),'utf8'))
  return route=>{
    if(!Object.hasOwn(images,route))return
    const {src,alt}=images[route]
    if(!/^\/previews\/[a-z0-9-]+\.(?:jpg|png)$/.test(src)||typeof alt!=='string'||!alt.trim())
      throw Error('Check the link preview for '+route)
    mkdirSync(join(outDir,'previews'),{recursive:true})
    copyFileSync(join(contentDir,src),join(outDir,src))
    return {src,alt}
  }
}
