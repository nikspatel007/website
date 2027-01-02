import {readFileSync} from 'node:fs'
import {firstLine,htmlText} from '../writing.mjs'
import {renderMarkdown} from './prose.mjs'
import {plate, sketches} from './strawberry.mjs'
import {writeReview} from './review.mjs'

const options=[
  ['a','Current','Newsreader titles, DM Sans paragraphs'],
  ['b','Book','Newsreader titles and paragraphs'],
  ['c','Sans','DM Sans titles and paragraphs']
]

export function writeTypography(){
  // Use the published opening and the original pixels. Never invent a sample in Nik’s voice.
  const slug='2026-12-06-the-blue-loop'
  const source=readFileSync('../content/posts/'+slug+'.md','utf8').trim().replaceAll('\r\n','\n')
  const [meta,one,two,three,image]=source.split('\n\n')
  const title='The blue loop'
  if(!meta.includes('title: "'+title+'"')||!/^draft: false$/m.test(meta)||!image?.includes(plate)){
    throw Error('Review the type specimen against the published Blue Loop opening')
  }
  const opening=[one,two,three].join('\n\n')
  const paragraphs=renderMarkdown(opening,{maxH1:0})
  const byline='By Nik Patel · December 6, 2026'
  const caption=sketches[1].alt
  const heading='Sketch '+sketches[1].number
  const sample=`<div class="reading"><article>
    <h3 class="story-title">${title}</h3>
    <p class="byline">${byline}</p>
    <div class="paragraphs">${paragraphs}</div>
    <figure class="specimen-art">
      <svg viewBox="650 35 500 500" aria-hidden="true" focusable="false">
        <image href="${plate}" width="1200" height="674" image-rendering="pixelated"/>
      </svg>
      <figcaption><span class="art-label">${heading}</span> ${caption}</figcaption>
    </figure>
  </article></div>`
  const roles=[['Title','story-title',title],['Heading','story-heading','Blog'],
    ['Paragraph','paragraphs',htmlText(firstLine(opening))],['Byline','byline',byline],
    ['Caption','art-caption',caption],['Label','art-label',heading]]
  const scale='<dl class="scale">'+roles.map(([role,cls,value])=>
    '<div><dt>'+role+'</dt><dd class="'+cls+'">'+value+'</dd></div>').join('')+'</dl>'
  const plans=options.map(([key,name,note])=>`
    <section class="plan" data-plan="${key}" aria-labelledby="title-${key}">
      <h2 id="title-${key}"><span>${key.toUpperCase()}</span>${name}</h2>
      <p class="caption">${note}</p>
      ${sample}${scale}
    </section>`).join('')
  writeReview('type',{
    slug:'typography',status:'In review',styles:['typography'],
    controls:[['view','Typography',[['all','Compare'],['a','A'],['b','B'],['c','C']]],
      ['sample','Example',[['essay','Essay'],['scale','Six styles']]]],
    plans,after:`<footer><a href="/design/layout/">01 · Layout</a><a href="index.md">Markdown</a></footer>`,
    notes:['## Reading type',...options.map(([key,name,note])=>key.toUpperCase()+' · '+name+' — '+note),
      'The homepage, byline, captions and labels keep their existing fonts.',
      '## ['+title+'](https://nik-patel.com/writing/'+slug+'/)',byline,opening,heading+' · '+caption]
  })
}
