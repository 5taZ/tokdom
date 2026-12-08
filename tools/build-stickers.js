'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const OP = 150;
const SIZE = 512;
const FR = 60;

const ALLOWED_ITEMS = new Set(['gr', 'sh', 'rc', 'el', 'st', 'fl', 'tr', 'tm']);

const ROOT = path.resolve(__dirname, '..');
const OUT_TGS_DIR = path.join(ROOT, 'bot', 'stickers');
const OUT_PREVIEW_DIR = path.join(ROOT, 'tools', 'stickers-preview');

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [Number(r.toFixed(4)), Number(g.toFixed(4)), Number(b.toFixed(4)), 1];
}

function isAnimatedProp(v) {
  return Boolean(v && typeof v === 'object' && v.a === 1 && Array.isArray(v.k));
}

function stat(v) {
  return isAnimatedProp(v) ? v : { a: 0, k: v };
}

function toVec(v) {
  return Array.isArray(v) ? v : [v];
}

function anim(kfs) {
  const keys = kfs.map(([t, val], idx) => {
    const vec = toVec(val);
    if (idx === kfs.length - 1) {
      return { t, s: vec };
    }
    const dims = vec.length;
    return {
      t,
      s: vec,
      o: { x: Array(dims).fill(0.23), y: Array(dims).fill(1) },
      i: { x: Array(dims).fill(0.32), y: Array(dims).fill(1) }
    };
  });
  return { a: 1, k: keys };
}

function tr(opts = {}) {
  const {
    p = [0, 0],
    a = [0, 0],
    s = [100, 100],
    r = 0,
    o = 100
  } = opts;
  return {
    ty: 'tr',
    p: stat(p),
    a: stat(a),
    s: stat(s),
    r: stat(r),
    o: stat(o),
    sk: stat(0),
    sa: stat(0)
  };
}

function group(nm, items, transformOpts = {}) {
  return {
    ty: 'gr',
    nm,
    it: [...items, tr(transformOpts)]
  };
}

function pathSh(points, closed = false, nm = 'Path') {
  return {
    ty: 'sh',
    nm,
    ks: stat({
      c: closed,
      v: points,
      i: points.map(() => [0, 0]),
      o: points.map(() => [0, 0])
    })
  };
}

function rect(size, r = 0, pos = [0, 0], nm = 'Rect') {
  return {
    ty: 'rc',
    nm,
    d: 1,
    s: stat(size),
    p: stat(pos),
    r: stat(r)
  };
}

function ellipse(size, pos = [0, 0], nm = 'Ellipse') {
  return {
    ty: 'el',
    nm,
    d: 1,
    s: stat(size),
    p: stat(pos)
  };
}

function stroke(hex, w = 14, nm = 'Stroke') {
  return {
    ty: 'st',
    nm,
    c: stat(hexToRgba(hex)),
    o: stat(100),
    w: stat(w),
    lc: 2,
    lj: 2,
    ml: 4
  };
}

function fill(hex, nm = 'Fill') {
  return {
    ty: 'fl',
    nm,
    c: stat(hexToRgba(hex)),
    o: stat(100),
    r: 1
  };
}

function trim(sAnim, eAnim, nm = 'Trim') {
  return {
    ty: 'tm',
    nm,
    s: stat(sAnim),
    e: stat(eAnim),
    o: stat(0),
    m: 1
  };
}

function layer(ind, nm, shapes, ksOpts = {}) {
  const {
    o = 100,
    r = 0,
    p = [256, 256],
    a = [0, 0],
    s = [100, 100]
  } = ksOpts;

  return {
    ddd: 0,
    ind,
    ty: 4,
    nm,
    sr: 1,
    ks: {
      o: stat(o),
      r: stat(r),
      p: stat(p),
      a: stat(a),
      s: stat(s)
    },
    ao: 0,
    shapes,
    ip: 0,
    op: OP,
    st: 0,
    bm: 0
  };
}

function plateLayer(ind = 10) {
  return layer(ind, 'plate', [
    group('plate-bg', [
      rect([400, 400], 56, [0, 0], 'PlateRect'),
      fill('#F6F6F3', 'PlateFill'),
      stroke('#E4E4DF', 6, 'PlateStroke')
    ])
  ]);
}

function makeDoc(nm, extraLayers) {
  return {
    tgs: 1,
    v: '5.7.4',
    fr: FR,
    ip: 0,
    op: OP,
    w: SIZE,
    h: SIZE,
    nm,
    ddd: 0,
    assets: [],
    layers: [...extraLayers, plateLayer(99)]
  };
}

function buildHello() {
  // DIN breaker module: body 150x250 r 18; lever animates down->up->down; copper indicator pops on
  const body = group('module-body', [
    rect([150, 250], 18, [0, 0], 'BodyRect'),
    stroke('#121316', 14, 'BodyStroke')
  ]);

  const slot = group('lever-slot', [
    rect([76, 136], 12, [0, 18], 'SlotRect'),
    stroke('#E4E4DF', 6, 'SlotStroke')
  ]);

  const lever = group(
    'lever',
    [
      rect([54, 90], 10, [0, 0], 'LeverRect'),
      fill('#121316', 'LeverFill')
    ],
    {
      p: anim([
        [0, [0, 44]],
        [20, [0, 44]],
        [42, [0, -44]],
        [118, [0, -44]],
        [140, [0, 44]],
        [OP, [0, 44]]
      ])
    }
  );

  const indicator = group(
    'indicator',
    [
      ellipse([34, 34], [0, 0], 'LedDot'),
      fill('#D95D1E', 'LedFill')
    ],
    {
      p: [0, -86],
      s: anim([
        [0, [0, 0]],
        [42, [0, 0]],
        [56, [100, 100]],
        [118, [100, 100]],
        [132, [0, 0]],
        [OP, [0, 0]]
      ])
    }
  );

  return makeDoc('tokdom_hello', [
    layer(1, 'breaker', [indicator, lever, slot, body])
  ]);
}

function buildThinking() {
  // Cable route polyline in copper + 3 bottom ink pulse dots
  const route = group('cable-route', [
    pathSh(
      [
        [-126, 74],
        [-126, -66],
        [4, -66],
        [4, 44],
        [126, 44]
      ],
      false,
      'RoutePath'
    ),
    stroke('#D95D1E', 14, 'RouteStroke'),
    trim(
      anim([
        [0, 0],
        [134, 0],
        [OP, 100]
      ]),
      anim([
        [0, 0],
        [70, 100],
        [OP, 100]
      ])
    )
  ]);

  const makeDot = (name, xPos, startFrame) =>
    group(
      name,
      [
        ellipse([18, 18], [xPos, 114], 'Dot'),
        fill('#121316', 'DotFill')
      ],
      {
        o: anim([
          [0, 20],
          [startFrame, 20],
          [startFrame + 16, 100],
          [startFrame + 36, 20],
          [OP, 20]
        ])
      }
    );

  return makeDoc('tokdom_thinking', [
    layer(1, 'route', [
      makeDot('dot-3', 36, 86),
      makeDot('dot-2', 0, 78),
      makeDot('dot-1', -36, 70),
      route
    ])
  ]);
}

function buildDone() {
  // Ink circle r 120 + copper checkmark + subtle settle scale
  const ring = group('ring', [
    ellipse([240, 240], [0, 0], 'RingEllipse'),
    stroke('#121316', 14, 'RingStroke'),
    trim(
      0,
      anim([
        [0, 0],
        [36, 100],
        [132, 100],
        [OP, 0]
      ])
    )
  ]);

  const check = group('check', [
    pathSh(
      [
        [-51, 6],
        [-11, 46],
        [64, -34]
      ],
      false,
      'CheckPath'
    ),
    stroke('#D95D1E', 18, 'CheckStroke'),
    trim(
      0,
      anim([
        [0, 0],
        [30, 0],
        [56, 100],
        [132, 100],
        [OP, 0]
      ])
    )
  ]);

  return makeDoc('tokdom_done', [
    layer(1, 'done-mark', [check, ring], {
      s: anim([
        [0, [96, 96]],
        [56, [96, 96]],
        [72, [102, 102]],
        [86, [100, 100]],
        [OP, [100, 100]]
      ])
    })
  ]);
}

function buildAlert() {
  // Tripped breaker symbol scaled around center (same geometry as i-breaker-open scaled x12)
  const S = 12;
  const pt = (x, y) => [Number(((x - 12) * S).toFixed(1)), Number(((y - 12) * S).toFixed(1))];

  const terminals = group('terminals', [
    pathSh([pt(12, 2.5), pt(12, 8.5)], false, 'TopLead'),
    pathSh([pt(12, 21.5), pt(12, 15)], false, 'BottomLead'),
    pathSh([pt(10.4, 6.9), pt(13.6, 10.1)], false, 'CrossA'),
    pathSh([pt(13.6, 6.9), pt(10.4, 10.1)], false, 'CrossB'),
    stroke('#121316', 14, 'TerminalsStroke')
  ]);

  const arm = group(
    'tripped-arm',
    [
      pathSh([pt(12, 15), pt(5.8, 12)], false, 'ArmPath'),
      stroke('#D95D1E', 14, 'ArmStroke')
    ],
    {
      o: anim([
        [0, 100],
        [25, 20],
        [50, 100],
        [75, 20],
        [100, 100],
        [125, 20],
        [OP, 100]
      ])
    }
  );

  const pivot = group(
    'pivot-ring',
    [
      ellipse([52, 52], [0, 0], 'PivotEllipse'),
      stroke('#D95D1E', 8, 'PivotStroke')
    ],
    {
      p: pt(12, 15),
      s: anim([
        [0, [80, 80]],
        [35, [110, 110]],
        [75, [80, 80]],
        [110, [110, 110]],
        [OP, [80, 80]]
      ])
    }
  );

  return makeDoc('tokdom_alert', [
    layer(1, 'breaker-open', [pivot, arm, terminals])
  ]);
}

function assertTgsValid(doc, gzBytes) {
  if (doc.tgs !== 1) throw new Error(`${doc.nm}: tgs must be 1`);
  if (doc.w !== 512 || doc.h !== 512) throw new Error(`${doc.nm}: dimensions must be 512x512`);
  if (doc.fr !== 60) throw new Error(`${doc.nm}: fr must be 60`);
  if (doc.ip !== 0 || doc.op > 180) throw new Error(`${doc.nm}: op must be <= 180`);
  if (doc.ddd === 1) throw new Error(`${doc.nm}: ddd:1 forbidden`);
  if (gzBytes.length > 64 * 1024) throw new Error(`${doc.nm}: size ${gzBytes.length} exceeds 64KB`);

  const checkItems = (items) => {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!ALLOWED_ITEMS.has(item.ty)) {
        throw new Error(`${doc.nm}: forbidden shape type ${item.ty}`);
      }
      if (item.x) throw new Error(`${doc.nm}: expressions forbidden`);
      if (item.ty === 'gr') {
        if (!Array.isArray(item.it) || item.it.length === 0) {
          throw new Error(`${doc.nm}: empty group ${item.nm}`);
        }
        if (item.it[item.it.length - 1].ty !== 'tr') {
          throw new Error(`${doc.nm}: tr must be last item in group ${item.nm}`);
        }
        checkItems(item.it);
      }
    }
  };

  for (const l of doc.layers) {
    if (l.ty !== 4) throw new Error(`${doc.nm}: only shape layers (ty:4) allowed`);
    if (l.ddd === 1) throw new Error(`${doc.nm}: layer ddd:1 forbidden`);
    if (l.masksProperties || l.hasMask || l.tt !== undefined) {
      throw new Error(`${doc.nm}: masks/mattes forbidden`);
    }
    checkItems(l.shapes);
  }
}

function main() {
  fs.mkdirSync(OUT_TGS_DIR, { recursive: true });
  fs.mkdirSync(OUT_PREVIEW_DIR, { recursive: true });

  const builders = [
    ['hello', buildHello],
    ['thinking', buildThinking],
    ['done', buildDone],
    ['alert', buildAlert]
  ];

  for (const [name, fn] of builders) {
    const doc = fn();
    const jsonStr = JSON.stringify(doc);
    const gz = zlib.gzipSync(Buffer.from(jsonStr, 'utf8'), { level: 9 });
    assertTgsValid(doc, gz);

    const tgsPath = path.join(OUT_TGS_DIR, `${name}.tgs`);
    const jsonPath = path.join(OUT_PREVIEW_DIR, `${name}.json`);
    fs.writeFileSync(tgsPath, gz);
    fs.writeFileSync(jsonPath, JSON.stringify(doc, null, 2));

    console.log(`${name}.tgs -> ${gz.length} bytes (JSON ${jsonStr.length} bytes) [OK]`);
  }
}

main();
