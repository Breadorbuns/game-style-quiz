'use strict';
/* Turns the answers into text an AI can build from. No page code in here. */
const byId = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
const opt = (q, id) => byId[q].opts.find(o => o[0] === id);
// a quality question and the style question it belongs to
const PAIRS = { mapq: 'terrain', houseq: 'houses', personq: 'people', petq: 'pets', enemyq: 'enemies', weaponq: 'weapons', vfxq: 'vfx', uiq: 'ui' };
const picks = (s, q) => (s.picks[q] || []).map(id => opt(q, id)).filter(Boolean);
const lead = (s, q) => picks(s, q)[0];
const level = (s, q) => { const p = lead(s, q); return p ? byId[q].opts.indexOf(p) + 1 : 0; };
const gone = (s, q) => s.skip[q] === 'none';
const gameName = s => s.name.trim() || 'My game';
const refFile = (q, o, i) => `references/${String(QUESTIONS.indexOf(byId[q]) + 1).padStart(2, '0')}-${q}-pick${i + 1}-${o[0]}.jpg`;
const isAnim = q => /^(vfx|vfxq|motion)$/.test(q);

/* Picks that fight each other. The art style pick always wins. */
function clashes(s) {
  const out = [], art = lead(s, 'art'); if (!art) return out;
  const a = REALISM.art[art[0]];
  for (const q of ['terrain', 'trees', 'houses', 'people', 'pets', 'enemies', 'weapons']) {
    const o = lead(s, q); if (!o || gone(s, q)) continue;
    const v = REALISM[q][o[0]];
    if (v !== undefined && Math.abs(v - a) >= 2) out.push(`${byId[q].label}: “${o[1]}” is much ${v > a ? 'more realistic' : 'simpler and more cartoon-like'} than your overall look “${art[1]}”. Keep its shape and idea, but use the materials, edges and shading of “${art[1]}”.`);
  }
  const L = lead(s, 'light'), P = lead(s, 'palette');
  if (L && P && ['moon', 'neon', 'storm', 'eclipse', 'toxic', 'aurora'].includes(L[0]) && ['pastel', 'arcade'].includes(P[0])) out.push(`“${P[1]}” colours look dull in “${L[1]}” light. Add enough lamps and fill light that they still read as ${P[1].toLowerCase()}.`);
  const m = level(s, 'mapq'), h = level(s, 'houseq'), b = lead(s, 'busy');
  if (m >= 4 && b && ['empty', 'light'].includes(b[0])) out.push(`A level ${m} map with “${b[1]}”: put all the quality into a few big things, and leave the ground between them open.`);
  if (m && h && Math.abs(m - h) >= 3) out.push(`The map is quality level ${m} but buildings are level ${h}. Make landmark buildings match the map, and keep ordinary buildings at level ${h}.`);
  return out;
}

function describe(s, q, files) {
  const Q = byId[q], p = picks(s, q), no = (s.no[q] || []).map(id => opt(q, id)).filter(Boolean), note = (s.notes[q] || '').trim(), L = [];
  if (gone(s, q)) return `### ${Q.label}\nThis game does not have this. Do not add it.${note ? `\nNote from me: ${note}` : ''}\n`;
  if (!p.length && !no.length && !note) return s.skip[q] === 'ai' ? `### ${Q.label}\nYou choose. It must fit every other answer here.\n` : '';
  L.push(`### ${Q.label}`);
  const pic = (o, i) => files && q !== 'music' ? ` Picture: ${refFile(q, o, i)}` : '';
  if (Q.ladder && p[0]) L.push(`**${p[0][1]}.** ${p[0][3].replace(/^(Level \d of 5)[^.]*\./, '$1.')}${pic(p[0], 0)}`);
  else if (p.length === 1) L.push(`**${p[0][1]}** (${p[0][2].toLowerCase()}). ${p[0][3]}${pic(p[0], 0)}`);
  else if (p.length) {
    p.forEach((o, i) => L.push(`${i + 1}. **${o[1]}**${i ? '' : ' (main pick)'}: ${o[3]}${pic(o, i)}`));
    L.push(`How to combine them: ${Q.mix || 'The first pick is the rule for most things. Use the others for special, rarer or later things.'}`);
  }
  if (!p.length) L.push('You choose, but follow the notes here.');
  if (no.length) L.push(`I do not want: ${no.map(o => o[1].toLowerCase()).join(', ')}.`);
  if (note) L.push(`Note from me: ${note}`);
  return L.join('\n') + '\n';
}

function numbers(s) {
  const L = [];
  picks(s, 'palette').forEach((o, i) => {
    const c = COLORS[o[0]].split(' ');
    L.push(`### ${i ? 'Second' : 'Main'} colours: ${o[1]}`, COLORS.keys.map((k, j) => `- ${k}: ${c[j]}`).join('\n'), '');
  });
  const l = lead(s, 'light');
  if (l) {
    const v = LIGHTS[l[0]];
    L.push(`### Starting light values: ${l[1]}`, `- Lighting: ClockTime ${v[0]}, Brightness ${v[1]}, ExposureCompensation ${v[2]}, Ambient ${v[3]}, OutdoorAmbient ${v[4]}, ColorShift_Top ${v[5]}`,
      `- Atmosphere: Density ${v[6][0]}, Haze ${v[6][1]}, Color ${v[6][2]}, Decay ${v[6][3]}`, `- ColorCorrectionEffect: Contrast ${v[7][0]}, Saturation ${v[7][1]}, TintColor ${v[7][2]}`, `- BloomEffect: Intensity ${v[8][0]}, Size ${v[8][1]}, Threshold ${v[8][2]}`,
      '- These are a starting point. Compare a screenshot with the light picture and adjust until they feel the same.', '');
  }
  const m = lead(s, 'motion'), f = lead(s, 'lettering');
  if (m) { const t = TWEENS[m[0]]; L.push(`### Movement`, `- Default tween: Enum.EasingStyle.${t[0]}, Enum.EasingDirection.${t[1]}, ${t[2]} seconds`, ''); }
  if (f) L.push('### Font', `- Main font: Enum.Font.${FONTS[f[0]]}`, '');
  return L.join('\n');
}

const answered = (s, q) => (s.picks[q] || []).length || (s.no[q] || []).length || (s.notes[q] || '').trim() || s.skip[q];
const calls = s => CALLS.filter(c => s.calls[c.id]).map(c => `- ${c.q} **${s.calls[c.id]}**`).join('\n');
const nevers = s => [...NEVERS.filter(n => s.never.includes(n[0])).map(n => '- ' + n[2]), ...s.extra.split('\n').map(x => x.trim()).filter(Boolean).map(x => '- ' + x)].join('\n');
const MAKE = { 'Blender': 'Make models in Blender with scripts, export as FBX or glTF, and import them. If you cannot use Blender, say so and build them from Parts and simple meshes instead.', 'Parts in Roblox Studio': 'Build models from Parts, WedgeParts and simple meshes in Studio. Group each one as a Model with a PrimaryPart.', 'AI mesh generator': 'Make models with an AI mesh generator using the model prompts in the pack. Check scale, triangle count and the front view of every face before you use one.', 'Let the AI choose': 'Pick the best way to make each model: Parts for simple shapes, Blender or generated meshes for detailed ones. Keep the same look across all of them.' };

function fullPrompt(s, files) {
  const top = Math.max(...Object.keys(PAIRS).map(q => level(s, q))), art = lead(s, 'art'), bad = clashes(s), n = nevers(s), c = calls(s), out = [];
  out.push(`# Build the look of “${gameName(s)}” in Roblox`, '',
    `Build the whole visual side of this Roblox game: map, buildings, characters, items, light, effects, menus and sound. I picked every style below from pictures, so follow my picks instead of your own taste. When you finish, I should only have to work on the gameplay.`, '');
  const taste = 'The pictures are **very basic references**, only there to show my taste. They were made quickly to compare one choice with another, so treat them as rough sketches and never as the finished look. From them take the **style** (shapes, edges, materials, colours, light) and how much detail I like, then make it **clearly better** than the picture: better shapes, better materials, better light, better menus and more care. Do not rebuild what is in them: no copied buildings, creatures, items, menus, map layout, object placement or camera shot, and do not copy the way they are put together. Some come from another game and some have rough placement. Design everything fresh for this game.';
  if (files) out.push('The folder `references` holds the pictures I picked, and `style-sheet.png` shows my main pick for each question together. Open the style sheet first, then open every picture for a thing right before you build it (pick1 is the main one, the others are extra flavour).', '', taste, '');
  else out.push('If I attached reference pictures, treat them as below. If not, the words describe the look fully.', '', taste, '');
  out.push('## The idea', '', s.idea.trim() || 'I have not written the idea down. Ask me for it in one sentence before you start.', '');
  if (s.refs.trim()) out.push(`It should feel a bit like: ${s.refs.trim()}. Learn from how they feel. Do not copy their models, pictures, names or logos.`, '');
  if (c) out.push(c, '');
  out.push('## Which answer wins', '',
    `1. My own notes and the hard rules.\n2. The quality levels: how much work goes into a thing.\n3. ${art ? `The overall art style, **${art[1]}**: shapes, edges, materials and shading for everything.` : 'The overall art style.'}\n4. The style of that one thing.\n5. Your own judgement, for anything not answered.`, '',
    'Quality and style are separate. A simple style at a high level still gets lots of care: better shapes, more variety, better light and motion, not a different style.', '');
  if (bad.length) out.push('### Picks that pull in different directions', '', bad.map(x => '- ' + x).join('\n'), '');
  for (const sec of SECTIONS) {
    const t = QUESTIONS.filter(q => q.sec === sec.id).map(q => describe(s, q.id, files)).filter(Boolean);
    if (t.length) out.push(`## ${sec.name}`, '', t.join('\n'));
  }
  const num = numbers(s); if (num) out.push('## Exact numbers', '', files ? '`GameStyle.luau` has these ready to use. Put it in ReplicatedStorage and read every colour, font and tween from it, so I can change the look in one place.\n' : 'Put these in one ModuleScript called GameStyle in ReplicatedStorage and read every colour, font and tween from it.\n', num);
  out.push('## How to make models', '', MAKE[s.calls.tools] || MAKE['Let the AI choose'], '');
  out.push('## Hard rules', '', (n ? n + '\n' : '') + [
    'Look at what is already in the place first. If something exists that you did not make, ask me before you change, move or delete it.',
    'Every object is anchored, named clearly, grouped in folders and sits properly on the ground.',
    'Make everything original. No copied models, logos or characters from other games.',
    'No default grey Roblox menus, no emoji as icons, and no stream of popups.',
    'This is the first setup of the game, so build the basics well. If you must ask me something, ask only the few things you cannot build without, in one short message.',
    'The game must run well on a mid-range phone: reuse meshes, turn off shadows and collisions on small decoration, and use StreamingEnabled for large maps.'].map(x => '- ' + x).join('\n'), '');
  const step = [
    'Look through the place and all references. Write a short list of what you will build, with a size in studs for each thing. A player is about 5 studs tall.',
    'Set the light, sky and colours. Take a screenshot and check it has the same mood as the light and colour pictures.',
    'Make one finished example of each kind of thing: ground piece, tree, building, character, pet or enemy, item, button. Each is your own design. Check that it matches the style I picked and looks better made than the reference, and fix it before you make more.',
    'Lay out the whole map with plain blocks. Walk it as a player. Check distances, sight lines and that the next goal is visible.',
    'Replace the blocks with the finished pieces. Add the centrepiece, gates and shops, then smaller things, then plants.',
    'Build the characters, creatures and items, with idle and movement animation.',
    'Build every menu and the play screen. Open each one at phone, tablet and desktop size.',
    'Add effects, movement, music and sounds.',
    'Go through the final check, fix what fails, and check again.'];
  out.push(s.shot === 'sample' ? '## Work in this order\n\nFirst do steps 1 to 3, build one small corner of the map with one menu, and stop. Show me screenshots and wait for my yes. Then finish the rest without stopping.' : '## Work in this order\n\nDo all of it in one go. Do not stop to ask about style, because the answers are here. Only stop if something is broken or would change work that is not yours.', '', step.map((x, i) => `${i + 1}. ${x}`).join('\n'), '');
  if (top >= 4) out.push('### Because I picked high quality levels', '', '- Spend the most effort on what players see first: the view from spawn, the centrepiece, the rarest creature or item, and the main menu.\n- Do not add detail by scattering small parts. Improve the big shape first, then medium shapes, then small ones.\n- Keep contrast between common and rare. If everything is insane, nothing feels special.\n- Make a lighter version of heavy effects for phones, and a setting to reduce effects.', '');
  out.push('## Leave these ready for gameplay', '', [
    'Folders in Workspace: Map, Spawns, Zones (one part for each zone), Shops, Gates, Decoration.',
    'CollectionService tags on everything the player can use: Shop, Gate, Pickup, Enemy, SpawnPoint. Put prices and names in attributes.',
    'A client module Effects with Effects.play(name, position), and Sounds with Sounds.play(name).',
    'A client module Menus with Menus.open(name), Menus.close() and Menus.setCurrency(name, amount), filled with example data for now.',
    'Templates of every pet, enemy, item and egg in ReplicatedStorage.Assets, each with a PrimaryPart and a Rarity attribute.',
    'No real gameplay, saving or purchases yet. Only connect what is needed to show the look, and list what I should build next.'].map(x => '- ' + x).join('\n'), '');
  out.push('## Current Roblox features to use', '', [
    'Lighting.LightingStyle and PrioritizeLightingQuality instead of the old Technology setting.',
    'Input Action System for controls, and UserInputService.PreferredInput to change prompts for touch, controller and keyboard.',
    'AudioPlayer, AudioEmitter and Wire instead of old Sound objects.',
    'Game rules, prices and rewards are decided on the server. The client only shows them.',
    'If players can buy random items, check PolicyService and show the odds.',
    'Look up the current Roblox documentation if you are not sure an API still exists.'].map(x => '- ' + x).join('\n'), '');
  out.push('## Final check', '', 'Take screenshots from spawn, from each zone, from above, close to one of each creature and item, and of every menu. Compare style and quality with the pictures and answer honestly:', '', [
    'Would someone say the style matches my picks, while the designs are clearly this game’s own?', 'Is the quality level what I picked, not lower?', 'Does everything look clearly better made than my basic reference pictures, menus included?', 'Do all things look like they belong in one game?', 'Is every path, door and spawn clear?', 'Does nothing float, sink, flicker or overlap?', 'Are faces correct from the front?', 'Can every text be read on a phone?', 'Are there no errors in the output?'].map(x => '- [ ] ' + x).join('\n'), '', 'Fix every no. Then show me the screenshots, tell me what is finished, what is not, and what I should build first for the gameplay.');
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

function shortPrompt(s) {
  const L = [`Build the visual style of my Roblox game “${gameName(s)}”. ${s.idea.trim()}`.trim(), ''];
  for (const q of QUESTIONS) {
    if (gone(s, q.id)) { L.push(`${q.label}: none, do not add.`); continue; }
    const p = picks(s, q.id), note = (s.notes[q.id] || '').trim(), no = (s.no[q.id] || []).map(id => opt(q.id, id)[1].toLowerCase());
    if (p.length)     L.push(q.ladder ? `${q.label}: level ${level(s, q.id)} of 5, ${p[0][1].toLowerCase()}.` : `${q.label}: ${p.map((o, i) => (i ? 'also ' : '') + o[1].toLowerCase()).join(', ')}. ${p[0][3].split('. ')[0].replace(/\.$/, '')}.`);
    if (no.length) L.push(`${q.label}, not: ${no.join(', ')}.`);
    if (note) L.push(`${q.label}, my note: ${note}`);
  }
  const P = lead(s, 'palette'); if (P) { const c = COLORS[P[0]].split(' '); L.push(`Colour codes: ${COLORS.keys.map((k, i) => k.toLowerCase() + ' ' + c[i]).join(', ')}.`); }
  const n = nevers(s); if (n) L.push('', 'Never:', n);
  L.push('', 'Follow these exactly. If I attach pictures, they are very basic references for my style and preferences only: design everything yourself, do not copy what is in them or how it is laid out, and make it clearly better than they are. Ask before changing anything that already exists. Take screenshots, compare them with this list, and fix what does not match.');
  return L.join('\n');
}

/* One ready prompt for each kind of model */
function modelPrompts(s) {
  const art = lead(s, 'art'), P = lead(s, 'palette'), sur = lead(s, 'surface'), c = P && COLORS[P[0]].split(' '), out = [];
  const look = [art && `Overall look: ${art[1]}. ${art[3]}`, sur && `Surface: ${sur[1].toLowerCase()}.`, c && `Colours: ${[2, 7, 9, 11, 12, 13].map(i => c[i]).join(', ')}.`].filter(Boolean).join(' ');
  const one = (title, what, sq, qq, n) => {
    if (gone(s, sq)) return; const p = picks(s, sq), v = qq && lead(s, qq); if (!p.length && !v) return;
    (p.length ? p.slice(0, n || 1) : [null]).forEach((o, i) => out.push(`## ${title}${p.length > 1 && n > 1 ? ` ${i + 1}: ${o[1]}` : ''}`, `${what} ${o ? `Style: ${o[1]}. ${o[3]}` : ''} ${v ? `Detail: ${v[3]}` : ''} ${look} One single object, whole and centred, facing forward, no text, no background scenery. Clean shapes that read from far away. Game ready for Roblox, one connected model under 10,000 triangles.`.replace(/ +/g, ' '), ''));
  };
  one('Pet or creature', '[Name the animal] as a game pet, standing on four legs, friendly.', 'pets', 'petq', 5);
  one('Enemy', '[Name the enemy] as a game enemy, standing, arms away from the body.', 'enemies', 'enemyq', 5);
  one('Character', '[Name the character], standing in a T pose, arms straight out.', 'people', 'personq', 1);
  one('Weapon or item', '[Name the item], upright, handle at the bottom.', 'weapons', 'weaponq', 5);
  one('Building', '[Name the building], door at the front.', 'houses', 'houseq', 2);
  one('Tree', 'A tree.', 'trees', '', 2); one('Egg', 'An egg to hatch.', 'eggs', '', 5); one('Shop', 'A small shop that sells [what it sells].', 'shops', '', 1); one('Gate', 'A gate between two zones, open in the middle.', 'gates', '', 1); one('Centrepiece', 'A landmark for the middle of the map.', 'landmark', '', 1);
  return out.length ? 'Use one block at a time. Replace the words in [brackets].\n\n' + out.join('\n') : 'Answer the questions about pets, characters, buildings or items to get model prompts here.';
}

function picturePrompts(s) {
  const I = lead(s, 'icons'), G = lead(s, 'logo'), P = lead(s, 'palette'), art = lead(s, 'art'), L = lead(s, 'light'), T = lead(s, 'theme'), M = lead(s, 'mapq'), c = P && COLORS[P[0]].split(' '), out = [];
  const col = c ? ` Main colours ${c[2]}, ${c[11]}, ${c[12]}.` : '';
  if (I) out.push('## Menu icon', `A single game icon of [name the item], centred, filling 85 percent of a square. ${I[3]}${col} Transparent background, no text, readable at 48 pixels.`, '');
  if (G) out.push('## Game logo', `Game logo with the words “${gameName(s)}”. ${G[3]}${col} Transparent background, spelled exactly like that.`, '');
  if (art) out.push('## Game picture for the Roblox page', `Wide 16:9 picture for a Roblox game called “${gameName(s)}”. ${s.idea.trim()} ${art[3]} ${T ? `Place: ${T[3]}` : ''} ${L ? `Light: ${L[3]}` : ''} ${M ? `Level of detail: ${M[1].toLowerCase()}.` : ''}${col} One clear action in the middle, big readable shapes, no small text, no other games' characters.`.replace(/ +/g, ' '), '');
  return out.join('\n') || 'Answer the questions about icons, logo and art style to get picture prompts here.';
}

function luau(s) {
  const P = lead(s, 'palette') || byId.palette.opts[1], L = lead(s, 'light') || byId.light.opts[0], M = lead(s, 'motion') || byId.motion.opts[0], F = lead(s, 'lettering') || byId.lettering.opts[2], v = LIGHTS[L[0]], t = TWEENS[M[0]], hex = h => `Color3.fromHex("${h}")`, key = k => k.replace(/ (.)/g, (m, a) => a.toUpperCase());
  const pal = o => COLORS[o[0]].split(' ').map((h, i) => `\t\t${key(COLORS.keys[i])} = ${hex(h)},`).join('\n'), second = picks(s, 'palette')[1];
  const lv = Object.keys(PAIRS).filter(q => level(s, q)).map(q => `\t${{ mapq: 'Map', houseq: 'Buildings', personq: 'Characters', petq: 'Pets', enemyq: 'Enemies', weaponq: 'Items', vfxq: 'Effects', uiq: 'Menus' }[q]} = ${level(s, q)},`).join('\n');
  return `--!strict
-- GameStyle: the colours, light, font and movement I picked. Put this ModuleScript in ReplicatedStorage.
-- Use it everywhere, so the whole look can be changed here.
local Lighting = game:GetService("Lighting")

local GameStyle = {}

GameStyle.Colors = {
\tMain = { -- ${P[1]}
${pal(P)}
\t},
${second ? `\tSecond = { -- ${second[1]}\n${pal(second)}\n\t},\n` : ''}}

GameStyle.Font = Enum.Font.${FONTS[F[0]]} -- ${F[1]}

-- Movement: ${M[1]}
GameStyle.Tween = TweenInfo.new(${t[2]}, Enum.EasingStyle.${t[0]}, Enum.EasingDirection.${t[1]})

-- Quality levels from 1 (simple) to 5 (insane)
GameStyle.Quality = {
${lv}
}

local function effect(className: string, properties: { [string]: any })
\tlocal name = "GameStyle" .. className
\tlocal old = Lighting:FindFirstChild(name)
\tif old then
\t\told:Destroy()
\tend
\tlocal new = Instance.new(className :: any) :: any
\tnew.Name = name
\tfor property, value in properties do
\t\tnew[property] = value
\tend
\tnew.Parent = Lighting
end

-- Light: ${L[1]}. Run this once from the Studio command bar, or from a server script.
function GameStyle.applyLighting()
\tLighting.ClockTime = ${v[0]}
\tLighting.Brightness = ${v[1]}
\tLighting.ExposureCompensation = ${v[2]}
\tLighting.Ambient = ${hex(v[3])}
\tLighting.OutdoorAmbient = ${hex(v[4])}
\tLighting.ColorShift_Top = ${hex(v[5])}
\tLighting.GlobalShadows = true
\teffect("Atmosphere", { Density = ${v[6][0]}, Haze = ${v[6][1]}, Color = ${hex(v[6][2])}, Decay = ${hex(v[6][3])} })
\teffect("ColorCorrectionEffect", { Contrast = ${v[7][0]}, Saturation = ${v[7][1]}, TintColor = ${hex(v[7][2])} })
\teffect("BloomEffect", { Intensity = ${v[8][0]}, Size = ${v[8][1]}, Threshold = ${v[8][2]} })
end

return GameStyle
`;
}
