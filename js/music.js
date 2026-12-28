'use strict';
/* Ten short loops made in the browser, so the music question can be heard.
   Each: bpm, 32 sixteenth steps. k kick, s snare, h hat ('x' hit, '.' rest).
   bass, lead: one note per step as semitones from root ('.' rest). chords: four chords, half a bar each. */
const TRACKS = {
  chip: { bpm: 150, root: 60, k: 'x...x...x...x...x...x...x...x.x.', s: '....x.......x.......x.......x.xx', h: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.', bass: [0, 0, 12, 0, 0, 0, 12, 0, -3, -3, 9, -3, -3, -3, 9, -3, -7, -7, 5, -7, -7, -7, 5, -7, -5, -5, 7, -5, -5, -5, 7, -5], lead: [12, 16, 19, 24, 19, 16, 12, '.', 9, 12, 16, 21, 16, 12, 9, '.', 5, 9, 12, 17, 12, 9, 5, '.', 7, 11, 14, 19, 23, 19, 26, '.'], w: ['square', 'square'], len: .09, bl: .1 },
  happy: { bpm: 120, root: 60, k: 'x.......x.......x.......x.......', s: '....x.......x.......x.......x...', h: '..x...x...x...x...x...x...x...x.', bass: [0, '.', '.', 0, '.', '.', 0, '.', 7, '.', '.', 7, '.', '.', 7, '.', 9, '.', '.', 9, '.', '.', 9, '.', 5, '.', '.', 5, '.', '.', 7, '.'], lead: [16, '.', 19, '.', 24, '.', 19, 16, 14, '.', 19, '.', 23, '.', 19, '.', 16, '.', 21, '.', 24, '.', 21, 16, 17, '.', 21, '.', 24, 23, 21, 19], w: ['triangle', 'triangle'], len: .16, bl: .22, chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], cw: 'sine', stab: 1 },
  lofi: { bpm: 78, root: 53, k: 'x......x..x.....x......x..x.....', s: '....x.......x.......x.......x...', h: 'x.x.x.xxx.x.x.x.x.x.x.xxx.x.x.x.', bass: [0, '.', '.', '.', '.', '.', 0, '.', -3, '.', '.', '.', '.', '.', '.', '.', 2, '.', '.', '.', '.', '.', 2, '.', -5, '.', '.', '.', '.', '.', '.', '.'], lead: ['.', '.', 19, '.', 16, '.', '.', '.', '.', 14, '.', '.', 12, '.', '.', '.', '.', '.', 17, '.', 21, '.', 19, '.', '.', '.', '.', 14, '.', '.', '.', '.'], w: ['sine', 'triangle'], len: .5, bl: .6, chords: [[4, 7, 11, 14], [0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 11, 14]], cw: 'triangle', lp: 900, noise: 1, soft: 1 },
  epic: { bpm: 96, root: 50, k: 'x..x..x.x.......x..x..x.x...x.x.', s: '............x...............x.xx', h: '................................', bass: [0, '.', 0, 0, '.', 0, 0, '.', -4, '.', -4, -4, '.', -4, -4, '.', 3, '.', 3, 3, '.', 3, 3, '.', -2, '.', -2, -2, '.', -2, -2, '.'], lead: [12, '.', '.', '.', 15, '.', 14, '.', 12, '.', '.', '.', 8, '.', '.', '.', 15, '.', '.', '.', 19, '.', 17, '.', 14, '.', '.', '.', '.', '.', '.', '.'], w: ['sawtooth', 'sawtooth'], len: .55, bl: .14, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], cw: 'sawtooth', lp: 1700, big: 1 },
  edm: { bpm: 128, root: 57, k: 'x...x...x...x...x...x...x...x...', s: '....x.......x.......x.......x.x.', h: '..x...x...x...x...x...x...x...x.', bass: ['.', '.', 0, 0, '.', '.', 0, 0, '.', '.', -4, -4, '.', '.', -4, -4, '.', '.', 3, 3, '.', '.', 3, 3, '.', '.', -2, -2, '.', '.', -2, -2], lead: [12, '.', '.', 12, '.', '.', 15, '.', 12, '.', '.', 12, '.', '.', 10, '.', 15, '.', '.', 15, '.', '.', 19, '.', 17, '.', '.', 14, '.', '.', 10, '.'], w: ['sawtooth', 'sawtooth'], len: .13, bl: .12, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], cw: 'sawtooth', lp: 3200, stab: 1 },
  phonk: { bpm: 136, root: 52, k: 'x..x..x...x.x...x..x..x...x..x..', s: '....x.......x.......x.......x...', h: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', bass: [0, '.', '.', 0, '.', '.', 0, '.', '.', '.', 0, '.', 3, '.', '.', '.', 0, '.', '.', 0, '.', '.', 0, '.', '.', '.', -2, '.', '.', -4, '.', '.'], lead: [12, '.', 12, 15, '.', 12, '.', 10, 12, '.', 12, 18, '.', 17, 15, '.', 12, '.', 12, 15, '.', 12, '.', 10, 8, '.', 8, 10, '.', 12, '.', '.'], w: ['sawtooth', 'bell'], len: .12, bl: .3, lp: 420 },
  cozy: { bpm: 96, root: 55, k: 'x.......x.......x.......x.......', s: '................................', h: '....x.......x.......x.......x...', bass: [0, '.', '.', '.', '.', '.', '.', '.', 5, '.', '.', '.', '.', '.', '.', '.', 9, '.', '.', '.', '.', '.', '.', '.', 7, '.', '.', '.', '.', '.', '.', '.'], lead: [12, 16, 19, 16, 24, 19, 16, 19, 12, 17, 21, 17, 24, 21, 17, 21, 12, 16, 21, 16, 24, 21, 16, 21, 14, 19, 23, 19, 26, 23, 19, 14], w: ['triangle', 'triangle'], len: .45, bl: .8, soft: 1 },
  ambient: { bpm: 60, root: 50, k: '................................', s: '................................', h: '................................', bass: [0, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', 5, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'], lead: ['.', '.', '.', '.', 19, '.', '.', '.', '.', '.', 26, '.', '.', '.', '.', '.', '.', '.', '.', 21, '.', '.', '.', '.', '.', '.', 24, '.', '.', '.', '.', '.'], w: ['sine', 'sine'], len: 1.8, bl: 3.4, chords: [[0, 7, 14, 16], [0, 7, 14, 16], [5, 9, 12, 19], [5, 9, 12, 19]], cw: 'triangle', lp: 800, soft: 1 },
  spooky: { bpm: 84, root: 57, k: '................................', s: '................................', h: '................................', bass: [-12, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', -13, '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.', '.'], lead: [24, '.', 27, '.', 31, '.', 30, '.', 27, '.', '.', '.', 24, '.', '.', '.', 23, '.', 27, '.', 30, '.', 32, '.', 31, '.', '.', '.', '.', '.', '.', '.'], w: ['sawtooth', 'sine'], len: .9, bl: 3, lp: 220 },
  funk: { bpm: 108, root: 52, k: 'x..x......x..x..x..x......x.x...', s: '....x..x.x..x.......x..x.x..x..x', h: 'x.xxx.xxx.xxx.xxx.xxx.xxx.xxx.xx', bass: [0, '.', 12, 0, '.', 10, '.', 12, '.', 0, '.', 3, 5, '.', 7, '.', 0, '.', 12, 0, '.', 10, '.', 12, '.', 5, '.', 3, '.', 10, 12, '.'], lead: ['.', '.', '.', '.', 22, '.', '.', 22, '.', '.', '.', '.', '.', '.', 24, '.', '.', '.', '.', '.', 22, '.', '.', 22, '.', 19, '.', 17, '.', '.', '.', '.'], w: ['sawtooth', 'square'], len: .08, bl: .16, lp: 1300 }
};

const Music = {
  ctx: null, on: '', timer: 0,
  stop() { clearInterval(this.timer); this.on = ''; if (this.out) { try { this.out.gain.setTargetAtTime(0, this.ctx.currentTime, .04); } catch (e) { /* already closed */ } this.out = null; } },
  play(id) {
    this.stop();
    const t = TRACKS[id], A = this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); A.resume();
    const out = this.out = A.createGain(); out.gain.value = .5; const comp = A.createDynamicsCompressor(); out.connect(comp).connect(A.destination);
    if (!this.nb) { this.nb = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const hz = n => 440 * 2 ** ((n - 69) / 12);
    const env = (at, vol, len, attack = .005) => { const g = A.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(.0008, at + attack + len); g.connect(out); return g; };
    const note = (at, n, len, type, vol, lp, attack) => {
      const to = env(at, vol, len, attack); let f = to; if (lp) { f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.connect(to); }
      for (const [m, v] of type === 'bell' ? [[1, 1], [1.48, .8]] : [[1, 1]]) { const o = A.createOscillator(), g = A.createGain(); o.type = type === 'bell' ? 'square' : type; o.frequency.value = hz(n) * m; g.gain.value = v; o.connect(g).connect(f); o.start(at); o.stop(at + len + .3); }
    };
    const hit = (at, len, vol, type, freq) => { const s = A.createBufferSource(), f = A.createBiquadFilter(); s.buffer = this.nb; f.type = type; f.frequency.value = freq; s.connect(f).connect(env(at, vol, len)); s.start(at, Math.random() * .5); s.stop(at + len + .1); };
    const kick = (at, v) => { const o = A.createOscillator(); o.frequency.setValueAtTime(t.big ? 110 : 150, at); o.frequency.exponentialRampToValueAtTime(42, at + .12); o.connect(env(at, v, t.big ? .5 : .22)); o.start(at); o.stop(at + .7); };
    const step = 15 / t.bpm, q = t.soft ? .55 : 1; let i = 0, at = A.currentTime + .06;
    if (t.noise) { const s = A.createBufferSource(), g = A.createGain(), f = A.createBiquadFilter(); s.buffer = this.nb; s.loop = true; f.type = 'highpass'; f.frequency.value = 3000; g.gain.value = .012; s.connect(f).connect(g).connect(out); s.start(); setTimeout(function w() { Music.out === out ? setTimeout(w, 300) : s.stop(); }, 300); }
    const tick = () => {
      while (at < A.currentTime + .25) {
        const n = i % 32;
        if (t.k[n] === 'x') kick(at, .9 * q); if (t.s[n] === 'x') hit(at, .14, .4 * q, 'bandpass', 1900); if (t.h[n] === 'x') hit(at, .035, .16 * q, 'highpass', 7500);
        if (t.bass[n] !== '.') note(at, t.root - 12 + t.bass[n], t.bl, t.w[0], .3, t.lp && t.w[0] === 'sawtooth' ? Math.min(t.lp, 900) : 0);
        if (t.lead[n] !== '.') note(at, t.root + t.lead[n], t.len, t.w[1], t.w[1] === 'square' || t.w[1] === 'sawtooth' ? .1 : t.w[1] === 'bell' ? .09 : .2, t.w[1] === 'sawtooth' ? 2600 : 0);
        if (t.chords && (t.stab ? n % 4 === 2 : n % 8 === 0)) for (const c of t.chords[n >> 3]) note(at, t.root + c, t.stab ? .14 : step * 8, t.cw, .055, t.lp || 0, t.stab ? .005 : .08);
        i++; at += step;
      }
    };
    tick(); this.timer = setInterval(tick, 80); this.on = id;
  },
  // the loop drawn as notes: drums at the bottom, bass, then melody
  roll(id) {
    const t = TRACKS[id]; let h = '';
    t.lead.forEach((n, i) => { if (n !== '.') h += `<rect x="${i * 10}" y="${92 - n * 2.7}" width="9" height="8" rx="2" fill="#ff5a3c"/>`; });
    t.bass.forEach((n, i) => { if (n !== '.') h += `<rect x="${i * 10}" y="${146 - n * 1.6}" width="9" height="8" rx="2" fill="#2f8f83"/>`; });
    [t.k, t.s, t.h].forEach((r, j) => [...r].forEach((x, i) => { if (x === 'x') h += `<circle cx="${i * 10 + 5}" cy="${228 - j * 13}" r="4" fill="#d9a000"/>`; }));
    return `<svg viewBox="0 0 320 236" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`;
  }
};
