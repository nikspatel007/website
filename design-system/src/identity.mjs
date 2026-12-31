import {icon} from './design/icons.mjs'
import {breeze,thread} from '../public/kite-motion.js'

// All placements use the web derivative at its original aspect ratio. The
// viewport excludes only unmarked paper. Increase ink contrast at small sizes.
const inkFilter = '<filter id="ink" color-interpolation-filters="sRGB"><feComponentTransfer>'+
  ['R','G','B'].map(channel=>'<feFunc'+channel+' type="linear" slope="2.4" intercept="-1.35"/>').join('')+
  '</feComponentTransfer></filter>'
const mark='<image href="/nik-signature.webp" width="1536" height="1024" filter="url(#ink)"/>'
export const signoff='<svg class="signoff" viewBox="422 98 814 778" role="img" aria-label="Signed, Nik" xmlns="http://www.w3.org/2000/svg"><defs>'+inkFilter+'</defs>'+mark+'</svg>'

// Coordinates in the original 1536 × 1024 illustration. Only the tether
// and kite move. Keep the ink, waterline and skyline in a fixed frame.
const source='<image width="1536" height="1024" href="/kite.webp"/>'
// Signed pages use the small web export. The original stays private.
export function renderSkyline({signed=false}={}){
  const link=signed
    ? '<g transform="translate(421.25 507) scale(.25)" clip-path="url(#signature)" class="hand">'+mark+'</g>'
    : '<path d="M451 716 Q542 651 724.5 552" fill="none" stroke="#404449" stroke-width=".68" vector-effect="non-scaling-stroke"/>'
  const alt='A red Gujarati kite above Chicago.'+(signed?' Nik’s handwritten name forms part of the string.':'')
  return `<svg viewBox="-43 233 1536 567" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${inkFilter}
      <clipPath id="shore"><path d="M0 562H431V717L457 716V706L465 705V715L475 713V710H502V717H1536V1024H0Z"/></clipPath>
      <clipPath id="patang"><path d="M905 243H1123V465H1000L979 454 975 438 905 385Z"/></clipPath>
      <clipPath id="signature"><rect x="422" y="98" width="814" height="778"/></clipPath>
    </defs>
    <g clip-path="url(#shore)">${source}</g>
    ${link}
    <path data-thread d="${thread(breeze(0))}" fill="none" stroke="#404449" stroke-width=".68" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <g data-kite><g clip-path="url(#patang)">${source}</g></g>
  </svg>`
}

export const artwork=(story,options)=>`<div class="portrait" data-breeze>
  <details class="roots">
  <summary class="illustration" aria-label="My roots" title="My roots">
  ${renderSkyline(options)}
  </summary>
  <div class="roots-copy">
    <h2>My roots</h2>
    ${story}
    <button type="button" class="close-roots" hidden>Back</button>
  </div>
  </details>
  <button type="button" class="breeze-control" aria-label="Replay kite breeze" hidden>${icon('play')}${icon('pause')}</button>
</div>`
