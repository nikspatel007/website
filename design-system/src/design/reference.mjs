import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {tokens} from './tokens.mjs'
import {icon, catalog} from './icons.mjs'
import {button, field} from './controls.mjs'
import {readingExample} from './entry.mjs'
import {destinationLinks} from './navigation.mjs'
import {contrast} from '../../public/reference.js'
import {breezeMs} from '../../public/kite-motion.js'

const root='/design/reference/'
const parts=[
  ['Homepage','kite','/design/navigation/','identity.mjs','Start with the skyline and one moving kite. Keep the four destinations together. Open My roots from the picture.'],
  ['Blog','blog','/design/#blog','design/entry.mjs','Use the smaller section title. Show one linked title and the opening sentence for each published essay.'],
  ['Essay','note','/design/#sketches','design/study.mjs','Place the figure beside the sentence that asks the reader to look. Keep the original image in Markdown. Sign once.'],
  ['Lens','lens','/design/#lens','design/entry.mjs','Use an observation to support a conviction or a reflection. Let Share and Copy act on that one entry.'],
  ['Pursuits','pursuits','/design/#pursuits','design/entry.mjs','Show the subject drawing beside the entry. Give the pursuit and a film inside it separate share targets.'],
  ['Work','work','/design/decisions/','design/decision.mjs','Open with a decision. Show the path through it with a diagram or show its consequence with an illustration.'],
  ['Photographs','photography','/design/#photography','design/photography.mjs','Preserve the original proportions. Let a field note open first and reveal technique only when there is something to add.'],
  ['Film','flying','/design/motion/#placement','design/film-preview.mjs','Keep a compact cover in a collection and use the full reading width for a story. Offer playback and a transcript.'],
  ['Contact','contact','/contact/','design/contact.mjs','Open instantly. Keep the address selectable. Close on Escape and restore focus to the control that opened it.'],
  ['Link previews','link','/design/reader/#link','design/reader.mjs','Match the image to the destination. Verify the page title, image, alternative text and canonical address together.']
].map(([name,mark,example,file,rule])=>({name,mark,example,source:'design-system/src/'+file,rule}))

const checks=[
  'Read at 320, 390 and 1280 pixels. Enlarge text to 200%. Check long titles and the last line of each caption.',
  'Tab through the controls in reading order. Use Enter, Space and Escape. Check that focus returns after a dialog closes.',
  'Try a touch screen. Look for a minimum 44 px target and keep the action name available without hover.',
  'Reduce motion. Leave each diagram readable and give films a still, a transcript and intentional playback.',
  'Turn off scripts. Open the links, email, Markdown, photos and original media. Check the last image as well as the first.',
  'Cancel Share and deny clipboard access. Leave the clipboard alone on cancellation. Keep the original text available on failure.',
  'Check the real title, image and description for each shared URL. Compare the rendered text with its Markdown.',
  'Run the design, content and film tests. Check the separate site build before release. Keep proposals in the guide.'
]
const feedback=[
  ['Rest','Use ink and an underline for a link. Give every action a visible label or an accessible name.'],
  ['Hover and press','Show kite red on press. Apply hover only to a fine pointer. Clear the accent when the interaction ends.'],
  ['Keyboard focus','Draw a '+tokens.controls['focus-width']+' outline. Keep the focus indicator clear of the screen edge.'],
  ['Disabled','Keep the action visible and explain what is missing. Empty either color field to try it.'],
  ['Loading','Keep the label in place and announce progress for slow work. Prevent duplicate submissions.'],
  ['Success','Confirm the action in words. For Copy, show the check only after the clipboard accepts the text.'],
  ['No results','Keep the query visible. Offer a clear way to reset it. Try a missing term in the icon library.'],
  ['Error','Keep the original value and explain how to fix it next to the field. Never rely on color alone.'],
  ['Cancellation','Close the prompt without copying, sending or opening another prompt.']
].map(([state,rule])=>({state,rule}))
const modes=[
  ['ink','paper','Headings'],['text','paper','Body'],['secondary','paper','Introductions'],
  ['muted','paper','Labels'],['interaction','paper','Actions'],['lake','paper','Alternate ink'],
  ['paper','viewer','Viewer text'],['viewer-muted','viewer','Position'],['red-on-dark','viewer','Viewer accent']
].map(([foreground,background,role])=>{
  const ratio=contrast(tokens.colors[foreground],tokens.colors[background])
  if(ratio===null||ratio<4.5)throw Error('Check the color pair for '+role)
  return {foreground,background,role,ratio:Math.floor(ratio*100)/100}
})
const gaps=[
  ['control-gap','Between controls'],['paragraph-gap','Paragraphs'],['page-gutter','Page edge'],['entry-gap','Between entries']
]
const rows=entries=>entries.map(([title,note])=>'<div><dt>'+title+'</dt><dd>'+note+'</dd></div>').join('')
const modesList=modes.map(({role,foreground,background,ratio})=>
  `<li><span aria-hidden="true" style="color:var(--${foreground});background:var(--${background})">Aa</span><span>${role}<small>--${foreground}</small></span><small>${ratio} ∶ 1</small></li>`).join('')
const samples=gaps.map(([key,label])=>`<li><span>${label}</span><i aria-hidden="true" style="width:var(--${key})"></i><small>${tokens.space[key]}</small></li>`).join('')
const recipes=parts.map(({name,mark,example,rule})=>
  `<details class="recipe"><summary>${icon(mark)}${name}</summary><p>${rule}</p><a href="${example}">View example</a></details>`).join('')
const checklist=checks.map(label=>'<label><input type="checkbox"><span>'+label+'</span></label>').join('')
const output=['[Component library](/design/library/)','[CSS variables](/design/tokens.css)','[Design tokens](/design/tokens.json)','[Icon index](/design/icons/index.json)','[Reference JSON](index.json)']
const files=output.map(link=>link.replace(/^\[(.+)\]\((.+)\)$/,'<a href="$2">$1</a>')).join('')
const checker=`<form data-checker hidden novalidate>
  <div class="colors">${field('foreground','Text',{value:tokens.colors.interaction})}
    ${field('background','Background',{value:tokens.colors.paper})}</div>
  <div class="buttons">${button('Check contrast',{submit:true})}${button('Reset',{disabled:true})}</div>
  <output for="foreground background" aria-live="polite"></output></form>`

export function writeReference(dialog){
  const nav=destinationLinks([['Blog','/design/#blog'],['Lens','/design/#lens'],['Pursuits','/design/#pursuits'],['Contact','/contact/']])
  const [heading,...body]=readFileSync('content/reading/horizon.md','utf8').split('\n')
  const sample=readingExample({title:heading.slice(2),slug:'horizon',mark:'lens',body:body.join('\n').trim()})
  const motion='Let the kite drift for '+breezeMs/1000+' seconds. Keep the type, signature and skyline still. Contact opens instantly. A film waits for Play.'
  const layout='Keep text within '+tokens.space.measure+'. Give each control at least '+tokens.controls.target+'. Reserve elevation for a temporary sheet. The photo viewer uses a dark background and a brighter red.'
  const md=[
    '# Component reference','[Design system](/design/) · '+output.join(' · '),
    '## Controls','[Navigation](/design/navigation/) · [Reading actions](/design/reading/#horizon) · [Contact](/contact/)',
    feedback.map(f=>'- **'+f.state+'.** '+f.rule).join('\n'),
    '## Foundations',layout,motion,
    'Use Newsreader for names and headings. Set paragraphs, links and controls in DM Sans.',
    gaps.map(([key,label])=>'- '+label+' · --'+key+' · '+tokens.space[key]).join('\n'),
    modes.map(m=>'- '+m.role+' · --'+m.foreground+' on --'+m.background+' · '+m.ratio+' to 1').join('\n'),
    'Use a minimum of 4.5 to 1 for ordinary text. Keep subtle rules decorative.',
    '## Templates',...parts.map(p=>'### ['+p.name+']('+p.example+')\n\n'+p.rule+'\n\nSource · '+p.source),
    '## Checks',checks.map(c=>'- [ ] '+c).join('\n')
  ].join('\n\n')
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow"><title>Component reference · Nik Patel</title>
  <link rel="alternate" type="text/markdown" href="index.md">
  <link rel="preload" as="font" crossorigin type="font/woff2" href="/news.woff2">
  <link rel="preload" as="font" crossorigin type="font/woff2" href="/sans.woff2">
  ${['design/tokens','style','entry','navigation','controls','reference'].map(name=>'<link rel="stylesheet" href="/'+name+'.css">').join('')}
  </head><body class="interior">
  <main class="reference" id="top">
    <header><a href="/design/">Design system</a><a class="copy" href="index.md" aria-live="polite">Markdown</a></header>
    <h1>Component reference</h1>
    <nav class="jump" aria-label="Reference sections"><a href="/design/library/">Library</a><a href="#controls">Controls</a><a href="#foundations">Foundations</a><a href="#templates">Templates</a><a href="#checks">Checks</a></nav>
    <section id="controls"><h2>Controls</h2><div>
      <h3>Navigation</h3>
      <p>Try the four links. When the navigation has 40rem or less, the icons take the place of the words.</p>
      <div class="nav-demo">${nav}</div>
      <div class="reading"><article>${sample}</article></div>
      <p>Share sends the link to this entry. Copy takes its title and text as Markdown.</p>
      <details class="more"><summary>Interaction states</summary><dl>${rows(feedback.map(f=>[f.state,f.rule]))}</dl></details>
      <div class="jump"><a href="/design/#icons">${catalog.length} icons</a><a href="/design/#humanity">Polished and Raw</a><a href="/design/motion/">Motion</a></div>
    </div></section>
    <section id="foundations"><h2>Foundations</h2><div>
      <h3>Type and spacing</h3>
      <div class="type"><span>Newsreader<small>Headings</small></span><span>DM Sans<small>Body and links</small></span></div>
      <p>${layout}</p><ul class="gaps">${samples}</ul>
      <h3>Color and contrast</h3>
      <p>Use at least 4.5 to 1 for ordinary text. Enter two hex colors to check a pairing. Both fields are required.</p>
      ${checker}
      <details class="more"><summary>Color pairs</summary><ul class="pairs">${modesList}</ul></details>
      <h3>Motion</h3><p>${motion}</p>
      <div class="jump">${files}</div>
    </div></section>
    <section id="templates"><h2>Templates</h2><div>${recipes}</div></section>
    <section id="checks"><h2>Checks</h2><div data-checks>
      <p>Use this list before a release. It resets with the page.</p>
      ${checklist}<output aria-live="polite"></output>
    </div></section>
    <footer><a href="/design/">Design system</a><a href="#top">Back to top</a></footer>
  </main>${dialog}
  ${['contact','entry','reference','copy'].map(s=>'<script type="module" src="/'+s+'.js"></script>').join('')}
  </body></html>`
  const path='dist'+root
  mkdirSync(path,{recursive:true})
  const manifest={schemaVersion:1,library:'/design/library/index.json',templates:parts,states:feedback,colorPairs:modes,checks,
    tokens:'/design/tokens.json',icons:'/design/icons/index.json',decisions:'.agents/skills/nik-patel-design/references/decisions.md',
    controls:'design-system/src/design/controls.mjs',styles:'design-system/public/controls.css'}
  writeFileSync(path+'index.html',html+'\n')
  writeFileSync(path+'index.md',md+'\n')
  writeFileSync(path+'index.json',JSON.stringify(manifest,null,2)+'\n')
}
