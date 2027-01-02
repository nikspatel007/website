import {htmlText,markdownText} from '../writing.mjs'
import {icon} from './icons.mjs'
const clean=value=>{
  if(typeof value!=='string'||!value.trim())throw Error('A label needs words')
  return htmlText(value).replaceAll('"','&quot;')
}
function destination(path){
  if(!/^(?:\/(?!\/)[a-z0-9./#-]*|#[a-z][\w-]*)$/i.test(path))throw Error('Use a local link')
  return path
}
export function trail(items){
  return '<nav class="trail" aria-label="Breadcrumb">'+items.map(([label,href],i)=>
    i===items.length-1?'<span aria-current="page">'+clean(label)+'</span>':
      '<a href="'+destination(href)+'">'+clean(label)+'</a>').join('')+'</nav>'
}
export function callout(label,body,mark='note'){
  return '<aside class="callout">'+icon(mark)+'<div><strong>'+clean(label)+'</strong><p>'+clean(body)+'</p></div></aside>'
}
export function disclosure(title,text){
  return '<details class="disclosure"><summary>'+clean(title)+'</summary><p>'+clean(text)+'</p></details>'
}
export function quote(text,credit){
  return '<figure class="quotation"><blockquote>'+clean(text)+'</blockquote><figcaption>'+clean(credit)+'</figcaption></figure>'
}
export function credits(people){
  return '<dl class="credits">'+people.map(([role,name])=>'<div><dt>'+clean(role)+'</dt><dd>'+clean(name)+'</dd></div>').join('')+'</dl>'
}
export function timeline(items){
  return '<ol class="timeline">'+items.map(([when,event])=>'<li><strong>'+clean(when)+'</strong><span>'+clean(event)+'</span></li>').join('')+'</ol>'
}
export function metric(label,value){
  return '<div class="metric"><strong>'+clean(value)+'</strong><span>'+clean(label)+'</span></div>'
}

// Exact values stay in the DOM, in the table and in portable text.
// This is a zero-based scale for comparable nonnegative quantities.
export function bars(title,rows,{unit,source,emphasis}){
  if(!rows.length||new Set(rows.map(([name])=>name)).size!==rows.length||
    rows.some(([,value])=>!Number.isFinite(value)||value<0))throw Error('Use unique labels with nonnegative values')
  if(emphasis!==undefined&&!rows.some(([label])=>label===emphasis))throw Error('Select an existing label')
  const max=Math.max(...rows.map(([,value])=>value))||1
  const md=s=>markdownText(s).replaceAll('|','\\|')
  const head=clean(title),measure=clean(unit),context=clean(source)
  const chart=rows.map(([name,value])=>
    '<div class="bar"><span>'+clean(name)+'</span><strong>'+value+' '+measure+'</strong>'+
    '<i aria-hidden="true"><b style="width:'+value/max*100+'%"></b></i></div>').join('')
  const data=rows.map(([name,value])=>'<tr><th scope="row">'+clean(name)+'</th><td>'+value+'</td></tr>').join('')
  const note=emphasis===undefined?'':'<span class="chosen">'+icon('bookmark')+'Selected · '+clean(emphasis)+'</span>'
  return {
    html:'<figure class="bars"><figcaption>'+head+'</figcaption>'+chart+note+
      '<details class="disclosure"><summary>View data</summary><table><thead><tr><th scope="col">Group</th><th scope="col">'+measure+
      '</th></tr></thead><tbody>'+data+'</tbody></table></details><small>'+context+'</small></figure>',
    md:['**'+md(title)+'**',['| Group | '+md(unit)+' |','| --- | ---: |',...rows.map(([name,value])=>'| '+md(name)+' | '+value+' |')].join('\n'),
        emphasis!==undefined?'Selected · '+md(emphasis):'',md(source)].filter(Boolean).join('\n\n')
  }
}
export function switcher(label,items){
  // Panels contain trusted, rendered components. Titles stay visible in the static version.
  return '<div class="switcher" data-label="'+clean(label)+'">'+items.map(([name,html])=>
    '<section data-panel><h3>'+clean(name)+'</h3>'+html+'</section>').join('')+'</div>'
}
export function sheet(id,label,body){
  if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Use a stable sheet ID')
  return '<details class="sheet" id="'+id+'"><summary>'+clean(label)+'</summary>'+
    '<div><h3 id="'+id+'-label">'+clean(label)+'</h3>'+body+'</div></details>'
}
export function choice(name,legend,values,{multiple=false,selected=0}={}){
  return '<fieldset class="options"><legend>'+clean(legend)+'</legend>'+
    values.map((value,i)=>'<label><input type="'+(multiple?'checkbox':'radio')+'" name="'+clean(name)+'" value="'+clean(value)+'"'+
      (i===selected?' checked':'')+'>'+clean(value)+'</label>').join('')+'</fieldset>'
}
export function textarea(id,label,hint){
  if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Use a stable field ID')
  return '<label class="field" for="'+id+'">'+clean(label)+'<textarea rows="3" id="'+id+'" aria-describedby="'+id+'-hint"></textarea>'+
    '<small id="'+id+'-hint">'+clean(hint)+'</small></label>'
}
