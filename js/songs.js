// The music: which song plays where. All songs are free to use. The ones marked 'by' ask for the maker's name: it is in Settings, Music credits
export const SONGS = {
  punk: { file: 'cheerful-punk', name: 'Fast cheerful punk rock', who: 'annandistance' }, blood: { file: 'flesh-and-blood', name: 'Flesh and Blood', who: 'Pro Sensory' }, jams: { file: 'jams', name: 'Jams', who: 'HoliznaCC0' },
  funky: { file: 'funky-jam', name: 'Funky hip hop jam', who: 'omfgdude' }, grip: { file: 'griphop', name: 'Griphop', who: 'Kevin MacLeod', by: 'incompetech.com' }, pyro: { file: 'pyro-flow', name: 'Pyro Flow', who: 'Kevin MacLeod', by: 'incompetech.com' },
  stylish: { file: 'stylish', name: 'Stylish hip hop', who: 'Melatronic', by: 'freemusicarchive.org' }, dubs: { file: 'dubs', name: 'Hip Hop Dubs', who: 'Joseph Sacco', by: 'freemusicarchive.org' }, groovy: { file: 'groovy-techno', name: 'Groovy Techno', who: 'Playsound', by: 'freemusicarchive.org' },
  neon: { file: 'neon-sign', name: 'Neon Sign Circuit', who: 'MintoDog' }, sewer: { file: 'sewer-nightclub', name: 'Sewer Nightclub', who: 'section31' },
  surf: { file: 'ghost-surf', name: 'Ghost Surf Rock', who: 'Loyalty Freak Music' }, bap: { file: 'bap-boom', name: 'Bap Boom', who: 'Ketsa', by: 'freemusicarchive.org' }, dope: { file: 'dope-beatz', name: 'Dope Beatz', who: 'Ketsa', by: 'freemusicarchive.org' },
  illest: { file: 'who-da-illest', name: 'Who da Illest', who: 'Ketsa', by: 'freemusicarchive.org' }, stake: { file: 'at-stake', name: 'At Stake', who: 'Ketsa', by: 'freemusicarchive.org' }, soul: { file: 'soul-run', name: 'Soul Run', who: 'Ketsa', by: 'freemusicarchive.org' },
  road: { file: 'on-dat-road', name: 'On Dat Road', who: 'Ketsa', by: 'freemusicarchive.org' }, phonk: { file: 'phonk-ish', name: 'Phonk ish', who: 'HoliznaCC0' }, flip: { file: 'flipping-in', name: 'Flipping In', who: 'Wax Lyricist' },
  sunny: { file: 'sunny-side', name: 'Sunny Side Groove', who: 'Veslair music', by: 'freemusicarchive.org' }, pocket: { file: 'pocket-sunshine', name: 'Pocket Full of Sunshine', who: 'Veslair music', by: 'freemusicarchive.org' }, funked: { file: 'funked-up', name: 'Funked Up', who: 'Joth' },
  propulsion: { file: 'propulsion', name: 'Propulsion', who: 'Musca', by: 'freemusicarchive.org' }, trance: { file: 'trance-wave', name: 'Trance Wave', who: 'Joseph Sacco', by: 'freemusicarchive.org' }, riding: { file: 'riding-high', name: 'Riding High', who: 'Joseph Sacco', by: 'freemusicarchive.org' }, topgun: { file: 'top-gun', name: 'Top Gun', who: '1000 Handz', by: 'freemusicarchive.org' }
};
// one song goes round and round. More songs take turns, and the next visit starts with the next one
export const PLAYS = {
  menu: ['funky', 'stylish', 'flip'],
  both: Object.keys(SONGS),   // 2 Players: two dogs are in two places, so every song
  // each part of the city has its own: punk and grit in the warehouse, hip hop downtown, sunny funk and electronic at the University
  downtown: ['stylish', 'bap', 'dope', 'illest', 'road', 'soul', 'flip', 'stake', 'funky'],
  warehouse: ['punk', 'blood', 'grip', 'surf', 'phonk', 'dubs', 'pyro', 'sewer', 'jams'],
  // the stops of the tour
  barkcelona: ['sunny', 'groovy', 'surf', 'pocket', 'funked', 'jams', 'riding'], barklin: ['trance', 'propulsion', 'neon', 'phonk', 'dubs', 'grip', 'sewer'], pawstralia: ['surf', 'riding', 'sunny', 'topgun', 'punk', 'flip', 'jams'],
  howleans: ['soul', 'bap', 'funky', 'pocket', 'stake', 'funked', 'dope'], barktopia: ['punk', 'blood', 'pyro', 'grip', 'topgun', 'surf', 'phonk', 'jams'],
  college: ['sunny', 'pocket', 'funked', 'groovy', 'riding', 'propulsion', 'trance', 'neon', 'topgun']
};
// the songs for the comic scenes: { scene: 'song' }
export const SCENE_SONGS = { van: 'neon', buckets: 'grip', last: 'jams', pick: 'funky', picked: 'riding', start: 'sunny', credit: 'stake', score: 'surf',
  bridge: 'sunny', room: 'groovy', trade: 'stake', others: 'trance', cat: 'propulsion', swap: 'pocket', bangkollar: 'dubs', beach: 'surf', almost: 'riding', tape: 'phonk', worst: 'jams', baddogs: 'soul', bill: 'bap', call: 'stake', catcher: 'grip', top: 'topgun', onerun: 'blood', result: 'neon', realtape: 'soul', bath: 'sunny', thanks: 'punk', letters: 'groovy' };
