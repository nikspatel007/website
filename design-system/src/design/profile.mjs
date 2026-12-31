import {marked} from 'marked'

export function contactMarkdown(profile){
  const connections=new Map()
  marked.walkTokens(marked.lexer(profile), token=>{
    if(token.type==='link') connections.set(token.text,token.href)
  })
  function contactLink(name) {
    const url=connections.get(name)
    if(!url)throw Error('Missing '+name+' in content/profile.md')
    const address=new URL(url)
    if(address.protocol!==(name==='Email'?'mailto:':'https:'))throw Error('Check the link for '+name)
    return '['+(name==='Email'?address.pathname:name)+']('+url+')'
  }
  return '# Contact\n\n'+contactLink('Email')+'\n\n'+
    ['LinkedIn','X','GitHub'].map(name=>'- '+contactLink(name)).join('\n')
}
