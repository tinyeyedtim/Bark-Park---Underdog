// The story of Underdog: every word and every picture of the comic scenes. Empty for now. Bark Park's own story.js shows how a full one looks.
// A page is 1600 wide and 1000 high. A panel: p = [x, y, width, height] or four corners. bg = background. art = [who, x, y, size, look]. say = [who, words, x, y, options]. sfx = [word, x, y, size, turn, colours].
// x and y inside a panel go from 0 (left, top) to 1 (right, bottom). who: jax judge king duke guard (black Boxer) guard2 (white Shepherd) pup pup2 athena (the Skate Queen, a husky). @jax = only the face. #name = a thing from sets.js. out: 1 = it bursts out of its panel.
// type: shout, think, cap (a caption box). board: mine = red for Jax, blue with red scratches for Judge. loan = the King's plank, gold, jax = the red one, worn = after the melting pot. cape: its colour. spin: a swing that misses.
export const W = 1600, H = 1000;
export const STORY = { testing: true };   // testing: everything is open and every scene plays each time
export const SCENES = {};   // name: { name, pages: [[panel, panel, ...], ...] }
