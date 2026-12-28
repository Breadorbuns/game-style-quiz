'use strict';
/* The style pack: pictures, prompt, colours and script in one ZIP, made in the browser. */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };

// files: [[name, text or bytes]]. Stored without compression, because pictures are already compressed.
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0; const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
  for (const [name, data] of files) {
    const n = enc.encode(name), b = typeof data === 'string' ? enc.encode(data) : data, h = new DataView(new ArrayBuffer(46)), sum = crc(b);
    const common = o => { h.setUint16(o, 20, true); h.setUint16(o + 2, 0x800, true); h.setUint16(o + 4, 0, true); h.setUint16(o + 6, time, true); h.setUint16(o + 8, date, true); h.setUint32(o + 10, sum, true); h.setUint32(o + 14, b.length, true); h.setUint32(o + 18, b.length, true); h.setUint16(o + 22, n.length, true); };
    h.setUint32(0, 0x04034b50, true); common(4); parts.push(new Uint8Array(h.buffer.slice(0, 30)), n, b);
    const c = h.buffer.slice(0); const e = new DataView(c); new Uint8Array(c).fill(0); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true);
    new Uint8Array(c).set(new Uint8Array(h.buffer, 4, 24), 6); e.setUint32(42, at, true); dir.push(new Uint8Array(c), n); at += 30 + n.length + b.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, new Uint8Array(e.buffer)], { type: 'application/zip' });
}

const imgSrc = (q, id) => `img/${q}/${id}.webp`;
async function bitmap(src) { const r = await fetch(src); if (!r.ok) throw new Error(src); return createImageBitmap(await r.blob()); }
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('picture')), type, q));

// Moving pictures become eight frames, because most AIs only see one still.
async function reference(q, id) {
  const b = await bitmap(isAnim(q) ? `img/strips/${q}_${id}.webp` : imgSrc(q, id)), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0);
  return new Uint8Array(await (await toBlob(c, 'image/jpeg', .9)).arrayBuffer());
}

async function styleSheet(s) {
  await Promise.all(['400 40px "Titan One"', '500 20px Rubik'].map(f => document.fonts.load(f))).catch(() => {});
  const list = QUESTIONS.filter(q => q.id !== 'music' && !gone(s, q.id)).flatMap(q => picks(s, q.id).slice(0, 1).map(o => [q, o, 0])), W = 1800, n = 5, g = 20, m = 50, w = (W - m * 2 - g * (n - 1)) / n, ih = w * .75, h = ih + 74, P = picks(s, 'palette'), top = 150 + P.length * 100;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = Math.ceil(top + Math.ceil(list.length / n) * (h + g) + m);
  const fit = (t, max) => { while (t.length > 3 && x.measureText(t).width > max) t = t.slice(0, -2).trimEnd() + '…'; return t; };
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, c.height); x.fillStyle = '#ff5a3c'; x.fillRect(0, 0, W, 116); x.fillStyle = '#1d1420'; x.textBaseline = 'middle'; x.font = '400 54px "Titan One", sans-serif'; x.fillText(fit(gameName(s), W - 460), m, 62); x.font = '500 24px Rubik, sans-serif'; x.textAlign = 'right'; x.fillText('Style sheet', W - m, 62); x.textAlign = 'left';
  P.forEach((o, i) => { const col = COLORS[o[0]].split(' '), sw = (W - m * 2) / col.length; col.forEach((v, j) => { x.fillStyle = v; x.fillRect(m + j * sw, 140 + i * 100, sw, 56); x.fillStyle = '#1d1420'; x.font = '500 16px Rubik, sans-serif'; x.fillText(COLORS.keys[j], m + j * sw + 2, 212 + i * 100); }); });
  const pics = await Promise.all(list.map(([q, o]) => bitmap(imgSrc(q.id, o[0])).catch(() => null)));
  list.forEach(([q, o, i], k) => {
    const X = m + (k % n) * (w + g), Y = top + Math.floor(k / n) * (h + g), b = pics[k];
    if (b) { const r = Math.min(b.width / 4, b.height / 3); x.drawImage(b, (b.width - r * 4) / 2, (b.height - r * 3) / 2, r * 4, r * 3, X, Y, w, ih); }
    if (i) { x.fillStyle = '#ffd52e'; x.fillRect(X, Y, 96, 30); x.fillStyle = '#1d1420'; x.font = '500 17px Rubik, sans-serif'; x.fillText('Pick ' + (i + 1), X + 12, Y + 16); }
    x.fillStyle = '#6a5560'; x.font = '500 18px Rubik, sans-serif'; x.fillText(fit(q.label, w), X, Y + ih + 20); x.fillStyle = '#1d1420'; x.font = '400 23px "Titan One", sans-serif'; x.fillText(fit((q.ladder ? `Level ${level(s, q.id)}: ` : '') + o[1], w), X, Y + ih + 48);
  });
  return toBlob(c, 'image/png');
}

async function stylePack(s, say) {
  const list = QUESTIONS.filter(q => q.id !== 'music' && !gone(s, q.id)).flatMap(q => picks(s, q.id).map((o, i) => [q, o, i])), files = []; let done = 0;
  const pics = await Promise.all(list.map(async ([q, o, i]) => { const b = await reference(q.id, o[0]); say(`Packing picture ${++done} of ${list.length}`); return [refFile(q.id, o, i), b]; }));
  say('Making the style sheet'); const sheet = new Uint8Array(await (await styleSheet(s)).arrayBuffer());
  files.push(['START-HERE.md', fullPrompt(s, true)], ['style-sheet.png', sheet], ['GameStyle.luau', luau(s)], ['model-prompts.md', '# Model prompts\n\n' + modelPrompts(s)], ['picture-prompts.md', '# Icon and picture prompts\n\n' + picturePrompts(s)],
    ['references/README.md', 'Pictures picked in the quiz. They are very basic references for style and preference only: do not copy them, make the real game look clearly better. pick1 is the main pick. Files for effects and movement show eight frames of one animation, left to right and top to bottom.\n\n' + list.map(([q, o, i]) => `- ${refFile(q.id, o, i).slice(11)}: ${q.label}, ${o[1]}. ${o[2]}.`).join('\n') + '\n'], ...pics, ['game-code.txt', encodeGame(s)]);
  return makeZip(files);
}

/* A game as one line of text, to share or keep */
function encodeGame(s) { const { id, at, when, ...x } = s; const b = new TextEncoder().encode(JSON.stringify(x)); let t = ''; b.forEach(v => { t += String.fromCharCode(v); }); return 'GSQ1-' + btoa(t); }
function decodeGame(t) { t = t.trim(); if (!t.startsWith('GSQ1-')) throw new Error('code'); return cleanGame(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(5)), c => c.charCodeAt(0))))); }

// Keep only answers this version knows, so old saves and shared codes always open.
function cleanGame(x) {
  x = x && typeof x === 'object' ? x : {}; const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', o = v => v && typeof v === 'object' ? v : {};
  const s = { id: str(x.id, 40) || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: str(x.name, 60), idea: str(x.idea, 900), refs: str(x.refs, 200), mode: x.mode === 'quick' ? 'quick' : 'full', shot: x.shot === 'sample' ? 'sample' : 'all', at: Number.isInteger(x.at) ? x.at : 0, when: Number(x.when) || Date.now(), done: !!x.done, picks: {}, no: {}, skip: {}, notes: {}, calls: {}, never: [], extra: str(x.extra, 1500) };
  for (const q of QUESTIONS) {
    const ok = v => Array.isArray(v) ? [...new Set(v)].filter(id => opt(q.id, id)) : [], p = ok(o(x.picks)[q.id]).slice(0, q.max), n = ok(o(x.no)[q.id]).filter(id => !p.includes(id));
    if (p.length) s.picks[q.id] = p; if (n.length) s.no[q.id] = n; const k = o(x.skip)[q.id]; if (k === 'ai' || k === 'none') s.skip[q.id] = k; const t = str(o(x.notes)[q.id], 300); if (t) s.notes[q.id] = t;
  }
  for (const c of CALLS) if (c.opts.includes(o(x.calls)[c.id])) s.calls[c.id] = x.calls[c.id];
  s.never = Array.isArray(x.never) ? NEVERS.map(n => n[0]).filter(n => x.never.includes(n)) : NEVERS.map(n => n[0]);
  return s;
}
