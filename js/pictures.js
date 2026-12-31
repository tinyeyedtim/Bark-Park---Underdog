// Every picture the game paints itself. When the graphics chip runs out of memory the browser throws these away, so each one remembers how it was painted and can be painted again.
// LITE is an Xbox (index.html): there the paintings stay in normal memory, and everything is drawn smaller. Other devices do not notice this file until something breaks.
import * as T from '../lib/three.min.js';
export const LITE = !!globalThis.LITE;
export const soft = c => { if (LITE) c.getContext('2d', { willReadFrequently: true }); return c; };   // a canvas keeps the way it was first opened
const kept = new Set(), first = new Set(); let resting = false;
export function painted(paint) { const c = paint(), t = new T.CanvasTexture(c), k = { t, paint }; kept.add(k); watch(k); t.addEventListener('dispose', () => { if (resting) return; kept.delete(k); t.image.width = 0; }); return t; }
function again(k) { const old = k.t.image; k.t.image = k.paint(); k.t.needsUpdate = true; old.width = 0; watch(k); }
function watch(k) { const c = k.t.image; c.addEventListener?.('contextrestored', () => setTimeout(() => { if (kept.has(k) && k.t.image === c) again(k); }, 300)); }   // only this one was lost
export const onRepaint = f => first.add(f);
export function repaint() { for (const f of first) f(); for (const k of [...kept]) again(k); }
export function rest() { resting = true; for (const k of kept) k.t.dispose(); resting = false; }   // off the graphics chip for now. They go back by themselves when they are drawn
let shrink = 1; export const smaller = () => { shrink = Math.max(.5, shrink * .8); };
export const fit = (d, share = 1) => LITE ? Math.min(d, Math.sqrt(1600 * 900 / share / Math.max(1, innerWidth * innerHeight))) * shrink : d;   // Xbox: about 1600 x 900
