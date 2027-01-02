import {marked} from 'marked'

const sentences = new Intl.Segmenter('en', {granularity:'sentence'})

// Use the readable text inside Markdown links and emphasis. A cover image,
// code block or HTML tag must never become an essay's opening sentence.
function visibleText(tokens) {
  return tokens.map(token=>{
    if(token.type==='image')return ''
    if(token.type==='br')return ' '
    if(token.type==='html')return /^<br\b/i.test(token.raw)?' ':''
    return token.tokens?visibleText(token.tokens):token.text??''
  }).join('')
}

export function firstLine(md) {
  for(const token of marked.lexer(md.replace(/^\[\^[\w-]+\]:.*$/gm,'').replace(/\[\^[\w-]+\]/g,''))){
    if(token.type!=='paragraph')continue
    const paragraph=visibleText(token.tokens).replace(/\s+/g,' ').trim()
    if(paragraph)return sentences.segment(paragraph).containing(0).segment.trim()
  }
  return ''
}

// Escape text nodes while preserving existing Markdown character references.
export const htmlText=text=>text.replace(/&(?!(?:[a-z][\da-z]*|#\d+|#x[\da-f]+);)/gi,'&amp;')
  .replaceAll('<','&lt;').replaceAll('>','&gt;')

// Keep a literal sentence from becoming markup when the index is copied.
export const markdownText=text=>text.replace(/[\\[\]<>*_~\x60]/g,'\\$&')
