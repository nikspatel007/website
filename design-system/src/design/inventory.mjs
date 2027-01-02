export const version='1.0.0-rc.1'
export const libraryRoot='/design/library/'
const existing='Current site'
const study='Guide study'
const both='Site and study'
const families=[
  ['layout','Layout','diagram',both,
    'Measure, stack, cluster, pair, grid, divider',
    'Center the homepage under the kite. Let related items share a line until the labels start competing for space. Then stack them in reading order.',
    'shell','blocks','Check a long label in one column at phone width.'],
  ['type','Typography','blog',both,
    'Title, heading, paragraph, byline, caption, label',
    'Let the heading introduce the subject. A caption should add something the picture cannot explain on its own.',
    'prose','prose','Double the text size and check the caption and the last line of the title.'],
  ['actions','Actions','share',existing,
    'Icon button, link, Share, Copy, confirmation, manual fallback',
    'Share opens the original address. Copy gives the reader the Markdown. Keep both beside the entry they act on.',
    'entry','entry','Cancel the share. Deny clipboard access and recover the selected text.'],
  ['navigation','Navigation','pursuits',both,
    'Destinations, breadcrumb, tabs, page contents, pagination',
    'Keep the four destination icons at every width. Use a trail for depth and tabs to compare views of the same subject. Let an article open on the text.',
    'blocks','blocks','Try arrow keys, Home and End. Without scripts both panels remain readable.'],
  ['inputs','Inputs','note',study,
    'Text input, textarea, radio group, checkbox, select, validation',
    'Ask for one decision at a time. Keep a permanent label and put the correction next to the value.',
    'controls','controls','Enter a blank title, fix it and check the preview. Nothing is saved or sent.'],
  ['feedback','Feedback','check',both,
    'Status, progress, busy, success, error, recovery, empty results',
    'Keep the task in view. Name the problem and leave a way to try again. Confirm only what happened.',
    'controls','controls','Check progress with the keyboard. Clear an impossible search in the archive.'],
  ['overlays','Overlays','conversation',both,
    'Disclosure, dialog, contact sheet, share sheet, photo viewer',
    'Let a short explanation open in place. Reserve a dialog for a task that needs focus.',
    'blocks','blocks','Close with Escape. Check that focus returns to the original button.'],
  ['editorial','Editorial','quote',both,
    'Pull quote, attribution, callout, footnote, return link, code, table',
    'Keep evidence near the sentence it supports. Use a note for context a reader can skip.',
    'prose','prose','Copy only the code. Follow the note back to the original sentence.'],
  ['media','Media','photography',existing,
    'Single frame, pair, field note, technique, sketches, comparison, film, transcript',
    'Open on a finished image. Offer a draft if the comparison helps explain a choice. Wait for Play.',
    'photography','photography','Open the field note, inspect both frames and return without losing position.'],
  ['data','Data and time','time',study,
    'Metric, milestone, timeline, bars, exact values, source',
    'Give the numbers one scale and one unit. Label the quantities directly and keep the underlying values available.',
    'blocks','blocks','Read the table without color. Compare the totals with the Markdown.'],
  ['discovery','Discovery','search',study,
    'Search, topic filter, results, reset, next page, story list',
    'Keep a short list simple. Offer filters once an archive spans multiple pages. Keep each story addressable.',
    'discovery','discovery','Follow the last result, reload a filtered URL and try a query with no match.'],
  ['identity','Identity and credit','kite',both,
    'Kite, signature, attribution, collaborators, service marks',
    'Use the signature once. Name contributors in words and let the picture carry the personal detail.',
    'blocks','blocks','Check attribution in plain text and inspect the still with reduced motion.']
]
const sources={
  layout:['blocks','layout','navigation','../identity','review'],type:['shell','typography','review','prose','strawberry'],actions:['icons'],navigation:['navigation','discovery','prose'],inputs:['blocks','discovery'],
  feedback:['entry'],overlays:['contact','entry','photography'],editorial:['blocks'],media:['film-preview','study','stories'],
  discovery:['entry','stories'],identity:['icons','../identity']
}
const browser={
  layout:['layout'],type:['layout'],
  actions:['entry'],navigation:['blocks','discovery'],inputs:['library'],feedback:['library','entry'],overlays:['blocks','contact','photography','entry'],
  editorial:['prose'],data:['blocks'],media:['film','photography','study'],discovery:['discovery']
}
export const inventory=families.map(([key,name,mark,status,parts,rule,component,style,check])=>({
  key,name,mark,status,components:parts.split(', '),example:libraryRoot+'#'+key,rule,check,
  sources:[component,...(sources[key]??[])].map(file=>file==='../identity'?'src/identity.mjs':'src/design/'+file+'.mjs'),
  styles:[style,...({layout:['navigation','layout'],type:['layout','typography'],inputs:['blocks','discovery'],media:['film','study'],overlays:['entry','photography'],navigation:['discovery','prose'],editorial:['blocks'],feedback:['entry'],discovery:['film','entry']}[key]??[])].map(file=>'public/'+file+'.css'),
  modules:(browser[key]??[]).map(file=>'public/'+file+'.js')
}))
