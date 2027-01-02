import {tokens} from './tokens.mjs'

// Original drawings on a 48-unit page. One contour carries the subject.
// A lighter pen handles detail. Solid ink is reserved for a point of focus.
const line = d => '<path d="'+d+'"/>'
const fine = d => '<path stroke-width="1.16" d="'+d+'"/>'
const ink = d => '<path fill="currentColor" stroke="none" d="'+d+'"/>'
export const dot = (x,y,r=2.1) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="none"/>'
// Every accent includes a dot at a focal point or the end of a stroke. The SVG works on its own and a single-color
// export only has to remove this group's color to follow the parent ink.
export const detail = paths => '<g data-detail="accent" color="'+tokens.colors.interaction+'" stroke="currentColor">'+paths+'</g>'
const circle = (x,y,r) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'

// Keep the sections in reading order. Each entry has a stable filename, a
// label, paths and optional search terms. Aliases never create extra SVGs.
export const drawings = {
  Sections: {
    blog: ['Blog',
      line('M8 36 13 17Q22 16 30 8L40 18Q32 26 31 35L12 39M27 11l10 10M31 9l5-5 8 8-5 5M9 37l11-11')+
      circle(22,24,2.65)+
      detail(fine('M3 42C14 34 33 46 45 26')+
      ink('M3 42Q8 36 18 37.5Q9 37.6 3 42Z')+dot(44.7,26.4,2.3)), ['essay','essays','pen','writing','blogs','blog post']],
    lens: ['Lens',
      line('M3 26C13 10 31 6 45 20C35 36 18 41 3 26Z')+
      circle(24,23.25,10)+detail(dot(24,21.8,3.35))+
      fine('M4 35C14 27 28 32 44 18'), ['perspective','worldview','world view','viewpoint','eye']],
    pursuits: ['Pursuits',
      line('M3 29 14.5 13 20 21M15 28 30 6 45 28')+
      fine('M24 15l4 1 3-4 5 3')+
      detail(line('M8 43C15 32 38 38 32 31C29 28 18 32 21 27Q23 24 30 23')+
      dot(30,23,2.25)), ['practice','hobbies','trail','mountains']],
    contact: ['Contact',
      line('M5 13Q5 11 7 11L40 9Q43 9 43 12L43 34Q43 36 41 36L7 38Q5 38 5 36Z')+
      line('M5 13Q14 19 23 26Q24 27 26 25Q34 18 43 11')+
      fine('M5 37Q11 30 18 25M31 23Q37 28 43 35')+
      detail(dot(24.2,25.6,3.2)), ['get in touch','reach out','letter','contact panel','contact me']]
  },
  Pursuits: {
    work: ['Work',
      line('M15 13 3 25l11 10M34 12l11 10-12 12')+
      detail(ink('M17 44Q20 29 27 15Q24 32 17 44Z')+
      fine('M17 44Q23 24 27 15')+dot(29,8,2.35)), ['code','software','programming']],
    tinkering: ['Tinkering',
      line('M22 15 9 42M26 15l13 27M24 3v3')+
      circle(24,11,4.5)+fine('M5 32Q16 39 31 35M12 30l4 2M29 23l6 12')+
      detail(line('M12 35Q28 39 42 24')+dot(38,28.3)), ['prototype','making','experiment','compass']],
    lumen: ['Lumen',
      line('M33 18V34H27V40H15V34H9V28H4V16H10V10H22V16H28')+
      fine('M14 10Q16 5 22 4M20 16q2-8 9-9')+
      line('M26 19C29 12 37 18 41 11C45 4 34 2 32 9C29 22 44 16 39 28')+
      detail(ink('M10 17h5v5h-5zM19 25h4v4h-4z')+dot(39,28,2.4)), ['pixel art','strawberry','ai art']],
    garba: ['Garba',
      line('M12 5Q11 16 23 16Q33 16 39 7M20 16Q26 22 21 26Q17 31 6 34Q24 42 42 31Q26 30 26 16M23 37l-3 7M27 37l5 4')+
      detail(dot(25,8,3.45)+fine('M8 23C-2 30 14 34 31 29C41 26 48 19 38 18M17 38Q28 43 42 35')), ['dance','dancer','spin','spins','turn']],
    running: ['Running',
      line('M7 26 13 13Q20 20 24 9Q27 22 39 26Q44 27 44 33C26 37 20 28 7 26ZM6 30C16 31 31 42 44 36')+
      fine('M22 19l6-3M25 23l6-3M29 26l6-3')+detail(dot(15,22,2.25)+line('M3 35h9M6 40h11')), ['run','runner','shoe','jogging','5k','10k']],
    photography: ['Photography',
      line('M11 14H6q-2 0-2 3v19q0 2 3 2h34q3 0 3-3V17q0-3-3-3h-8l-4-6H19l-4 6ZM7 10h4')+
      circle(24,25,8.75)+fine('M19 25q0-5 5-5')+detail(dot(37.5,19,2.45)), ['photo','photos','camera','camera lens','photograph','photographer','pictures','taking pictures']],
    flying: ['Flying',
      '<g transform="rotate(-16 24 24)">'+
      line('M2 16Q24 14.5 46 16Q45 19 42 19L31 19.5M17 19.5 6 19Q3 19 2 16Z')+
      line('M18 16 16 25Q16 32 24 32Q32 32 32 25L30 16M17 23Q24 20 31 23')+
      fine('M9 19 17 29M39 19 31 29M21.5 15 23 9H25L26.5 15M20 31 16 36M28 31 32 36')+
      line('M16 35v3M32 35v3')+
      detail(ink('M24 27Q16 29 14 28Q15 26 24 27Q32 25 34 26Q33 28 24 27Z')+dot(24,27,3))+'</g>',
      ['private pilot','pilot','aviation','flight','plane','airplane','aircraft','propeller']],
    djing: ['DJing',
      line('M35 33.8A17.5 17.5 0 1 1 37.9 22')+
      fine('M8 23A13 13 0 0 1 18 11M21 37A13 13 0 0 0 26 35.5')+
      circle(42,10,2.25)+line('M42 13V20Q42 23 39 24.5L33 28M33 26 27 29 29 32 35 29Z')+
      detail(dot(20.5,24,4.15)), ['dj','disc jockey','vinyl','record','turntable','mixing','music','decks']]
  },
  Framing: {
    moonlight: ['Moonlight',
      line('M3 38Q12 33 21 14Q28 29 44 36Q24 42 3 38Z')+
      fine('M10 39Q16 32 21 14Q22 27 31 39M39 7a7 7 0 1 1-9-3q0 10 9 3Z')+
      detail(dot(20,32,3)), ['light','lit tent','night light','lantern']],
    distance: ['Distance',
      line('M3 19Q14 11 24 15Q33 19 45 12M4 40C10 30 40 34 40 25C40 21 31 20 24 20')+
      fine('M4 26Q10 21 24 20M14 44Q23 38 35 37')+
      detail(dot(15,6,2.4)+line('M15 10v4')), ['scale','far away','near and far','horizon']],
    'star-trails': ['Star trails',
      line('M5 26A20 20 0 0 1 41 13M44 20Q45 26 42 31M13 31A14 14 0 0 1 9 22M12 15A14 14 0 0 1 37 25')+
      fine('M17 20A8 8 0 0 1 30 16M32 21A8 8 0 0 1 19 28')+
      detail(dot(24,22,2.9))+line('M3 42Q9 41 18 37L25 39L36 33Q41 34 45 37'), ['long exposure','stars','passage of time','night sky']],
    'single-frame': ['Single frame',
      line('M4 17V8h10M34 8h10v9M44 31v9H34M14 40H4v-9')+
      fine('M10 30C19 25 27 32 38 22')+detail(dot(14,18,3.15)), ['singles','viewfinder','single photograph','framing a shot']]
  },
  Ideas: {
    agents: ['Agents',
      line('M12 21C10 2 26 0 33 14C41 31 35 45 24 44C18 43 15 39 14 34')+
      line('M22 15C44 5 51 20 37 29C20 41 0 37 4 25Q5 21 12 17')+
      detail(dot(23,24,3.2))+dot(38.4,12.7,1.75), ['agent','ai agent','ai agents','automation']],
    decision: ['Decision',
      line('M23 43C23 24 20 21 6 12M23 40C23 26 32 24 37 13')+
      fine('M23 28V8')+
      circle(6,10,3.2)+dot(23,29,2.5)+detail(dot(38,9,4)), ['decisions','choice','tradeoff','trade-off','fork']],
    team: ['Team',
      circle(11,18,4.5)+circle(37,18,4.5)+detail(dot(24,12,5))+
      line('M3 35Q3 25 12 25M45 35Q45 25 36 25M11 39C11 18 36 14 36 39')+
      fine('M7 40Q22 41 40 35'), ['people','leadership','collaboration']],
    conversation: ['Conversation',
      line('M29 24Q25 29 14 28L5 33 8 25C-2 16 7 6 19 6C31 6 37 14 33 21M21 33Q26 38 34 37L43 41 40 34Q49 24 37 19')+
      detail(fine('M10 20Q19 20 26 14')+dot(26,14)), ['message','chat','discussion','meeting','meetings']],
    time: ['Time',
      line('M19 6A18.5 18.5 0 1 0 29 6M24 13V25')+
      fine('M8 25h3M24 38v3M37 25h3')+dot(24,5.5)+detail(line('M24 25L37 18')+dot(24,25,2.5)), ['clock','timer','duration']],
    care: ['Care',
      line('M23 40C15 34 3 26 4 16C5 5 19 4 24 15C31 2 45 7 44 18Q43 27 30 36')+
      detail(fine('M9 38C16 27 21 32 28 24C31 20 25 18 24 22C22 28 32 30 39 27')+dot(9,38,1.9)), ['heart','empathy']]
  },
  Writing: {
    note: ['Field note',
      line('M9 9Q19 9 36 5L39 37Q27 37 12 42ZM13 5l3 36')+
      fine('M20 17l11-2M22 29l5-1')+detail(line('M21 23l9-2')+dot(31,21,2.1)), ['field notes','notebook','journal']],
    quote: ['Quote',
      ink('M21 8C3 15 0 36 12 36C22 36 22 22 12 23C13 17 17 12 21 8ZM43 8C25 15 22 36 34 36C44 36 44 22 34 23C35 17 39 12 43 8Z')+
      detail(line('M10 42Q27 41 42 34')+dot(42,34,2.4)), ['quotes','quotation','blockquote']],
    link: ['Link',
      line('M22 16l7-7C40-2 52 14 38 24l-7 6M17 19l-8 7C-2 36 13 50 23 38l5-6')+
      detail(fine('M13 33Q24 27 34 14')+dot(24,24)), ['anchor','permalink','hyperlink']],
    bookmark: ['Bookmark',
      line('M11 42V9Q11 6 14 6H35Q37 6 37 9V41L24 30Z')+
      fine('M16 12H28')+detail(dot(17,12,2.1)+line('M28 6v12l3-2 3 2V6')), ['save','read later']],
    diagram: ['Diagram',
      line('M24 14V19C24 26 10 20 10 31M24 19C24 24 38 18 38 29M5 31h10v10H5zM33 29h10v10H33z')+
      detail(dot(24,9,4.85))+dot(24,21), ['flowchart','flow chart','workflow','process map']],
    raw: ['Raw notes',
      line('M4 35 13 15Q11 36 19 25C27 13 28 1 23 6C15 14 16 41 23 35Q27 32 35 18Q24 43 44 23')+
      detail(fine('M8 42Q16 37 40 35')+dot(37,11)), ['draft','rough','sketch','handwriting','notes']]
  },
  'Kite and city': {
    kite: ['Kite',
      line('M17 8Q32 8 44 26M39 4 23 28')+
      fine('M27 22C21 39 10 25 12 36Q13 42 3 44M21 28l-2 6 6-3Z')+
      detail(line('M17 8 39 4 44 26 23 28Z')+dot(27,22,2.45)), ['patang','kite flying']],
    breeze: ['Breeze',
      line('M4 22C19 22 43 18 39 8C36 1 25 8 31 13M9 29C25 29 47 23 44 35Q43 42 35 40')+
      fine('M14 36Q22 35 28 33')+detail(fine('M6 15Q18 16 22 11')+dot(22,11,2.1)), ['wind','air']],
    skyline: ['Chicago',
      line('M3 35h5V21h5v-7h4V9h6v16h5v-6h6v13h5v-6h4v9M18 9V3M22 9V4')+
      fine('M31 19v-5')+detail(dot(39,13,2.55)+fine('M4 39Q24 37 45 38M14 43l17-1')), ['city','buildings','lake michigan']]
  }
}
