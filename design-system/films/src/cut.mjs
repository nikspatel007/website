// Frame numbers are inclusive at the in point and exclusive at the out point.
export const rate = 24
export const frames = 18 * rate
export const cut = { reel: 0, joint: 96, sail: 138, flight: 210 }
export const cards = [
  { start: 249, end: 352, lines: ['A little piece of Gujarat', 'flying over Lake Michigan.'] },
  { start: 357, end: frames, lines: ['Nik Patel'], hold: true },
]
export const checks = [
  0, 31, 57, 91, 97, 119, 137, 142, 166, 205, 210, 232, 251, 283, 315, 369, 396, 431,
]
