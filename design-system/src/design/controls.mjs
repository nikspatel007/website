import {htmlText} from '../writing.mjs'
import {icon} from './icons.mjs'

function text(value){
  if(typeof value!=='string'||!value.trim())throw Error('Supply a visible label')
  return htmlText(value).replaceAll('"','&quot;')
}

// Preserve native control semantics. The caller owns events and live messages.
export function button(label,{submit=false,disabled=false,mark}={}){
  return '<button class="action" type="'+(submit?'submit':'button')+'"'+(disabled?' disabled':'')+'>'+
    (mark?icon(mark):'')+text(label)+'</button>'
}

export function field(id,label,{value='',hint='',error=''}={}){
  if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Use a stable field ID')
  return '<div class="field"><label for="'+id+'">'+text(label)+'</label>'+
    '<input type="text" id="'+id+'" value="'+(value?text(value):'')+'" aria-describedby="'+id+'-help"'+
    (error?' aria-invalid="true"':'')+' autocomplete="off" autocapitalize="off" spellcheck="false">'+
    '<small id="'+id+'-help" role="status">'+(error||hint?text(error||hint):'')+'</small></div>'
}
