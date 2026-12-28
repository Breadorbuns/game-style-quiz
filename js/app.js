'use strict';
{
  const $ = id => document.getElementById(id), KEY = 'game-style-quiz', esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let games = [], S = null, tab = 'full', saver = null, looking = null;
  const RULES = { id: 'rules', label: 'The basics' }, steps = () => [...QUESTIONS.filter(q => S.mode === 'full' || q.core), RULES];
  const cur = () => steps()[S.at], pic = q => S.picks[q] || [];

  /* saving */
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); games = Array.isArray(v) ? v.map(cleanGame) : []; } catch (e) { games = []; } };
  const save = () => { if (!S) return; S.when = Date.now(); games = [S, ...games.filter(g => g.id !== S.id)].slice(0, 40); try { localStorage.setItem(KEY, JSON.stringify(games)); } catch (e) { /* works without saving */ } };
  const show = v => { for (const m of ['start', 'quiz', 'result']) $(m).hidden = m !== v; Music.stop(); };

  /* start page */
  function start() {
    show('start'); S = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    const fullN = QUESTIONS.length, quickN = QUESTIONS.filter(q => q.core).length;
    $('full-n').textContent = `${fullN} picture questions. Covers everything.`; $('quick-n').textContent = `${quickN} questions. The AI decides the rest.`;
    $('saved').innerHTML = games.map(g => { const p = (g.picks.art || [])[0], n = Object.keys(g.picks).length; return `<li><img src="${imgSrc('art', p || 'smooth')}" alt=""><div><b>${esc(gameName(g))}</b><span>${g.done ? 'Finished' : 'Not finished'}, ${n} answered</span></div><div><button data-open="${esc(g.id)}">${g.done ? 'Open' : 'Continue'}</button><button data-del="${esc(g.id)}">Delete</button></div></li>`; }).join('');
    $('saved-none').hidden = !!games.length;
  }
  const open = g => { S = g; S.at = Math.max(0, Math.min(S.at, steps().length - 1)); location.hash = S.done ? 'result' : 'quiz'; route(); };
  $('slices').innerHTML = ['studs', 'smooth', 'voxel', 'ink', 'painted', 'neon', 'real'].map(a => `<i style="background-image:url(${imgSrc('art', a)});background-position:50% 40%"></i>`).join('');
  $('setup').addEventListener('submit', e => { e.preventDefault(); S = cleanGame({ name: $('g-name').value, idea: $('g-idea').value, refs: $('g-refs').value, mode: (e.submitter || {}).value }); save(); open(S); $('setup').reset(); });
  $('saved').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.open) return open(games.find(g => g.id === b.dataset.open));
    if (b.textContent === 'Delete') { b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected) b.textContent = 'Delete'; }, 3000); return; }
    games = games.filter(g => g.id !== b.dataset.del); try { localStorage.setItem(KEY, JSON.stringify(games)); } catch (x) { /* nothing saved */ } start();
  });
  $('code-open').addEventListener('click', () => { try { const g = decodeGame($('code-in').value); g.done = true; $('code-in').value = $('code-msg').textContent = ''; S = g; save(); open(g); } catch (e) { $('code-msg').textContent = 'That code did not work. Copy the whole code, starting with GSQ1.'; } });

  /* quiz */
  function card(q, o, i) {
    const p = pic(q.id).indexOf(o[0]), no = (S.no[q.id] || []).includes(o[0]), music = q.id === 'music';
    return `<div class="c ${p >= 0 ? 'on' : ''} ${no ? 'no' : ''}" data-id="${o[0]}"><button type="button" class="pick" id="o-${o[0]}" aria-pressed="${p >= 0}">${music ? `<span class="roll">${Music.roll(o[0])}</span>` : `<img src="${imgSrc(q.id, o[0])}" alt="" width="880" height="660" ${i > 7 ? 'loading="lazy"' : ''}>`}${q.ladder ? `<span class="lv" aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= i + 1 ? 'f' : ''}"></i>`).join('')}</span>` : ''}<span class="t"><b>${o[1]}</b><span>${o[2]}</span></span></button>${p >= 0 ? `<span class="n" aria-hidden="true">${q.max > 1 ? p + 1 : '✓'}</span>` : ''}${music ? `<button type="button" class="play" data-play="${o[0]}" aria-pressed="${Music.on === o[0]}">${Music.on === o[0] ? 'Stop' : 'Play'}</button>` : ''}<span class="s">${music ? '' : '<button type="button" data-look>Look closer</button>'}${q.ladder ? '' : `<button type="button" data-no aria-pressed="${no}">${no ? 'Not this one' : 'Never this'}</button>`}</span></div>`;
  }
  function paint() {
    const q = cur();
    if (q === RULES) return;
    const had = document.activeElement && document.activeElement.id;
    for (const o of q.opts) { const el = $('body').querySelector(`[data-id="${o[0]}"]`), t = document.createElement('div'); t.innerHTML = card(q, o, q.opts.indexOf(o)); const im = el.querySelector('img'), n = t.firstChild, m = n.querySelector('img'); if (m && im) m.replaceWith(im); el.replaceWith(n); }
    if (had && $(had)) $(had).focus({ preventScroll: true });
    foot();
  }
  function foot() {
    const q = cur(), last = S.at === steps().length - 1;
    $('back').disabled = !S.at; $('next').textContent = last ? 'See my style' : q === RULES || answered(S, q.id) ? 'Next' : 'Skip';
    if (q === RULES) { $('picked').textContent = ''; return; }
    const p = picks(S, q.id); $('ai').setAttribute('aria-pressed', S.skip[q.id] === 'ai'); $('none').setAttribute('aria-pressed', S.skip[q.id] === 'none');
    $('picked').innerHTML = p.length ? p.map(o => q.id === 'music' ? `<em>${o[1]}</em>` : `<img src="${imgSrc(q.id, o[0])}" alt="${o[1]}">`).join('') + (p.length === 1 && q.id !== 'music' ? `<em>${p[0][1]}</em>` : '') : `<span class="m">${S.skip[q.id] === 'ai' ? 'The AI will choose' : S.skip[q.id] === 'none' ? 'Left out of the game' : q.max > 1 ? `Pick up to ${q.max}` : 'Pick one'}</span>`;
    const L = q.ladder && level(S, q.id), others = QUESTIONS.filter(x => x.ladder && x.id !== q.id && !gone(S, x.id)); $('same').hidden = !L;
    if (L) { const all = others.every(x => level(S, x.id) === L); $('same').textContent = all ? `Every quality question is set to level ${L}` : `Use level ${L} for every quality question`; $('same').disabled = all; }
  }
  function ask() {
    const q = cur(), n = steps().length; show('quiz'); closeList();
    $('prog').style.width = (S.at + 1) / n * 100 + '%'; $('jump').textContent = `${S.at + 1} of ${n}`; $('extra').hidden = q === RULES; $('ends').hidden = !(q.ladder || q.scale);
    if (q === RULES) {
      $('q').textContent = 'Last one: the basics'; $('hint').textContent = 'Just enough to set up the first version. Skip anything you don’t know yet. The rules are all on; tap one to turn it off.';
      $('body').innerHTML = `<div class="calls">${CALLS.map(c => `<fieldset><legend>${c.q}</legend><div class="chips">${c.opts.map(o => `<button type="button" data-call="${c.id}" aria-pressed="${S.calls[c.id] === o}">${o}</button>`).join('')}</div></fieldset>`).join('')}<fieldset class="wide"><legend>Things your AI must never do</legend><div class="chips">${NEVERS.map(v => `<button type="button" data-never="${v[0]}" aria-pressed="${S.never.includes(v[0])}">${v[1]}</button>`).join('')}</div></fieldset><div class="wide"><label for="extra-t">Your own rules, one on each line</label><textarea id="extra-t" rows="3" maxlength="1500">${esc(S.extra)}</textarea></div></div>`;
    } else {
      $('q').textContent = q.q; $('hint').textContent = q.hint + (q.max > 1 && !/first pick/.test(q.hint) ? ` Pick up to ${q.max}, your favourite first.` : '');
      $('body').innerHTML = `<div class="grid ${q.ladder ? 'five' : ''}">${q.opts.map((o, i) => card(q, o, i)).join('')}</div>`; $('note').value = S.notes[q.id] || '';
      const nx = steps()[S.at + 1]; if (nx && nx.opts && nx.id !== 'music') setTimeout(() => { if (cur && S && cur() === q) nx.opts.slice(0, 8).forEach(o => { new Image().src = imgSrc(nx.id, o[0]); }); }, 600);
    }
    foot(); window.scrollTo(0, 0); $('q').focus({ preventScroll: true }); save();
  }
  function pick(q, id) {
    const p = [...pic(q.id)], i = p.indexOf(id); if (i >= 0) p.splice(i, 1); else { if (p.length >= q.max) p.pop(); p.push(id); S.no[q.id] = (S.no[q.id] || []).filter(x => x !== id); }
    S.picks[q.id] = p; if (!p.length) delete S.picks[q.id]; else delete S.skip[q.id]; if (!(S.no[q.id] || []).length) delete S.no[q.id]; save(); paint();
  }
  const go = d => { const n = S.at + d; if (n < 0) return; if (n >= steps().length) { S.done = true; save(); location.hash = 'result'; route(); return; } S.at = n; ask(); };
  $('body').addEventListener('click', e => {
    const b = e.target.closest('button'), q = cur(); if (!b) return;
    if (b.dataset.call) { const c = CALLS.find(x => x.id === b.dataset.call); if (S.calls[c.id] === b.textContent) delete S.calls[c.id]; else S.calls[c.id] = b.textContent; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', S.calls[c.id] === x.textContent)); return save(); }
    if (b.dataset.never) { const v = b.dataset.never; S.never = S.never.includes(v) ? S.never.filter(x => x !== v) : [...S.never, v]; b.setAttribute('aria-pressed', S.never.includes(v)); return save(); }
    const id = b.closest('.c').dataset.id;
    if ('look' in b.dataset) return look(q, q.opts.findIndex(o => o[0] === id));
    if (b.dataset.play) { if (Music.on === id) Music.stop(); else try { Music.play(id); } catch (x) { Music.stop(); } $('body').querySelectorAll('.play').forEach(x => { const on = Music.on === x.dataset.play; x.textContent = on ? 'Stop' : 'Play'; x.setAttribute('aria-pressed', on); }); return; }
    if ('no' in b.dataset) { const n = S.no[q.id] || []; S.no[q.id] = n.includes(id) ? n.filter(x => x !== id) : [...n, id]; if (!S.no[q.id].length) delete S.no[q.id]; if (pic(q.id).includes(id)) { S.picks[q.id] = pic(q.id).filter(x => x !== id); if (!S.picks[q.id].length) delete S.picks[q.id]; } save(); return paint(); }
    pick(q, id);
  });
  $('body').addEventListener('input', e => { if (e.target.id === 'extra-t') { S.extra = e.target.value; save(); } });
  $('note').addEventListener('input', () => { S.notes[cur().id] = $('note').value; if (!$('note').value.trim()) delete S.notes[cur().id]; save(); foot(); });
  for (const k of ['ai', 'none']) $(k).addEventListener('click', () => { const q = cur().id; if (S.skip[q] === k) delete S.skip[q]; else { S.skip[q] = k; delete S.picks[q]; } save(); paint(); });
  $('same').addEventListener('click', () => { const L = level(S, cur().id); for (const q of QUESTIONS) if (q.ladder && !gone(S, q.id)) { S.picks[q.id] = [q.opts[L - 1][0]]; delete S.skip[q.id]; } save(); foot(); });
  $('back').addEventListener('click', () => go(-1)); $('next').addEventListener('click', () => go(1)); $('home').addEventListener('click', start);

  function closeList() { $('list').hidden = true; $('jump').setAttribute('aria-expanded', 'false'); }
  $('jump').addEventListener('click', () => {
    if (!$('list').hidden) return closeList(); const st = steps();
    $('list').innerHTML = SECTIONS.map(s => { const r = st.filter(q => q.sec === s.id || (q === RULES && s.id === 'rules')); return r.length ? `<h3>${s.name}</h3>` + r.map(q => `<button type="button" data-at="${st.indexOf(q)}" ${q === cur() ? 'aria-current="step"' : ''}>${q.label}<span>${q === RULES ? '' : gone(S, q.id) ? 'Left out' : S.skip[q.id] ? 'AI chooses' : picks(S, q.id).map(o => o[1]).join(', ')}</span></button>`).join('') : ''; }).join('') + '<button type="button" class="go" data-end style="margin-top:20px;justify-content:center">See my style now</button>';
    $('list').hidden = false; $('jump').setAttribute('aria-expanded', 'true'); const c = $('list').querySelector('[aria-current]'); if (c) { c.scrollIntoView({ block: 'center' }); c.focus({ preventScroll: true }); }
  });
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('end' in b.dataset) { S.done = true; save(); location.hash = 'result'; return route(); } S.at = +b.dataset.at; ask(); });

  /* bigger picture */
  function look(q, i) { looking = [q, i]; const o = q.opts[i]; $('look-i').src = imgSrc(q.id, o[0]); $('look-i').alt = `${o[1]}: ${o[2]}`; $('look-n').textContent = o[1]; $('look-d').textContent = o[2]; $('look-c').textContent = pic(q.id).includes(o[0]) ? 'Picked' : 'Pick'; if (!$('look').open) $('look').showModal(); }
  const turn = d => { const [q, i] = looking; look(q, (i + d + q.opts.length) % q.opts.length); };
  $('look-p').addEventListener('click', () => turn(-1)); $('look-x').addEventListener('click', () => turn(1)); $('look-q').addEventListener('click', () => $('look').close());
  $('look-c').addEventListener('click', () => { const [q, i] = looking; pick(q, q.opts[i][0]); look(q, i); });
  $('look').addEventListener('click', e => { if (e.target === $('look')) $('look').close(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('look').open) { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); return; }
    if ($('quiz').hidden || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'Escape') return closeList(); if (e.key === 'ArrowRight') return go(1); if (e.key === 'ArrowLeft') return go(-1);
    const q = cur(), n = '1234567890'.indexOf(e.key); if (n >= 0 && q !== RULES && q.opts[n]) pick(q, q.opts[n][0]);
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'SUMMARY') go(1);
  });

  /* result */
  const TABS = { full: ['Full prompt', () => fullPrompt(S, false)], short: ['Short prompt', () => shortPrompt(S)], model: ['Model prompts', () => modelPrompts(S)], picture: ['Icon and logo prompts', () => picturePrompts(S)], script: ['Colour and light script', () => luau(S)] };
  function out() { $('tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button type="button" role="tab" id="t-${k}" data-tab="${k}" aria-controls="out" aria-selected="${k === tab}" aria-pressed="${k === tab}">${v[0]}</button>`).join(''); $('out').textContent = TABS[tab][1](); $('out').setAttribute('aria-labelledby', 't-' + tab); $('how-build').hidden = tab !== 'full'; }
  function result() {
    show('result'); $('r-name').textContent = gameName(S); const n = QUESTIONS.filter(q => picks(S, q.id).length).length, P = QUESTIONS.reduce((a, q) => a + picks(S, q.id).length, 0), art = lead(S, 'art'), m = lead(S, 'mapq'), t = lead(S, 'terrain'), th = lead(S, 'theme');
    $('r-sum').textContent = n ? [art && `${art[1]} look`, m && `${m[1].toLowerCase()} map quality`, t && `built from ${t[1].toLowerCase()}`, th && `set in ${th[1].toLowerCase()}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + `. ${P} pictures picked in ${n} questions.` : 'Nothing picked yet. Go back and pick a few pictures first.';
    const c = clashes(S); $('clash').hidden = !c.length; $('clashes').innerHTML = c.map(x => `<li>${esc(x)}</li>`).join('');
    const big = ['mapq', 'art', 'petq', 'enemyq'];
    $('board').innerHTML = QUESTIONS.filter(q => answered(S, q.id)).map(q => { const p = picks(S, q.id), g = gone(S, q.id), name = g ? 'Not in this game' : p.length ? p.map(o => o[1]).join(', ') : S.skip[q.id] ? 'The AI chooses' : 'See your notes'; return `<figure class="${big.includes(q.id) && p.length === 1 ? 'w' : ''}">${p.length && q.id !== 'music' ? `<img src="${imgSrc(q.id, p[0][0])}" alt="" loading="lazy">` : ''}${p.length && q.id === 'music' ? `<span class="roll">${Music.roll(p[0][0])}</span>` : ''}${p.length > 1 && q.id !== 'music' ? `<div class="two${p.length > 3 ? ' many' : ''}">${p.slice(1).map(o => `<img src="${imgSrc(q.id, o[0])}" alt="" loading="lazy">`).join('')}</div>` : ''}<figcaption><span>${q.label}</span><b>${q.ladder && p.length ? `Level ${level(S, q.id)}: ` : ''}${name}</b><button type="button" data-q="${q.id}" aria-label="Change ${q.label}">Change</button></figcaption></figure>`; }).join('');
    $('shot-all').checked = S.shot === 'all'; $('shot-sample').checked = S.shot === 'sample'; $('r-msg').textContent = ''; out(); window.scrollTo(0, 0);
  }
  const say = t => { $('r-msg').textContent = t; };
  async function copy(b, text) {
    const old = b.dataset.t || (b.dataset.t = b.innerHTML); let ok = true;
    try { await navigator.clipboard.writeText(text); } catch (e) { ok = false; }
    if (b.classList.contains('big')) say(ok ? 'Copied. Paste it into your AI chat.' : 'Copying was blocked. Select the text in the box below and copy it.'); else { b.textContent = ok ? 'Copied' : 'Blocked, select the text'; setTimeout(() => { b.innerHTML = old; }, 1800); }
  }
  $('copy').addEventListener('click', e => copy(e.currentTarget, fullPrompt(S, false))); $('copy-tab').addEventListener('click', e => copy(e.currentTarget, TABS[tab][1]())); $('say').addEventListener('click', e => copy(e.currentTarget, 'Read START-HERE.md and build it.')); $('code').addEventListener('click', e => copy(e.currentTarget, encodeGame(S)));
  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.tab; out(); $('t-' + tab).focus(); $('out').scrollTop = 0; } });
  $('how-build').addEventListener('change', e => { S.shot = e.target.value; save(); out(); });
  $('board').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!steps().some(q => q.id === b.dataset.q)) S.mode = 'full'; S.at = steps().findIndex(q => q.id === b.dataset.q); location.hash = 'quiz'; route(); });
  $('edit').addEventListener('click', () => { S.at = 0; location.hash = 'quiz'; route(); }); $('again').addEventListener('click', start);

  const slug = s => gameName(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-game';
  const WHY = { declined: 'Not saved. Press the button again when you want it.', rate_limited: 'One moment, then press it again.', host_unavailable: 'This app can’t save files. Open this page in a browser on a computer.' };
  async function give(b, name, make) {
    if (b.disabled) return; b.disabled = true;
    try { const data = await make(); say(window.claude ? 'Ready. Confirm the download.' : 'Saving…'); await saver.save({ filename: name, data }); say('Saved. Now give it to your AI.'); }
    catch (e) { say(WHY[e && e.code] || 'That did not work. Try again, or use Copy the prompt.'); }
    b.disabled = false;
  }
  $('zip').addEventListener('click', e => give(e.currentTarget, slug(S) + '-style-pack.zip', () => stylePack(S, say)));
  $('sheet').addEventListener('click', e => { give(e.currentTarget, slug(S) + '-style-sheet.png', () => styleSheet(S)); $('r-msg').scrollIntoView({ block: 'center' }); });
  const ready = d => { saver = d; $('zip').hidden = $('sheet').hidden = $('how').hidden = !d; $('copy').classList.toggle('second', !!d); $('copy-sub').textContent = d ? 'If you only want text' : 'Then paste it into your AI'; $('step3').textContent = d ? 'Copy the prompt or download the pack and give it to your AI.' : 'Copy the prompt and give it to your AI.'; };
  // On an ordinary website the browser saves the file itself; inside claude.ai only Claude's own download works.
  const browserSave = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } };
  ready(window.claude ? null : browserSave); if (window.claude && window.claude.use) window.claude.use('downloads').then(ready, () => {});

  /* pages */
  function route() { const h = location.hash.slice(1); if (S && h === 'quiz') return ask(); if (S && h === 'result') return result(); if ((h === 'quiz' || h === 'result') && games[0]) { S = games[0]; S.at = Math.max(0, Math.min(S.at, steps().length - 1)); return h === 'quiz' ? ask() : result(); } start(); }
  addEventListener('hashchange', () => { const v = !$('quiz').hidden ? 'quiz' : !$('result').hidden ? 'result' : ''; if (location.hash.slice(1) !== v) route(); });
  const hot = window.claude && window.claude.hot, boot = d => { load(); if (d && d.g) { const g = cleanGame(d.g); S = g; games = [g, ...games.filter(x => x.id !== g.id)]; } route(); if (d && d.f) for (const [k, v] of d.f) if ($(k)) $(k).value = v; };
  if (hot && hot.snapshot) hot.snapshot(() => ({ g: S, f: ['g-name', 'g-idea', 'g-refs', 'code-in'].map(k => [k, $(k).value]) }));
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
}
