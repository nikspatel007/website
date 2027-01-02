import {Marked, Renderer} from 'marked'
import {studyRenderer} from './study.mjs'
import {strawberryStudy} from './strawberry.mjs'
import {htmlText} from '../writing.mjs'

export function safeHref(href) {
  if (typeof href !== 'string' || /[\s\\\u0000-\u001f]/.test(href)) return false
  if (/^https:\/\//i.test(href)) {
    try { const u = new URL(href); return u.protocol === 'https:' && Boolean(u.hostname) && !u.username && !u.password } catch { return false }
  }
  return /^\/(?!\/)/.test(href) || /^#[\w-]+$/.test(href) || /^mailto:[^@/?#]+@[^@/?#]+$/i.test(href)
}
// Notes are single Markdown lines. Tokenize their contents so links and raw
// markup go through exactly the same validation as ordinary paragraphs.
function footnotes(definitions,citations){
  return [
    {
      name:'sourceNote',level:'block',
      start(src){return src.match(/\n\[\^[\w-]+\]: /)?.index},
      tokenizer(src){
        const m=/^\[\^([\w-]+)\]:[ \t]+([^\n]+)(?:\n|$)/.exec(src)
        if(!m)return
        if(definitions.has(m[1]))throw Error('Duplicate note '+m[1])
        definitions.set(m[1],null)
        return {type:'sourceNote',raw:m[0],key:m[1],tokens:this.lexer.inline(m[2])}
      },
      renderer({key,tokens}){
        if(tokens.some(t=>t.type==='noteLink'))throw Error('Nested notes are not supported')
        definitions.set(key,this.parser.parseInline(tokens))
        return ''
      }
    },
    {
      name:'noteLink',level:'inline',
      start:src=>src.indexOf('[^'),
      tokenizer(src){
        const m=/^\[\^([\w-]+)\]/.exec(src)
        if(m)return {type:'noteLink',raw:m[0],key:m[1]}
      },
      renderer({key}){
        if(!definitions.has(key))throw Error('Missing note '+key)
        if(!citations.has(key))citations.set(key,{n:citations.size+1,back:[]})
        const {n,back}=citations.get(key)
        const id='note-ref-'+n+'-'+(back.length+1)
        back.push(id)
        return '<sup class="prose-ref"><a id="'+id+'" href="#note-'+n+'" aria-label="Note '+n+'">'+n+'</a></sup>'
      }
    }
  ]
}

export function renderMarkdown(markdown,{maxH1=1}={}){
  const definitions=new Map(),citations=new Map(),sections=[]
  const usedIds=new Set(['sketches','entry-sheet-title','contact','contact-title'])
  let h1=0
  const base=new Renderer()
  const imageParagraph=studyRenderer({imageExample:strawberryStudy}).paragraph
  const parser=new Marked({
    gfm:true,
    walkTokens(token){
      if(token.type==='html')throw Error('Raw HTML is not allowed in repository Markdown')
      if(token.type==='heading'&&token.depth===1&&++h1>maxH1)throw Error('Unexpected H1 heading')
      if(['link','image'].includes(token.type)&&!safeHref(token.href))throw Error('Unsafe or unsupported Markdown URL: '+token.href)
    },
    renderer:{
      paragraph(token){
        const image=token.tokens.length===1&&token.tokens[0]
        const html=imageParagraph.call(this,token)
        if(image?.type==='image'&&image.title&&image.text.trim()&&
          !['Polished','Raw'].includes(image.title)&&html.startsWith('<p><img ')){
          return '<figure class="prose-figure">'+this.image({...image,title:null})+
            '<figcaption>'+htmlText(image.title)+'</figcaption></figure>\n'
        }
        return html
      },
      heading({tokens,depth,text}){
        const stem=text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'section'
        const key=/^note-(?:ref-)?\d/.test(stem)?'section-'+stem:stem
        let id=key,suffix=2
        while(usedIds.has(id))id=key+'-'+suffix++
        usedIds.add(id)
        const label=this.parser.parseInline(tokens)
        if(depth===2)sections.push('<a href="#'+id+'">'+htmlText(label.replace(/<[^>]+>/g,''))+'</a>')
        return '<h'+depth+' id="'+id+'">'+label+'</h'+depth+'>\n'
      },
      table(token){
        return '<div class="prose-table" role="region" aria-label="Data table" tabindex="0">'+base.table.call(this,token)+'</div>\n'
      },
      code(token){
        const lang=htmlText(token.lang?.split(/\s/)[0]||'Code')
        return '<div class="prose-code"><div><span>'+lang+'</span><button type="button" hidden>Copy code</button>'+
          '<span role="status"></span></div>'+base.code.call(this,token)+'</div>\n'
      }
    },
    extensions:footnotes(definitions,citations)
  })
  let html=parser.parse(markdown)
  if(sections.length>=3)html='<details class="prose-contents"><summary>On this page</summary><nav aria-label="On this page">'+sections.join('')+'</nav></details>'+html
  for(const key of definitions.keys())if(!citations.has(key))throw Error('Unused note '+key)
  if(citations.size)html+='<section class="prose-notes"><h2>Notes</h2><ol>'+
    [...citations].map(([key,{n,back}])=>'<li tabindex="-1" id="note-'+n+'">'+definitions.get(key)+' '+
      back.map((id,i)=>'<a href="#'+id+'" aria-label="Return to note '+n+', reference '+(i+1)+'">Return'+(back.length>1?' '+(i+1):'')+'</a>').join(' ')+'</li>').join('')+
    '</ol></section>'
  return html
}
