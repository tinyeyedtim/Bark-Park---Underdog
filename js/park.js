// The skateparks: one list of pieces gives both the riding surface (height at any x,z) and the drawn shapes.
import { CFG } from './config.js';
import * as T from '../lib/three.min.js';
export let X = 33, Z = 24, LETTERS = [], BONE = null, SPAWN = {}, MENU = {}, parkId = '';   // half size of the park, letter spots, start, where the dogs wait in the menus
let rim = 7, LOOK = {};
// Only for a park that is not a plain rectangle. AREA: the rectangles you can be in, [x0, x1, z0, z1]. DROP: the mega ramp, see goldPipe
// LANE: a halfpipe seen from the side, where you only go up and down. top: height of the edge, edge: how far it is from the middle
export let AREA = null, DROP = null, LANE = null; const spot2 = { x: 0, z: 0 };
export const within = (x, z, m = 0) => { if (!AREA) return x >= -X + m && x <= X - m && z >= -Z + m && z <= Z - m; for (const r of AREA) if (x >= r[0] + m && x <= r[1] - m && z >= r[2] + m && z <= r[3] - m) return true; return false; };
export function nearest(x, z, m = 0, o = spot2) { if (within(x, z, m)) { o.x = x; o.z = z; return o; } let bd = 1e9; for (const r of AREA || [[-X, X, -Z, Z]]) { const a = Math.max(r[0] + m, Math.min(r[1] - m, x)), b = Math.max(r[2] + m, Math.min(r[3] - m, z)), d = Math.hypot(a - x, b - z); if (d < bd) { bd = d; o.x = a; o.z = b; } } return o; }   // the closest place inside the park
let PACE = null, lay = null;    // PACE: faster spots. lay: the slope that new pieces are built on
export const PARKS = { downtown: 'Downtown Barkston', barkcelona: 'Barkcelona', barklin: 'Barklin', pawstralia: 'Pawstralia', howleans: 'New Howleans', barktopia: 'Barktopia' };
export const pace = (x, z, vx = 0) => PACE ? PACE(x, z, vx) : 1, setPace = f => { PACE = f; };   // vx: how fast you go to the right, for spots that are only faster in one direction
export const C = { floor: '#efc2a4', cream: '#f6ead2', slate: '#7f9db4', slate2: '#5d7a99', wood: '#d9a877', wood2: '#c98f63', peach: '#f59a73', plum: '#7b5f7d', orange: '#ff8a2b', pink: '#ff4f9a', teal: '#27c4b6', yellow: '#ffd23e', brick: '#b8553f', ink: '#1d1830', white: '#fff6e6', steel: '#8fa3b5', leaf: '#e59a35' };

/* ---------- profile parts ---------- */
const arcUp = (y0, h, steep, o = {}) => { const r = h / steep, m = Math.acos(1 - steep), W = r * Math.sin(m);
  return { W, len: r * m, n: 12, y1: y0 + h, f: u => y0 + r - Math.sqrt(Math.max(1e-6, r * r - u * u)), d: u => u / Math.sqrt(Math.max(1e-6, r * r - u * u)),
    pt: a => { const p = a * m; return [r * Math.sin(p), y0 + r * (1 - Math.cos(p)), -Math.sin(p), Math.cos(p)]; }, color: C.wood, kind: 1, ...o }; };
const arcDown = (y0, h, steep, o = {}) => { const q = arcUp(y0, h, steep); return { ...q, y1: y0, f: u => q.f(q.W - u), d: u => -q.d(q.W - u), pt: a => { const p = q.pt(1 - a); return [q.W - p[0], p[1], -p[2], p[3]]; }, ...o }; };
const line = (y0, y1, W, o = {}) => { const k = (y1 - y0) / W, L = Math.hypot(1, k); return { W, len: W * L, n: 1, y1, f: u => y0 + k * u, d: () => k, pt: a => [a * W, y0 + k * a * W, -k / L, 1 / L], color: C.slate, kind: 0, ...o }; };
const curve = (y0, k0, k1, W, o = {}) => { const f = u => y0 + k0 * u + (k1 - k0) * u * u / (2 * W), d = u => k0 + (k1 - k0) * u / W; let len = 0; for (let i = 0; i < 20; i++) len += Math.hypot(W / 20, f(W * (i + 1) / 20) - f(W * i / 20)); return { W, len, n: 14, y1: f(W), f, d, pt: a => { const k = d(a * W), l = Math.hypot(1, k); return [a * W, f(a * W), -k / l, 1 / l]; }, color: C.wood, kind: 0, ...o }; };   // the slope changes evenly from k0 to k1
const flat = (y, W, o = {}) => line(y, y, W, { color: C.cream, ...o });
const profile = segs => { let u = 0; for (const s of segs) { s.u0 = u; u += s.W; } return { segs, W: u, at(v) { for (const s of segs) if (v <= s.u0 + s.W + 1e-9) return s; return segs[segs.length - 1]; } }; };

/* ---------- geometry collector ---------- */
const col = new T.Color();
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.k = []; this.uv = []; this.i = []; }
  v(p, n, c, e, k, u, v) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c.r, c.g, c.b); this.e.push(e[0], e[1], e[2], e[3]); this.k.push(k); this.uv.push(u, v); return this.k.length - 1; }
  tri(a, b, c) { const P = this.p, N = this.n, A = a * 3, B = b * 3, D = c * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[A], vy = P[D + 1] - P[A + 1], vz = P[D + 2] - P[A + 2];
    const s = (uy * vz - uz * vy) * N[a * 3] + (uz * vx - ux * vz) * N[a * 3 + 1] + (ux * vy - uy * vx) * N[a * 3 + 2]; s >= 0 ? this.i.push(a, b, c) : this.i.push(a, c, b); }
  grid(ni, nj, fn, color, kind) { const c = new T.Color(color), id = []; for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { const q = fn(i / ni, j / nj); id.push(this.v(q.p, q.n, c, q.e || [9, 9, 9, 9], kind, q.u, q.v)); }
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const a = id[i * (nj + 1) + j], b = id[(i + 1) * (nj + 1) + j]; this.tri(a, b, b + 1); this.tri(a, b + 1, a + 1); } }
  // flat upright or lying rectangle: origin, two edge vectors, normal
  rect(o, a, b, n, color, kind) { const la = Math.hypot(...a), lb = Math.hypot(...b); this.grid(1, 1, (s, t) => ({ p: [o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t, o[2] + a[2] * s + b[2] * t], n, e: [s * la, (1 - s) * la, t * lb, (1 - t) * lb], u: s * la, v: t * lb }), color, kind); }
  poly(pts, holes, y, color, kind) { const V = a => a.map(q => new T.Vector2(q[0], q[1])), P = V(pts), H = holes.map(V); if (T.ShapeUtils.isClockWise(P)) P.reverse(); H.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse(); });
    const f = T.ShapeUtils.triangulateShape(P, H), c = new T.Color(color), b = this.k.length; [P, ...H].flat().forEach(q => this.v([q.x, y, q.y], [0, 1, 0], c, [9, 9, 9, 9], kind, q.x, q.y)); f.forEach(t => this.tri(b + t[0], b + t[1], b + t[2])); }
  add(g, m, color, kind = 3) { const c = new T.Color(color), b = this.k.length, P = g.attributes.position, N = g.attributes.normal, p = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix4().copy(m).invert().transpose();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).transformDirection(nm); this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.e.push(9, 9, 9, 9); this.k.push(kind); this.uv.push(p.x + p.z, p.y); }
    const I = g.index; for (let i = 0; i < (I ? I.count : P.count); i += 3) { const q = j => b + (I ? I.getX(j) : j); this.i.push(q(i), q(i + 1), q(i + 2)); } }
  tube(pts, r, color, closed = false, sides = 7) { const A = new T.Vector3(), B = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), n = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) { A.fromArray(pts[i]); B.fromArray(pts[(i + 1) % pts.length]); const L = A.distanceTo(B); if (L < 1e-4) continue; const m = new T.Matrix4().compose(A.clone().lerp(B, .5), q.setFromUnitVectors(up, B.clone().sub(A).normalize()), new T.Vector3(1, 1, 1)); this.add(new T.CylinderGeometry(r, r, L + r * .5, sides, 1), m, color, 3); } }
  build() { const g = new T.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new T.Float32BufferAttribute(a, s)); F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); F('edge', this.e, 4); F('kind', this.k, 1); F('uv', this.uv, 2); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}

/* ---------- pieces ---------- */
const features = [];
// Journey only. decks: floors above the path, solid from above and open from below. walls: panels to ride along. gaps: jumps that pay a bonus
export const decks = [], walls = [], gaps = [];
export const rails = [];      // things you can grind: { pts:[[x,y,z]..], closed, kind, near }. near(x, z): only from there, so you cannot grab one through a wall
const rail = (kind, pts, o = {}) => { if (lay) pts = pts.map(p => [p[0], p[1] + lay(p[0], p[2]), p[2]]); const r = { kind, pts, closed: false, ...o }; const n = r.closed ? pts.length : pts.length - 1; r.segs = []; r.len = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); r.segs.push({ a, b, L, s: r.len, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L] }); r.len += L; } rails.push(r); return r; };
const bend = (pts, n = 3) => { for (let k = 0; k < n; k++) { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = t => a.map((v, j) => v + (b[j] - v) * t); if (i) o.push(m(.25)); if (i < pts.length - 2) o.push(m(.75)); } o.push(pts[pts.length - 1]); pts = o; } return pts; };   // round off the corners of a path
const join = (...rs) => { let pts = rs[0].pts; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), end = l => l[l.length - 1]; if (Math.min(d(pts[0], rs[1].pts[0]), d(pts[0], end(rs[1].pts))) < .05) pts = [...pts].reverse(); for (const r of rs.slice(1)) { const q = d(end(pts), r.pts[0]) < d(end(pts), end(r.pts)) ? r.pts : [...r.pts].reverse(); if (d(end(pts), q[0]) > .05) throw new Error('rails do not meet'); pts = [...pts, ...q.slice(1)]; } for (const r of rs) rails.splice(rails.indexOf(r), 1); const keep = lay; lay = null; const out = rail(rs[0].kind, pts); lay = keep; return out; };   // several edges become one long grind
const D2 = Math.PI / 180;

class Extrude {            // a side profile pulled along a straight line. yaw is the uphill direction (0 = +x, 90 = +z)
  constructor(ox, oz, yaw, w0, w1, segs, o = {}) { Object.assign(this, { ox, oz, w0, w1, o }); this.c = Math.round(Math.cos(yaw * D2) * 1e6) / 1e6; this.s = Math.round(Math.sin(yaw * D2) * 1e6) / 1e6; this.pr = profile(segs); this.base = o.lay || lay; features.push(this); }
  P(u, w) { return [this.ox + u * this.c - w * this.s, this.oz + u * this.s + w * this.c]; }
  h(x, z, o) { const dx = x - this.ox, dz = z - this.oz, u = dx * this.c + dz * this.s, w = -dx * this.s + dz * this.c; if (u < 0 || u > this.pr.W || w < this.w0 || w > this.w1) return false;
    const s = this.pr.at(u), B = this.base, y = s.f(u - s.u0) + (B ? B(x, z) : 0); if (y <= o.h) return false; const d = s.d(u - s.u0); o.h = y; o.gx = d * this.c + (B ? B.gx : 0); o.gz = d * this.s; o.kind = s.stairs ? 'stairs' : s.kind; return true; }
  spot(i, a, b, off = 0) { const s = this.pr.segs[i], q = s.pt(a), p = this.P(s.u0 + q[0] + q[2] * off, b); return { p: [p[0], q[1] + q[3] * off, p[1]], n: [q[2] * this.c, q[3], q[2] * this.s] }; }
  lip(i, kind = 'coping') { const s = this.pr.segs[i], y = s.y1, a = this.P(s.u0 + s.W, this.w0), b = this.P(s.u0 + s.W, this.w1); return rail(kind, [[a[0], y, a[1]], [b[0], y, b[1]]]); }
  start(i, kind = 'coping') { const s = this.pr.segs[i], y = s.f(0), a = this.P(s.u0, this.w0), b = this.P(s.u0, this.w1); return rail(kind, [[a[0], y, a[1]], [b[0], y, b[1]]]); }
  side(is, w, kind = 'ledge') { const pts = []; for (const i of is) { const s = this.pr.segs[i]; if (!pts.length) { const p = this.P(s.u0, w); pts.push([p[0], s.f(0), p[1]]); } const p = this.P(s.u0 + s.W, w); pts.push([p[0], s.y1, p[1]]); } return rail(kind, pts); }
  mesh(G) { const { w0, w1, c, s: sn } = this, W = w1 - w0, sideCol = this.o.side || C.plum, wn = [-sn, 0, c];
    this.pr.segs.forEach((s, i) => {
      if (s.stairs) { const N = s.stairs, up = s.f(s.W) > s.f(0), lo = Math.min(s.f(0), s.f(s.W)), H = Math.abs(s.f(s.W) - s.f(0)) / N, D = s.W / N;
        for (let k = 0; k < N; k++) { const y = lo + H * (up ? k + 1 : N - k), a = this.P(s.u0 + k * D, w0), v = [c * D, 0, sn * D], w = [-sn * W, 0, c * W]; G.rect([a[0], y - .06, a[1]], v, w, [0, 1, 0], k % 2 ? C.cream : C.peach, 0);
          const f = this.P(s.u0 + (up ? k : k + 1) * D, w0); G.rect([f[0], y - H - .06, f[1]], [0, H, 0], w, up ? [-c, 0, -sn] : [c, 0, sn], C.plum, 0); } }
      else { const nj = 1; G.grid(s.n, nj, (a, b) => { const q = this.spot(i, a, w0 + b * W); return { p: q.p, n: q.n, e: [a * s.len, (1 - a) * s.len, b * W, (1 - b) * W], u: w0 + b * W, v: s.u0 + a * s.len }; }, s.color, s.kind); }
      for (const e of [0, 1]) { const w = e ? w1 : w0, n = e ? wn : wn.map(v => -v), U = this.pr.W; if (Math.max(s.f(0), s.y1) < .01) continue;
        G.grid(s.n, 1, (a, t) => { const q = s.pt(a), p = this.P(s.u0 + q[0], w), y = q[1] * t, u = s.u0 + q[0]; return { p: [p[0], y, p[1]], n, e: [u, U - u, y, q[1] - y], u, v: y }; }, sideCol, 0); }
    });
    const S = this.pr.segs, y0 = S[0].f(0), L = S[S.length - 1], y1 = L.y1, w = [-sn * W, 0, c * W];
    if (y0 > .01) { const a = this.P(0, w0); G.rect([a[0], 0, a[1]], w, [0, y0, 0], [-c, 0, -sn], sideCol, 0); }
    if (y1 > .01) { const a = this.P(this.pr.W, w0); G.rect([a[0], 0, a[1]], w, [0, y1, 0], [c, 0, sn], sideCol, 0); }
  }
}
class Radial {             // a profile swept around a centre. dir 1 = rises going outward, -1 = rises toward the centre
  constructor(cx, cz, r0, a0, segs, o = {}) { Object.assign(this, { cx, cz, r0, a0, o }); this.pr = profile(segs); this.dir = o.dir || 1; this.base = lay; features.push(this); }  // covers a quarter turn starting at a0 degrees
  h(x, z, o) { const dx = x - this.cx, dz = z - this.cz, a = this.a0 * D2, c = Math.cos(a), s = Math.sin(a), p = dx * c + dz * s, q = -dx * s + dz * c; if (p < 0 || q < 0) return false;
    const R = Math.hypot(dx, dz); let u = this.dir > 0 ? R - this.r0 : this.r0 - R; const B = this.o.box; if (u < 0) return false;
    if (u > this.pr.W) { if (!B || x < B[0] || x > B[1] || z < B[2] || z > B[3]) return false; u = this.pr.W; }
    if (B && (x < B[0] || x > B[1] || z < B[2] || z > B[3])) return false;
    const g = this.pr.at(u), S = this.base, y = g.f(u - g.u0) + (S ? S(x, z) : 0); if (y <= o.h) return false; const d = u >= this.pr.W ? 0 : g.d(u - g.u0) * this.dir; o.h = y; o.gx = (R > 1e-4 ? d * dx / R : 0) + (S ? S.gx : 0); o.gz = R > 1e-4 ? d * dz / R : 0; o.kind = g.kind; return true; }
  P(u, t) { const R = this.dir > 0 ? this.r0 + u : this.r0 - u, a = (this.a0 + t * 90) * D2; return [this.cx + Math.cos(a) * R, this.cz + Math.sin(a) * R, Math.cos(a), Math.sin(a)]; }
  spot(i, a, t, off = 0) { const s = this.pr.segs[i], q = s.pt(a), p = this.P(s.u0 + q[0], t), n = [q[2] * p[2] * this.dir, q[3], q[2] * p[3] * this.dir]; return { p: [p[0] + n[0] * off, q[1] + n[1] * off, p[1] + n[2] * off], n }; }
  lip(i) { const s = this.pr.segs[i], pts = []; for (let k = 0; k <= 10; k++) { const p = this.P(s.u0 + s.W, k / 10); pts.push([p[0], s.y1, p[1]]); } return rail('coping', pts); }
  mesh(G) { const M = 12; this.pr.segs.forEach((s, i) => { const R = Math.max(1, this.dir > 0 ? this.r0 + s.u0 + s.W / 2 : this.r0 - s.u0 - s.W / 2), L = R * Math.PI / 2;
      G.grid(s.n, M, (a, t) => { const q = this.spot(i, a, t); return { p: q.p, n: q.n, e: [a * s.len, (1 - a) * s.len, 9, 9], u: t * L, v: s.u0 + a * s.len }; }, s.color, s.kind);
      if (this.o.caps) for (const t of [0, 1]) { const an = (this.a0 + t * 90) * D2, n = t ? [-Math.sin(an), 0, Math.cos(an)] : [Math.sin(an), 0, -Math.cos(an)]; G.grid(s.n, 1, (a, b) => { const q = s.pt(a), p = this.P(s.u0 + q[0], t), y = q[1] * b; return { p: [p[0], y, p[1]], n, e: [9, 9, y, q[1] - y], u: s.u0 + q[0], v: y }; }, C.plum, 0); } });
    const B = this.o.box; if (B && this.dir > 0) { const pts = []; for (let k = 0; k <= M; k++) { const p = this.P(this.pr.W, k / M); pts.push([p[0], p[1]]); } const e = pts[M], f = pts[0]; // fill the deck out to the box corner
      const cx = Math.cos((this.a0 + 45) * D2) > 0 ? B[1] : B[0], cz = Math.sin((this.a0 + 45) * D2) > 0 ? B[3] : B[2]; const L = this.pr.segs[this.pr.segs.length - 1];
      const horizontal = Math.abs(Math.cos(this.a0 * D2)) > .5; pts.push(horizontal ? [e[0], cz] : [cx, e[1]], [cx, cz], horizontal ? [cx, f[1]] : [f[0], cz]); G.poly(pts, [], L.y1, C.cream, 0); } }
}

/* ----- the raised deck with the peanut bowl ----- */
const BOWL = { y: 2.25, x0: -X, x1: -3, z0: -Z, z1: -5, A: [-22, -14.7, 6.3], B: [-11, -14.4, 5.1], w: 2.9, deep: 3.3, shallow: 2.4 };
export function bowlSD(x, z) { const { A, B } = BOWL, p = x - A[0], q = z - A[1], r = x - B[0], s = z - B[1], a = Math.sqrt(p * p + q * q) - A[2], b = Math.sqrt(r * r + s * s) - B[2], k = 3.2, h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }
const bowlH = (x, z) => { const d = -bowlSD(x, z); if (d <= 0) return BOWL.y; const t = T.MathUtils.smoothstep(x, -21, -12), D = BOWL.deep + (BOWL.shallow - BOWL.deep) * t, q = 1 - Math.min(1, d / BOWL.w), S = .8, m2 = 1 - (1 - S) ** 2; return BOWL.y - D * (1 - (1 - Math.sqrt(1 - q * q * m2)) / S); };
const bowl = { h(x, z, o) { if (x > BOWL.x1 || z > BOWL.z1) return false; o.h = bowlH(x, z); o.kind = 0; if (bowlSD(x, z) < 0) { const e = .004; o.gx = (bowlH(x + e, z) - bowlH(x - e, z)) / (2 * e); o.gz = (bowlH(x, z + e) - bowlH(x, z - e)) / (2 * e); } else o.gx = o.gz = 0; return true; },
  outline(d) { const pts = [], N = 72, { A, B } = BOWL; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = [(A[0] + B[0]) / 2 + Math.cos(a) * 14, -14.5 + Math.sin(a) * 11]; let x = c[0], z = c[1];
      for (let k = 0; k < 60; k++) { const s = bowlSD(x, z), e = .01, gx = (bowlSD(x + e, z) - bowlSD(x - e, z)) / .02, gz = (bowlSD(x, z + e) - bowlSD(x, z - e)) / .02, l = Math.hypot(gx, gz) || 1; x -= gx / l * s * .8; z -= gz / l * s * .8; }
      if (d) { const M = 24; for (let k = 0; k < M; k++) { const e = .01, gx = (bowlSD(x + e, z) - bowlSD(x - e, z)) / .02, gz = (bowlSD(x, z + e) - bowlSD(x, z - e)) / .02, l = Math.hypot(gx, gz) || 1; x -= gx / l * d / M; z -= gz / l * d / M; } }
      pts.push([x, z]); } return pts; },
  mesh(G) { const R = 11, rings = []; for (let k = 0; k <= R; k++) rings.push(this.outline(BOWL.w * k / R)); const N = rings[0].length, o = {};
    G.grid(R, N, (a, b) => { const p = rings[Math.round(a * R)][Math.round(b * N) % N]; o.h = -9; this.h(p[0] * .9999, p[1], o); const l = Math.hypot(o.gx, 1, o.gz), k = Math.round(a * R) === 0; if (k) { const q = rings[1][Math.round(b * N) % N], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); return { p: [p[0], BOWL.y, p[1]], n: [dx / L * .97, .24, dz / L * .97], u: b * 60, v: 0 }; } return { p: [p[0], o.h, p[1]], n: [-o.gx / l, 1 / l, -o.gz / l], u: b * 60, v: a * 4 }; }, C.slate, 0);
    const s = .55, q = (x, z) => { o.h = -9; this.h(x, z, o); const l = Math.hypot(o.gx, 1, o.gz); return { p: [x, o.h - .012, z], n: [-o.gx / l, 1 / l, -o.gz / l], u: x, v: z }; };
    for (let x = -30; x < -4; x += s) for (let z = -23; z < -6; z += s) if (bowlSD(x + s / 2, z + s / 2) < -BOWL.w + .75) G.grid(1, 1, (a, b) => q(x + a * s, z + b * s), C.slate, 0);
    G.poly([[BOWL.x0, BOWL.z0], [BOWL.x1, BOWL.z0], [BOWL.x1, BOWL.z1], [BOWL.x0, BOWL.z1]], [rings[0]], BOWL.y, C.cream, 0);
    G.rect([BOWL.x0, 0, BOWL.z1], [30, 0, 0], [0, BOWL.y, 0], [0, 0, 1], C.peach, 0); G.rect([BOWL.x1, 0, BOWL.z0], [0, 0, 19], [0, BOWL.y, 0], [1, 0, 0], C.peach, 0); } };

/* ----- a park-sized concrete bowl: round pods and channels melted together, with ramps out to the deck ----- */
const seg = (x, z, s) => { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1]; if (!dx && !dz) return { t: 0, d: Math.sqrt((x - s.a[0]) ** 2 + (z - s.a[1]) ** 2) }; const t = ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (dx * dx + dz * dz || 1), u = Math.min(1, Math.max(0, t)); return { t, d: Math.sqrt((x - s.a[0] - dx * u) ** 2 + (z - s.a[1] - dz * u) ** 2) }; };
const ss = T.MathUtils.smoothstep;
class Pool {
  constructor(o) { Object.assign(this, { top: () => o.Y, slope: 0 }, o); features.push(this); const pts = this.pts = []; let [x, z] = o.from; const n = {}; for (let i = 0; i < 80; i++) { this.g(x, z, n); const d = this.sd(x, z) * .8; x -= n.x * d; z -= n.z * d; }
    const x0 = x, z0 = z, st = .4; for (let i = 0; i < 2000; i++) { pts.push([x, z]); this.g(x, z, n); x += -n.z * st; z += n.x * st; for (let k = 0; k < 3; k++) { this.g(x, z, n); const d = this.sd(x, z) * .8; x -= n.x * d; z -= n.z * d; } if (i > 8 && Math.hypot(x - x0, z - z0) < st * .8) break; } }   // walk round the lip once
  // how far a place is from the lip, below 0 inside. Asked hundreds of thousands of times while a park is drawn, so the numbers are laid out once and it avoids Math.hypot, which is slow
  sd(x, z) { let F = this.fast; if (!F) { F = this.fast = new Float64Array(this.shapes.length * 6); this.shapes.forEach((s, i) => { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1]; F.set([s.a[0], s.a[1], dx, dz, dx * dx + dz * dz || 1, s.r], i * 6); }); }
    const K = this.k; let m = 1e9; for (let i = 0; i < F.length; i += 6) { const px = x - F[i], pz = z - F[i + 1], dx = F[i + 2], dz = F[i + 3]; let t = (px * dx + pz * dz) / F[i + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ez = pz - dz * t, d = Math.sqrt(ex * ex + ez * ez) - F[i + 5], g = m > d ? m - d : d - m; if (d < m) m = d; if (g < K) { const h = (K - g) / K; m -= h * h * K * .25; } } return m; }
  g(x, z, n) { const e = .01, a = this.sd(x + e, z) - this.sd(x - e, z), b = this.sd(x, z + e) - this.sd(x, z - e), l = Math.sqrt(a * a + b * b) || 1; n.x = a / l; n.z = b / l; return n; }
  depth(x, z) { let D = this.deep(x, z); for (const s of this.shapes) if (s.out) { const q = seg(x, z, s); if (q.t > 0) D *= 1 - ss(q.t, .25, 1) * (1 - ss(q.d, s.r + 1, s.r + 4)); } return D; }
  y(x, z) { const d = -this.sd(x, z); if (d <= 0) return this.top(x, z); const q = 1 - Math.min(1, d / this.w), S = .8, m2 = 1 - (1 - S) ** 2; let y = this.top(x, z) - this.depth(x, z) * (1 - (1 - Math.sqrt(1 - q * q * m2)) / S); for (const b of this.bumps) y += b.h * (1 - ss(Math.hypot(x - b.x, z - b.z), b.r0, b.r1)); return y; }
  h(x, z, o) { o.h = this.y(x, z); o.kind = 0; if (this.sd(x, z) < 0) { const e = .004; o.gx = (this.y(x + e, z) - this.y(x - e, z)) / (2 * e); o.gz = (this.y(x, z + e) - this.y(x, z - e)) / (2 * e); } else { o.gx = this.slope; o.gz = 0; } return true; }
  copings() { const N = this.pts.length, ok = this.pts.map(p => this.depth(p[0], p[1]) > 1.1), s = ok.findIndex((v, i) => v && !ok[(i + N - 1) % N]); let run = []; for (let i = 0; i <= N; i++) { const k = (s + i) % N; if (ok[k] && i < N) run.push([this.pts[k][0], this.top(...this.pts[k]), this.pts[k][1]]); else { if (run.length > 6) rail('coping', run); run = []; } } }
  inward(p, dist) { let x = p[0], z = p[1], last = 0; const n = {}, st = .05; for (let k = 0; k < dist / st - .01; k++) { this.g(x, z, n); const a = x - n.x * st, b = z - n.z * st, d = this.sd(a, b); if (d > last) break; x = a; z = b; last = d; } return [x, z]; }   // stops at the middle of narrow channels
  near(x, z) { let b = 0, bd = 1e9; this.pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = i; } }); return b; }
  spot(i, along, down) { // a place on the wall: metres along the lip from point i, metres down the curve
    const N = this.pts.length, f = i + along / .4, a = Math.floor(f), t = f - a, p = this.pts[(a % N + N) % N], q = this.pts[((a + 1) % N + N) % N], o = {}, n = {}; let x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, y = this.top(x, z), done = 0, st = .03;
    for (let k = 0; k < 200 && done < down; k++) { this.g(x, z, n); x -= n.x * st; z -= n.z * st; const v = this.y(x, z); done += Math.hypot(st, v - y); y = v; } this.h(x, z, o); const l = Math.hypot(o.gx, 1, o.gz); return { p: [x - o.gx / l * .02, o.h + .02 / l, z - o.gz / l * .02], n: [-o.gx / l, 1 / l, -o.gz / l] }; }
  mesh(G) { const N = this.pts.length, R = 14, off = k => this.w * (k / R) ** 1.5, rings = Array.from({ length: R + 1 }, () => []), nn = {}; for (const p of this.pts) { let q = p, d = 0, stop = false; rings[0].push(p); for (let k = 1; k <= R; k++) { const n = Math.max(1, Math.round((off(k) - off(k - 1)) / .12)), st = (off(k) - off(k - 1)) / n; for (let i = 0; i < n && !stop; i++) { this.g(q[0], q[1], nn); const a = [q[0] - nn.x * st, q[1] - nn.z * st], e = this.sd(a[0], a[1]); if (e > d) stop = true; else { q = a; d = e; } } rings[k].push(q); } } const o = {}, at = (k, j) => { const p = rings[k][j % N], a = k ? p : this.inward(p, .012); this.h(a[0], a[1], o); const l = Math.hypot(o.gx, 1, o.gz); return { p: [p[0], k ? o.h : this.top(...p), p[1]], n: [-o.gx / l, 1 / l, -o.gz / l], u: j * .4, v: k * .35 }; };
    const band = (k0, k1, col) => G.grid(k1 - k0, N, (a, b) => at(k0 + Math.round(a * (k1 - k0)), Math.round(b * N)), col, 0); band(0, 1, this.tile || C.teal); band(1, R, C.slate);
    const s = .55, seen = new Map(), q = (x, z) => { const key = Math.round(x * 1000) * 1e6 + Math.round(z * 1000); let v = seen.get(key); if (!v) { this.h(x, z, o); const l = Math.hypot(o.gx, 1, o.gz); v = { p: [x, o.h - .012, z], n: [-o.gx / l, 1 / l, -o.gz / l], u: x, v: z }; seen.set(key, v); } return { ...v, p: [...v.p] }; };
    for (let x = -X; x < X; x += s) for (let z = -Z; z < Z; z += s) if (this.sd(x + s / 2, z + s / 2) < -this.w + .75) G.grid(1, 1, (a, b) => q(x + a * s, z + b * s), C.slate, 6);
    const t = .27, lay = (x, z) => { const v = q(x, z); v.p[1] -= .07; return v; }; for (let x = -X; x < X; x += t) for (let z = -Z; z < Z; z += t) { const a = x + t / 2, b = z + t / 2, d = this.sd(a, b); if (d > -this.w + .4 && (d < -.9 || d < -.45 && Math.hypot(this.sd(a + .05, b) - this.sd(a - .05, b), this.sd(a, b + .05) - this.sd(a, b - .05)) < .085)) G.grid(1, 1, (a, b) => lay(x + a * t, z + b * t), C.slate, 0); }   // a lining just under the walls, so nothing shows through where channels meet
    const k0 = G.k.length; G.poly([[-X, -Z], [X, -Z], [X, Z], [-X, Z]], [this.pts], 0, C.cream, 6); for (let i = k0; i < G.k.length; i++) G.p[i * 3 + 1] = this.top(G.p[i * 3], G.p[i * 3 + 2]); }
}

/* ----- a half-pipe whose walls grow taller in the middle ----- */
const STEEP = .85, TURN = Math.acos(1 - STEEP), SW = Math.sin(TURN);
class Pipe {               // cx: distance from the middle to the coping. lo, hi: wall heights. mid: half length of the tall part. run: length of the slopes up to it
  constructor(o) { Object.assign(this, o); features.push(this); }
  tall(z) { return 1 - ss(Math.abs(z), this.mid, this.mid + this.run); }
  H(z, s = -1) { const h = this.lo + (this.hi - this.lo) * this.tall(z); return this.wall ? this.wall(z, s, h) : h; }   // s: -1 left wall, 1 right wall. wall: other heights further on
  y(a, H) { const r = H / STEEP, u = a - this.cx + r * SW; return u <= 0 ? 0 : a >= this.cx ? H : r - Math.sqrt(Math.max(1e-6, r * r - u * u)); }
  h(x, z, o) { const a = Math.abs(x), s = x < 0 ? -1 : 1, H = this.H(z, s), y = this.y(a, H); if (y <= o.h && a > this.cx - H) return false; o.h = y; o.kind = a < this.cx ? 1 : 0; const r = H / STEEP, u = a - this.cx + r * SW, e = .01; o.gx = u > 0 && a < this.cx && H > .05 ? Math.sign(x) * u / Math.sqrt(Math.max(1e-6, r * r - u * u)) : 0; o.gz = y > 0 ? (this.y(a, this.H(z + e, s)) - this.y(a, this.H(z - e, s))) / (2 * e) : 0; return true; }
  len(z, s) { return this.H(z, s) / STEEP * TURN; }
  get z1() { return this.end || Z; }
  spot(s, a, z, off = 0) { const H = this.H(z, s), r = H / STEEP, t = a * TURN, n = [-s * Math.sin(t), Math.cos(t), 0]; return { p: [s * (this.cx - r * SW + r * Math.sin(t)) + n[0] * off, r * (1 - Math.cos(t)) + n[1] * off, z], n }; }
  lip(s) { const pts = []; const a = -(this.start || Z), b = this.z1, n = Math.round((b - a) / .8); for (let i = 0; i <= n; i++) { const z = a + (b - a) * i / n, h = this.H(z, s); if (h > 1.2) pts.push([s * this.cx, h, z]); } return rail('coping', pts); }
  mesh(G) { const N = this.end ? 110 : 72, z0 = -(this.start || Z), D = this.z1 - z0, out = this.out || X, zz = b => z0 + b * D; for (const s of [-1, 1]) {
      G.grid(14, N, (a, b) => { const z = zz(b), q = this.spot(s, a, z), L = this.len(z, s); return { ...q, e: [a * L, (1 - a) * L, b * D, (1 - b) * D], u: z, v: a * L }; }, this.col || C.wood, this.col ? 0 : 1);
      G.grid(1, N, (a, b) => { const z = zz(b), w = out - this.cx; return { p: [s * (this.cx + a * w), this.H(z, s), z], n: [0, 1, 0], e: [a * w, (1 - a) * w, 9, 9], u: z, v: a * w }; }, this.top || C.cream, 0); }
    G.grid(1, N, (a, b) => { const z = zz(b), l = -this.cx + this.H(z, -1) / STEEP * SW, r = this.cx - this.H(z, 1) / STEEP * SW, x = l + a * (r - l); return { p: [x, 0, z], n: [0, 1, 0], e: [9, 9, 9, 9], u: z, v: x }; }, this.col || C.wood, this.col ? 0 : 1); }
}
/* ----- a flat-topped pyramid ----- */
class Pyramid { constructor(x0, x1, z0, z1, H, s, o = {}) { Object.assign(this, { x0, x1, z0, z1, H, s, o }); this.base = lay; features.push(this); }
  h(x, z, o) { const k = this.H / this.s, S = [x - this.x0, this.x1 - x, z - this.z0, this.z1 - z], m = Math.min(...S); if (m < 0) return false; const B = this.base, y = Math.min(this.H, m * k) + (B ? B(x, z) : 0); if (y <= o.h) return false; o.h = y; const i = m * k >= this.H ? -1 : S.indexOf(m); o.gx = (i === 0 ? k : i === 1 ? -k : 0) + (B ? B.gx : 0); o.gz = i === 2 ? k : i === 3 ? -k : 0; o.kind = 0; return true; }
  mesh(G) { const { x0, x1, z0, z1, H, s } = this, l = Math.hypot(H, s), col = this.o.color || C.orange, side = (a, b, A, B2, n) => G.grid(1, 1, (u, v) => { const L = a.map((q, i) => q + (b[i] - q) * u), T2 = A.map((q, i) => q + (B2[i] - q) * u), w = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p: [L[0] + (T2[0] - L[0]) * v, H * v, L[1] + (T2[1] - L[1]) * v], n, e: [u * w, (1 - u) * w, v * l, (1 - v) * l], u: u * w, v: v * l }; }, col, 0), a = [x0, z0], b = [x1, z0], c = [x1, z1], d = [x0, z1], A = [x0 + s, z0 + s], B = [x1 - s, z0 + s], E = [x1 - s, z1 - s], F = [x0 + s, z1 - s], h = H / l, g = s / l;
    side(a, b, A, B, [0, g, -h]); side(b, c, B, E, [h, g, 0]); side(c, d, E, F, [0, g, h]); side(d, a, F, A, [-h, g, 0]); G.rect([A[0], H, A[1]], [B[0] - A[0], 0, 0], [0, 0, F[1] - A[1]], [0, 1, 0], C.cream, 0); }
}
export const sit = (e, q) => e.base ? { ...q, p: [q.p[0], q.p[1] + e.base(q.p[0], q.p[2]), q.p[2]] } : q;   // a spot on a piece that stands on a slope

/* ---------- build the layouts ---------- */
export const M = {};          // named pieces, used for placing murals
const box = (x0, x1, z0, z1, y, o) => { const e = new Extrude(x0, 0, 0, z0, z1, [flat(y, x1 - x0, o)], o); e.box = [x0, x1, z0, z1, y]; return e; };
const boxEdges = (x0, x1, z0, z1, y, s = 'nsew') => { if (s.includes('n')) rail('ledge', [[x0, y, z0], [x1, y, z0]]); if (s.includes('s')) rail('ledge', [[x0, y, z1], [x1, y, z1]]); if (s.includes('w')) rail('ledge', [[x0, y, z0], [x0, y, z1]]); if (s.includes('e')) rail('ledge', [[x1, y, z0], [x1, y, z1]]); };
// level 30 and park 9: taller than the Halfpipe, all gold, above the clouds. Everything falls a little slower here
// The halfpipe of the finals. Its left wall goes on past the end and grows into a giant quarter pipe. A mega ramp drops in from a tower across from it: roll in, a gap, a landing, and up the wall. Turn right there and you are in the halfpipe.
// x: 0 is the middle of the halfpipe. The mega ramp comes from the right, at z = LANE
// what holds the mega ramp up, and its fences. The riding surface is drawn by its pieces
// around it: clouds, golden palms, giant golden boards, ramps on clouds, the open gates behind
// park 8: a halfpipe on the beach, seen from the side like a Journey level. The dog stays on the line z = 0. How it skates: CFG.lane and lane... in skater.js
// around it: sand, the sea, the sun, palms, parasols and surfboards. Warm colors only: orange and deep red
// quarter pipe round one end of a park (side: -1 = left, 1 = right) with round corners, coming back along the walls as far as x = E, and round hips where it stops
function horseshoe(side, cx, cz, q, E, part, corner, deck) {
  const R = 5.25, A = o => arcUp(0, q, .8, o), W = A().W, k = side, lo = Math.min(E, k * (cx - R)), hi = Math.max(E, k * (cx - R)), top = () => flat(q, 1.5, deck), name = k < 0 ? 'west' : 'east';
  const end = M[name] = new Extrude(k * (cx - W), 0, k < 0 ? 180 : 0, R - cz, cz - R, [A(part), top()]), n = M[name + 'N'] = new Extrude(0, -cz + W, -90, lo, hi, [A(part), top()]), s = M[name + 'S'] = new Extrude(0, cz - W, 90, -hi, -lo, [A(part), top()]);
  const x0 = k < 0 ? -X : cx - R, x1 = k < 0 ? -cx + R : X, a = new Radial(k * (cx - R), R - cz, R - W, k < 0 ? 180 : 270, [A(corner)], { box: [x0, x1, -Z, R - cz] }), b = new Radial(k * (cx - R), cz - R, R - W, k < 0 ? 90 : 0, [A(corner)], { box: [x0, x1, cz - R, Z] });
  join(n.lip(0), a.lip(0), end.lip(0), b.lip(0), s.lip(0)); hips(E, -k, cz, q, corner, 'ns');
}
function hips(E, out, cz, q, corner, which) { // round off the end of a quarter pipe along the back (n) or front (s) wall. out: the way the open end faces
  const A = () => arcUp(0, q, .8, corner), W = A().W, ox = E + out * W, yaw = out > 0 ? 180 : 0;
  for (const f of which) { const z0 = f === 'n' ? -Z : cz, z1 = f === 'n' ? -cz : Z; new Extrude(ox, 0, yaw, out > 0 ? -z1 : z0, out > 0 ? -z0 : z1, [A()]).lip(0); new Radial(E, f === 'n' ? -cz : cz, W, f === 'n' ? (out > 0 ? 0 : 90) : (out > 0 ? 270 : 180), [A()], { dir: -1 }); }
}
const BUILD = {};   // every map lives in its own file and signs up here with addPark, like downtown.js
export const addPark = (id, fn) => { BUILD[id] = fn; };
export function setPark(o) { X = o.X; Z = o.Z; rim = o.rim ?? 9; LOOK = { back: 0, front: 0, side: 0, base: 0, lot: -4, ...o.look }; LETTERS = o.letters || LETTERS; BONE = o.bone || null; SPAWN = o.spawn; MENU = o.menu || { x: SPAWN.x, z: 0 }; }
let INDEX = null; const CUT = 8;   // a long course is cut into short stretches, so finding the ground only looks at the pieces close by
function indexCourse() { INDEX = Array.from({ length: Math.ceil(2 * X / CUT) + 1 }, () => []); for (const f of features) { const a = f.x0 ?? f.ox, b = f.x1 ?? f.ox + f.pr.W; for (let i = Math.max(0, Math.floor((a + X) / CUT)); i <= Math.min(INDEX.length - 1, Math.floor((b + X) / CUT)); i++) INDEX[i].push(f); } }
export { Extrude, Radial, Pyramid, join, rail, features, line, flat, arcUp, arcDown, bend, box, boxEdges };
export const setLay = f => { lay = f; }, DRAW = {};   // DRAW: a park that draws everything round its pieces by itself
// the story puts pieces down while you play: a wooden ramp, the ramps round the fountain. make() builds them as usual. geo(): their shape. remove(): they are gone again
export function addPieces(make) { const f0 = features.length, r0 = rails.length; make(); const mine = features.slice(f0), edges = rails.slice(r0); for (const f of mine) if (f.x0 === undefined) { const a = [f.P(0, f.w0), f.P(0, f.w1), f.P(f.pr.W, f.w0), f.P(f.pr.W, f.w1)].map(p => p[0]); f.x0 = Math.min(...a); f.x1 = Math.max(...a); } indexCourse();
  return { draw(G) { for (const f of mine) { const k0 = G.k.length; f.mesh(G); if (f.base) for (let i = k0; i < G.k.length; i++) G.p[i * 3 + 1] += f.base(G.p[i * 3], G.p[i * 3 + 2]); } }, geo() { const G = new Geo(); this.draw(G); return G.build(); }, remove() { for (const [L, M1] of [[features, mine], [rails, edges]]) for (const q of M1) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } indexCourse(); } }; }
const FALL = CFG.gravity;
export function loadPark(id) { CFG.gravity = FALL; parkId = BUILD[id] ? id : 'downtown'; features.length = rails.length = decks.length = walls.length = gaps.length = 0; for (const k in M) delete M[k]; PACE = lay = INDEX = AREA = DROP = LANE = null; BONE = null; if (BUILD[parkId]({ index: indexCourse })) indexCourse(); MENU.y = heightAt(MENU.x, MENU.z); return parkId; }

/* ---------- height lookup: o = { h, gx, gz, nx, ny, nz, kind } ---------- */
export function ground(x, z, o, feet) {   // feet: how high the rider is. Only then do decks count, and only the ones below the feet. from: a wall that hangs in the air, solid from there up to y
  o.h = 0; o.gx = o.gz = 0; o.kind = 0; o.deck = null;
  if (x < -X || x > X || z < -Z || z > Z || AREA && !within(x, z)) { o.h = rim; o.nx = o.nz = 0; o.ny = 1; return o; }
  const list = INDEX ? INDEX[Math.floor((x + X) / CUT)] : features; for (let i = 0; i < list.length; i++) if (list[i].h(x, z, o) && list[i].own) break;      // the bowl deck owns its area
  if (feet !== undefined) for (const d of decks) if (x >= d.x0 && x <= d.x1 && !(z < d.z0 || z > d.z1)) { const h = d.y + d.k * (x - d.x0); if (h > o.h && (h <= feet || feet > d.from)) { o.h = h; o.gx = d.k; o.gz = 0; o.kind = 0; o.deck = d; } }
  const l = 1 / Math.hypot(o.gx, 1, o.gz); o.nx = -o.gx * l; o.ny = l; o.nz = -o.gz * l; return o;
}
const tmp = {}; export const heightAt = (x, z) => ground(x, z, tmp).h;
const wallH = (x, z) => { const L = LOOK; return Math.abs(z) > Z ? (z < 0 ? L.back : L.front) + (L.tilt || 0) * x : x > 0 ? L.side2 ?? L.side : L.side; };   // drawn height of the brick walls
export const wallTop = (x, z) => AREA && !within(x, z) ? (Math.abs(x) > 12.5 && z < 27 || x < -12.5 ? M.pipe.H(z, x < 0 ? -1 : 1) + .5 : heightAt(nearest(x, z).x, spot2.z) + 1.1) : Math.abs(x) >= X || Math.abs(z) >= Z ? wallH(x, z) : heightAt(x, z);

/* ---------- drawing ---------- */
// kind wire: a cable, with nothing under it. none: only a line to grind, something else is drawn there
export function drawRail(G, r) { if (r.kind === 'wire') return G.tube(r.pts, .06, C.ink); if (r.kind === 'none') return; const post = (x, y, z) => G.tube([[x, heightAt(x, z), z], [x, y, z]], .045, C.ink);
    if (r.kind === 'coping') G.tube(r.pts, .075, C.orange, r.closed); else if (r.kind === 'ledge') G.tube(r.pts, .04, C.steel);
    else { G.tube(r.pts, .075, '#e8344e'); if (r.bent) { const n = Math.round(r.len / 2.3); for (let i = 0; i <= n; i++) { const at = Math.min(r.len - .05, Math.max(.05, i / n * r.len)), s = r.segs.find(s => at <= s.s + s.L), t = (at - s.s) / s.L; post(...s.a.map((v, k) => v + (s.b[k] - v) * t)); } } else for (const s of r.segs) { const n = Math.max(1, Math.round(s.L / 2.2)); for (let i = 0; i <= n; i++) { const t = Math.min(.98, Math.max(.02, i / n)), p = s.a.map((v, k) => v + (s.b[k] - v) * t); post(p[0], p[1], p[2]); } } } }
export function buildPark() {
  const G = new Geo(); features.forEach(f => { const k0 = G.k.length; f.mesh(G); if (f.base) for (let i = k0; i < G.k.length; i++) G.p[i * 3 + 1] += f.base(G.p[i * 3], G.p[i * 3 + 2]); });
  for (const r of rails) drawRail(G, r);
  const fence = (pts, h) => { G.tube(pts.map(p => [p[0], p[1] + h, p[2]]), .035, C.steel); G.tube(pts.map(p => [p[0], p[1] + h * .55, p[2]]), .025, C.steel); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.1)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; G.tube([[x, y, z], [x, y + h, z]], .025, C.steel, false, 5); } } };
  if (M.pipe && !LANE) for (const k of [-1, 1]) fence(Array.from({ length: 21 }, (_, i) => { const P = M.pipe, a = -(P.start || Z) + .1, b = P.end ? k < 0 ? P.end - .1 : 21 : Z - .1, z = a + (b - a) * i / 20; return [k * ((P.out || X) - .15), P.H(z, k), z]; }), .95);
  // brick walls round the park, taller at the back
  const wall = (o, a, n, y0, y1 = y0) => { const [x0, , z0] = o, L = Math.hypot(...a), H = t => wallH(o[0] + a[0] * t - n[0], o[2] + a[2] * t - n[2]), h0 = y0 ?? H(0), h1 = y1 ?? H(1); G.grid(1, 1, (s, t) => { const h = h0 + (h1 - h0) * s; return { p: [x0 + a[0] * s, h * t, z0 + a[2] * s], n, e: [s * L, (1 - s) * L, t * h, (1 - t) * h], u: s * L, v: t * h }; }, C.brick, 2);
   
    G.add(new T.BoxGeometry(L + .5, .22, .55), new T.Matrix4().makeRotationY(-Math.atan2(a[2], a[0])).multiply(new T.Matrix4().makeRotationZ(Math.atan2(h1 - h0, L))).setPosition(x0 + a[0] / 2 - n[0] * .2, (h0 + h1) / 2 + .1, z0 + a[2] / 2 - n[2] * .2), C.cream, 0); };
  if (DRAW[parkId]) return DRAW[parkId](G);
  const L = LOOK, w = 2 * X, dp = 2 * Z; wall([-X, 0, -Z], [w, 0, 0], [0, 0, 1]); wall([-X, 0, Z], [w, 0, 0], [0, 0, -1]); wall([-X, 0, -Z], [0, 0, dp], [1, 0, 0]); wall([X, 0, -Z], [0, 0, dp], [-1, 0, 0]);
  const put = (g, x, y, z, c, m = new T.Matrix4()) => G.add(g, m.setPosition(x, y, z), c, 3);
  // light poles, trees, buildings and small props outside the riding area
  const at = (x, y, z, ry = 0, s = 1) => new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s, s, s)).setPosition(x, y, z);
  const zl = Z + 1.5, xl = X * .72, by = L.base, ty = by + 11; for (const [x, z] of [[-xl, -zl], [0, -zl], [xl * .92, -zl], [-xl, zl], [2, zl], [xl, zl]]) { G.tube([[x, 0, z], [x, ty, z]], .13, C.ink); G.tube([[x, ty, z], [x, ty + .2, z - Math.sign(z) * 1.6]], .08, C.ink); G.add(new T.BoxGeometry(1.2, .25, .6), at(x, ty + .15, z - Math.sign(z) * 1.8), C.yellow, 3); }
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; let x = Math.cos(a) * (X + 8 + rnd() * 6), z = Math.sin(a) * (Z + 8 + rnd() * 5); const h = by + 4 + rnd() * 2.5, out = Math.max(1, Math.min((X + 5) / Math.abs(x), (Z + 5) / Math.abs(z))); x *= out; z *= out;   /* out: the ring is an oval, so corner trees are pushed clear of the walls */ G.tube([[x, 0, z], [x + rnd() - .5, h, z]], .22, '#6b4336'); for (let k = 0; k < 4; k++) G.add(new T.IcosahedronGeometry(1.5 + rnd() * 1.1, 1), at(x + (rnd() - .5) * 2.6, h + .6 + rnd() * 1.8, z + (rnd() - .5) * 2.6, rnd() * 3), [C.leaf, '#f2b84b', '#d97b35', '#8fb35a'][(i + k) % 4], 4); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .15, x = Math.cos(a) * (X + 33), z = Math.sin(a) * (Z + 32), h = by + 11 + rnd() * 17, w = 11 + rnd() * 6, c = [C.plum, C.slate2, C.brick, '#c77a5a', '#4b5f86'][i % 5], m = at(x, 0, z, -Math.round(a / 1.5708) * 1.5708);
    const g = new Geo(); g.rect([-w / 2, 0, w / 2], [w, 0, 0], [0, h, 0], [0, 0, 1], c, 5); g.rect([-w / 2, 0, -w / 2], [w, 0, 0], [0, h, 0], [0, 0, -1], c, 5); g.rect([w / 2, 0, -w / 2], [0, 0, w], [0, h, 0], [1, 0, 0], c, 5); g.rect([-w / 2, 0, -w / 2], [0, 0, w], [0, h, 0], [-1, 0, 0], c, 5); g.rect([-w / 2, h, -w / 2], [w, 0, 0], [0, 0, w], [0, 1, 0], C.cream, 0);
    const b = G.k.length, v = new T.Vector3(); for (let j = 0; j < g.k.length; j++) { v.fromArray(g.p, j * 3).applyMatrix4(m); G.p.push(v.x, v.y, v.z); v.fromArray(g.n, j * 3).transformDirection(m); G.n.push(v.x, v.y, v.z); } G.c.push(...g.c); G.e.push(...g.e); G.k.push(...g.k); G.uv.push(...g.uv); G.i.push(...g.i.map(q => q + b));
    if (i % 3 === 0) { G.add(new T.CylinderGeometry(1.7, 1.7, 3, 10), at(x, h + 3, z), C.wood2, 3); G.add(new T.ConeGeometry(1.9, 1.3, 10), at(x, h + 5.1, z), C.plum, 3); for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) G.tube([[x + p, h, z + q], [x + p, h + 1.6, z + q]], .12, C.ink); } }
  return G;
}
export const lotY = () => LOOK.lot;
