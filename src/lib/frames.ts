// Only front-facing frames align with the portrait in the fitting room.
const frames = new Set([
  'balenciaga-cat',
  'candy-heart',
  'pixel-party',
  'mint-frame',
  'clear-frame',
  'retro-shade',
  'mist-aviator',
])
export const fitsPortrait = (slug: string) => frames.has(slug)
