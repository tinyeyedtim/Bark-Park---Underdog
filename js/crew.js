// The two teams: who they are, what they look like, and what they say. Change the words here as you like.
// Your own pup is 'you': any breed, dressed the way you dressed it in Style.
import { DOGS, COLORS } from './config.js';
import { CAST, face } from './toons.js';
import { Gear, deckColor, hatColor, tint } from './gear.js';
import { dressBoard } from './comic.js';

export const TEAM = {
  jax: { name: 'Team Jax', lead: 'jax', color: '#ff4a63', crew: ['tony', 'bob', 'rodney', 'mike', 'chad'], line: 'They look after each other.' },
  judge: { name: 'Team Judge', lead: 'judge', color: '#3f9bff', crew: ['bam', 'pawston', 'weepup', 'paulie', 'phil'], line: 'They play to win. And they prank.' } };
export const other = t => t === 'jax' ? 'judge' : 'jax';
// name, breed, bandana, hat, hat color, size, how high the voice is
export const CREW = {
  jax: { name: 'Jax', dog: 'jax' }, judge: { name: 'Judge', dog: 'judge' },
  tony: { name: 'Tony Pawk', dog: 'golden', band: 'red', hat: 'helmet', hatc: 'black' },
  bob: { name: 'Bob Burnquisk', dog: 'aussie', band: 'red', hat: 'beanie', hatc: 'green' },
  rodney: { name: 'Rodney Mutten', dog: 'collie', band: 'red', hat: 'none', hatc: 'own' },
  mike: { name: 'Mike Pawlely', dog: 'boxer', band: 'red', hat: 'back', hatc: 'black' },
  chad: { name: 'Chad Muzzleka', dog: 'husky', band: 'red', hat: 'bucket', hatc: 'yellow' },
  bam: { name: 'Bam Barkera', dog: 'beagle', band: 'blue', hat: 'beanie', hatc: 'purple' },
  pawston: { name: 'Eric Pawston', short: 'Pawston', dog: 'dachshund', band: 'blue', hat: 'cap', hatc: 'white' },
  weepup: { name: 'Wee Pup', short: 'Wee Pup', dog: 'shepherd', band: 'blue', hat: 'none', hatc: 'own', size: 1.22 },
  paulie: { name: 'Paulie Pawyan', dog: 'pomeranian', band: 'blue', hat: 'helmet', hatc: 'orange', size: .9 },
  phil: { name: 'Phil Barkera', dog: 'labrador', band: 'blue', hat: 'cap', hatc: 'green' },
  // the people: punks who hang around the skaters. They never skate. Rusty and Granny Riot are the old ones, Crumbs and Scab the kids
  rusty: { name: 'Rusty Nails', person: true }, vicky: { name: 'Vicky Volume', person: true }, knuckles: { name: 'Knuckles', person: true }, crumbs: { name: 'Crumbs', person: true }, granny: { name: 'Granny Riot', person: true }, static: { name: 'Static', person: true }, scab: { name: 'Scab', person: true },
  // the friends you meet on the tour, and one cat
  toro: { name: 'Toro', beast: true }, joey: { name: 'Joey', beast: true }, purrsley: { name: 'Reginald Purrsley', beast: true },
  gumbo: { name: 'Gumbo', dog: 'beagle', band: 'purple', hat: 'bucket', hatc: 'black', size: 1.1 }, surf: { name: 'Surf Pup', dog: 'jackrussell', band: 'teal', hat: 'none', hatc: 'own' }, mayor: { name: 'Mayor Biscuit', dog: 'labrador', band: 'purple', hat: 'none', hatc: 'own' },
  spaniel: { name: 'Eric Spaniel', dog: 'jackrussell', band: 'yellow', hat: 'back', hatc: 'pink' } };

/* ---------- how they are drawn in the comic ---------- */
const W = '#fffaf0', PINK = '#e9b7c6';
const LOOK = {
  husky: { fur: '#2f3140', dark: '#1d1f2b', muzzle: W, belly: W, toe: W, bib: W, legs: '#f7f1e6', legs2: '#d8d2cc', ear: 'point', inner: PINK, husky: true, bushy: true, iris: '#4cc4ff', glow: '#9fb0e0', bark: .95 },
  beagle: { fur: '#c67d38', dark: '#8a4f22', muzzle: W, belly: W, toe: W, bib: W, legs: '#f7f1e6', legs2: '#d8d2cc', ear: 'flop', husky: true, bark: 1.3 },
  dachshund: { fur: '#93482a', dark: '#5e2b16', muzzle: '#b8683c', belly: '#b8683c', ear: 'flop', bark: 1.45 },
  labrador: { fur: '#d3b07a', dark: '#a37d48', muzzle: '#ecd3a4', belly: '#ecd3a4', ear: 'flop', bark: .9 },
  golden: { fur: '#d9973f', dark: '#a56c28', muzzle: '#f2cb82', belly: '#f2cb82', ear: 'flop', bushy: true, bark: .95 },
  shepherd: { fur: '#c07c40', dark: '#3a2620', mask: '#30221f', muzzle: '#30221f', belly: '#dba468', ear: 'point', inner: '#8a5a3c', bushy: true, bark: .7 },
  collie: { fur: '#23222e', dark: '#17161e', muzzle: W, belly: W, toe: W, bib: W, ear: 'fold', husky: true, bushy: true, glow: '#8f9fd8', bark: 1.1 },
  boxer: { fur: '#bd7439', dark: '#7d4824', muzzle: '#3a2622', belly: W, toe: W, bib: W, ear: 'fold', jowl: true, stub: true, bark: .75 },
  jackrussell: { fur: '#f8f0e2', dark: '#b46a30', muzzle: W, belly: W, ear: 'fold', bark: 1.6 },
  aussie: { fur: '#8e97ab', dark: '#535b72', muzzle: W, belly: W, toe: W, bib: W, ear: 'fold', husky: true, bushy: true, bark: 1.15 },
  pomeranian: { fur: '#d17c30', dark: '#a2571b', muzzle: '#f0b468', belly: '#f0b468', ear: 'point', inner: '#8a4a20', bushy: true, chubby: true, bark: 1.75 } };
const color = k => COLORS[k]?.[1];
for (const [k, c] of Object.entries(CREW)) { if (c.person) continue; if (LOOK[c.dog]) { CAST[k] = { ...LOOK[c.dog], name: c.name, scarf: color(c.band), hat: c.hat === 'none' ? '' : c.hat, hatc: color(c.hatc) }; dressBoard(k, { own: DOGS[c.dog].color, own2: DOGS[c.dog].color2 }); } else CAST[k].name = c.name; }
// your pup, in the clothes it wears right now
export function dressYou(dog, name) { const g = Gear.of(dog), d = DOGS[dog], hat = { cap: 'cap', trucker: 'cap', mailcap: 'cap', back: 'back', beanie: 'beanie', bucket: 'bucket', helmet: 'helmet', foodbowl: 'helmet', duke: 'helmet', cone: 'cone' }[g.hat] || ''; CAST.you = { ...LOOK[dog], name, crown: g.hat === 'crown', scarf: g.band === 'none' ? '' : tint(g.band) || d.color, hat, hatc: g.hatc === 'own' ? hatColor(g, d.color) : tint(g.hatc) }; dressBoard('you', { own: deckColor(g, d.color), own2: tint(g.wheels) || d.color2 }); }
// a face in a circle, for the speech bubbles. Kept as a picture file, so a graphics crash cannot wipe it
const faces = {}; export function portrait(who, look = {}) { if (CREW[who]?.person) return `assets/people/${who}.webp`; const id = who + JSON.stringify(look); if (faces[id] && who !== 'you') return faces[id]; const c = document.createElement('canvas'); c.width = c.height = 144; const x = c.getContext('2d'), t = Object.keys(TEAM).find(k => k === who || TEAM[k].crew.includes(who)); x.fillStyle = t ? TEAM[t].color : '#ffd23e'; x.fillRect(0, 0, 144, 144); face(x, who, 70, 82, 92, { turn: .3, mouth: 'smile', ...look }); return faces[id] = c.toDataURL('image/png'); }

/* ---------- lines while you skate ---------- */
export const CHEER = {
  jax: ['That\'s my pup!', 'Nice one!'], judge: ['Pretty!', 'I\'d clap, but I\'m on wheels.'], tony: ['Steady.', 'I\'ve done that one. Yours was better.'], bob: ['Higher.', 'The sky says hi.'], rodney: ['Technically impossible. Well done.', 'I have notes. Good notes.'],
  mike: ['YES!', 'I\'M PROUD AND HUNGRY!'], chad: ['Smooth.', 'That had a beat to it.'], bam: ['Do it again but worse!', 'Ha! Do my dad next!'], pawston: ['Clean.', 'Are you going to finish that?'], weepup: ['Small trick. I like small things.'], paulie: ['Needs more fire!', 'I\'d have done it backwards!'], phil: ['Lovely, dear!', 'Drink some water!'],
  toro: ['OLÉ!', 'Beautiful! No cape at all!'], joey: ['Good on ya!', 'Nearly as high as me, mate!'], gumbo: ['That swings.', 'Play it again, pup.'], spaniel: ['I taught them that.', 'Was anyone filming? No? Then it didn\'t happen.'] };
export const OUCH = {
  jax: ['Shake it off. Literally.', 'One more. You\'ve got one more.'], judge: ['Did the ground win?'], tony: ['Walk it off. Sorry. Roll it off.'], bob: ['The ground is also nice.'], rodney: ['Correct. Until the end.'], mike: ['FALLING IS JUST SKATING DOWN!'], chad: ['Happens to the cool ones.'],
  bam: ['Your shoelace is untied! You don\'t wear shoes!'], pawston: ['Be the butter, not the toast.'], weepup: ['Floor. Rude.'], paulie: ['AGAIN!'], phil: ['Did you eat enough today?'],
  toro: ['The floor is a red cloth. Do not fall for it.'], joey: ['Feet first, mate. Feet first.'], gumbo: ['Even a bad note is music.'], granny: ['Up you get, sweetie. I\'ve had worse at breakfast.'],
  rusty: ['I\'ve fallen off better things than that, kid. Go again.'], vicky: ['I couldn\'t hear that over how quiet it was. LOUDER!'], knuckles: ['That was almost scary. Almost.'], crumbs: ['The pizza is cold now. I ate it. We can try a new one!'] };
// people who just stand around in the city: where, and what they say when you roll by
export const BYSTANDERS = [
  { who: 'static', at: [-22, 38.5], say: ['WHAT? I have headphones on!', 'The river has no beat. I checked.', 'My band is called Wet Socks. We need a dog.'] },
  { who: 'granny', at: [11, -30.9], say: ['I was in the front row before your grandpa was a puppy.', 'Knitting is just slow moshing.', 'Loud is good for the bones, sweetie!'] },
  { who: 'scab', at: [84, -32], say: ['I have nine band-aids. Wanna see?', 'My mom says I can have a dog when I stop being like this.', 'Do a flip! Do TWO flips! Do a HUNDRED!'] } ];
