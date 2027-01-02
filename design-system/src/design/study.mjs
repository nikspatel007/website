import {marked} from 'marked'

const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Without enhancement the first image is still primary. The second opens
// natively in place. All three controls and the range belong to this figure.
export function study(polished,raw,{labels=['Polished','Raw'],name='Diagram view',captions=[]}={}){
  const buttons=[...labels,'Compare'].map((label,i)=>
    '<button type="button" data-view="'+['polished','raw','split'][i]+'" aria-pressed="'+(i===0)+'">'+escape(label)+'</button>'
  ).join('')
  // The earlier image appears at the left edge of both comparison views.
  const caption=[1,0].map(i=>
    '<span class="'+(i?'earlier':'finished')+'"><span>'+escape(labels[i])+'</span>'+escape(captions[i]??'')+'</span>'
  ).join('')
  return '<figure class="study">'+
    '<div class="views" role="group" aria-label="'+escape(name)+'" hidden>'+buttons+'</div>'+
    '<div class="layers"><div class="finish">'+polished+'</div>'+
    '<details class="draft"><summary>'+escape(labels[1])+'</summary>'+raw+'</details>'+
    '<span class="divider" aria-hidden="true"></span>'+
    '<input type="range" min="0" max="100" value="50" step="1" aria-label="Amount of '+escape(labels[1].toLowerCase())+' visible" hidden></div>'+
    '<figcaption aria-live="polite">'+caption+'</figcaption></figure>'
}

// Only an isolated pair of local Markdown images opts in. Ordinary Markdown
// and unavailable drafts still render normally, with no empty toggle.
export function studyRenderer({imageExample}={}){
  const renderer=new marked.Renderer()
  const normal=renderer.paragraph
  renderer.paragraph=function(paragraph){
    const parts=paragraph.tokens.filter(t=>t.type!=='br'&&!(t.type==='text'&&!t.text.trim()))
    if(parts.every(t=>t.type==='image'&&/^\/(?!\/)[\w./-]+$/.test(t.href)&&t.text.trim())){
      if(parts.length===2&&parts[0].title==='Polished'&&parts[1].title==='Raw'){
        return study(...parts.map(({href,text})=>'<img src="'+escape(href)+'" alt="'+escape(text)+'">'))
      }
      if(parts.length===1&&imageExample){
        const custom=imageExample(parts[0])
        if(custom)return custom
      }
    }
    return normal.call(this,paragraph)
  }
  return renderer
}

export function renderWriting(source,options){
  return marked.parse(source,{renderer:studyRenderer(options)})
}
