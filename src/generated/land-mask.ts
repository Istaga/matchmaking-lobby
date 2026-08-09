// GENERATED FILE — do not edit by hand.
// Source: Natural Earth 110m land polygons, via world-atlas (public domain).
// Regenerate: bun run generate:land
//
// Run-length encoded land mask. Each row is a "."-separated list of run
// lengths in base36, alternating water/land and starting with water.
// Rows run north to south, columns west to east, over the lon/lat window below.

export const LAND_MASK_COLS = 168;
export const LAND_MASK_ROWS = 74;
export const LAND_MASK_LON_MIN = -180;
export const LAND_MASK_LON_MAX = 180;
export const LAND_MASK_LAT_MIN = -56;
export const LAND_MASK_LAT_MAX = 78;

export const LAND_MASK_RLE =
  "s.2.9.1.3.4.4.o.g.1.13.2.z|t.6.2.1.1.1.1.6.a.i.z.3.c.c.b.5.f|q.4.4.1.2.4.2.1.1.3.a.g.z.2.b.h.3.1.6.2.h|q.9.2.3.2.7.9.f.z.2.6.s.5.5.e|8.a.5.2.4.8.1.3.4.7.6.f.k.5.h.18.4.2.3|0.1.6.n.4.2.2.5.1.2.2.1.1.3.6.a.m.c.2.1.2.a.1.1d|0.4.2.12.5.3.1.2.4.8.6.1.2.1.d.a.1.3.1.1r|9.y.1.2.2.5.7.5.9.3.c.5.1.5.1.1u.1|7.y.4.1.5.2.8.3.n.5.2.22|7.x.8.4.a.2.m.6.2.1r.3.4.4|8.4.7.l.7.5.1.1.x.1.1.3.3.1j.5.1.3.1.8|a.1.1.1.9.k.6.7.q.2.5.1.1.2.2.1j.8.3.8|8.1.e.l.4.8.q.1.5.2.4.1i.9.2.9|o.m.1.b.m.1.2.1.3.1s.6.2.9|o.m.1.b.o.3.1.1t.6.1.a|o.1.1.r.4.1.q.1v.h|r.r.2.3.n.1v.1.1.h|q.u.r.f.1.1.2.5.2.14.j|q.q.1.1.t.7.1.6.5.4.1.15.2.1.h|q.p.t.5.4.2.1.5.6.3.3.10.4.2.h|q.o.u.4.7.1.1.2.1.1.1.9.2.10.4.1.i|q.n.v.4.7.1.2.1.1.b.2.u.3.2.5.1.i|r.l.w.3.5.1.1.1.3.1.2.a.2.w.2.1.4.2.i|s.l.w.1.1.6.c.13.3.1.2.4.i|t.i.x.9.c.13.6.1.l|t.h.y.b.2.3.4.15.r|u.c.2.2.y.1p.r|w.7.6.1.x.k.1.7.1.x.r|v.1.1.6.7.1.u.n.1.6.4.t.s|y.4.9.1.t.n.1.7.1.1.5.o.1.1.r|z.3.7.2.t.p.1.a.4.a.1.b.2.1.r|z.4.3.1.4.2.r.p.1.9.7.7.2.7.1.1.w|z.4.3.1.7.2.o.p.2.8.7.6.4.5.2.1.w|11.6.x.q.2.6.8.5.5.6.6.1.r|14.5.v.r.1.4.a.3.9.5.5.1.r|16.3.v.u.d.2.9.5.5.2.q|18.1.5.1.p.s.f.2.9.1.1.3.7.1.p|18.1.4.1.1.5.l.v.c.1.c.1.5.1.1.1.q|1b.9.m.t.e.1.8.1.a.2.p|1c.9.m.s.e.1.9.1.6.1.3.1.p|1c.c.k.1.6.j.n.1.1.1.5.2.t|1c.c.t.h.n.3.4.3.t|1b.e.r.h.p.2.3.4.1.1.2.1.o|1a.f.r.g.r.1.3.4.2.1.3.2.l|1a.i.p.e.s.2.2.3.1.2.5.1.1.2.4.1.d|1a.k.n.d.u.1.e.5.g|1a.m.m.c.v.1.f.4.3.1.b|1b.l.m.c.x.3.a.3.1.1.f|1b.k.n.d.1e.1.e|1c.j.n.d.1b.1.h|1c.i.o.d.16.2.3.1.h|1d.h.o.d.3.2.y.5.3.2.g|1e.g.n.d.3.2.y.8.1.2.g|1f.e.p.b.4.2.y.b.g|1f.e.p.a.5.2.v.f.f|1f.d.r.a.3.2.v.h.e|1f.b.t.9.4.2.v.i.d|1f.a.u.8.12.i.d|1f.a.u.8.12.j.c|1f.a.v.6.14.i.c|1f.9.w.6.14.h.d|1f.8.y.4.15.4.5.8.d|1e.7.2k.5.e|1e.7.2k.5.b.1.2|1e.6.31.2.1|1e.5.35|1d.5.2q.1.b.1.3|1e.4.30.2.4|1d.4.31.2.4|1d.4.37|1d.3.1s.1.1f|1d.3.4.1.33|1d.3.38|1f.2.37";
