'use strict';
/* Every question and option.
   Option: [id, name, what you see, instructions for the AI]. The picture is img/<question>/<id>.webp
   core: also asked in the quick quiz. max: how many can be picked.
   ladder: a quality question with five steps from simple to insane.
   scale: the options run from simple to insane.
   mix: how the AI should combine more than one pick. */
const SECTIONS = [
  { id: 'game', name: 'The game' }, { id: 'world', name: 'The world' }, { id: 'cast', name: 'Characters and items' },
  { id: 'feel', name: 'Effects and movement' }, { id: 'screen', name: 'Menus and screen' }, { id: 'rules', name: 'Sound and rules' }
];

const QUESTIONS = [
{ id: 'game', sec: 'game', core: 1, max: 5, label: 'Game type', q: 'What kind of game is it?', hint: 'Pick a few if you are mixing types. Your first pick is the main one.', opts: [
  ['simulator', 'Pet collector', 'Collect, hatch, upgrade', 'Collecting simulator. Core loop: earn currency from a simple repeated action, spend it on eggs, pets or multipliers, unlock the next zone. Pets follow the player and boost earnings. Show the next goal at all times.'],
  ['tycoon', 'Tycoon', 'Own a plot and build it up', 'Tycoon. Each player owns a plot. Droppers or machines make items, a conveyor carries them to a collector, and button pads on the floor buy the next piece. Every purchase must visibly change the plot.'],
  ['sim', 'Simulator', 'Train, get stronger, unlock zones', 'Classic Roblox training simulator. A repeated action (click, lift, swing) raises one power stat, stronger pads and gear multiply the gain, and power opens gates to new zones with tougher targets. Pets or auras boost the multiplier, rebirths reset for a permanent boost.'],
  ['incremental', 'Incremental', 'Numbers go up, upgrades, rebirths', 'Incremental game. A few big numbers climb faster and faster: buy upgrades, unlock automation, then prestige or rebirth for permanent multipliers. Show the next upgrade and its price at all times, shorten large numbers (1.2K, 3.4M), and make every purchase visibly change something.'],
  ['obby', 'Obby', 'Jump through obstacles', 'Obstacle course. Short readable jumps, a checkpoint every 20 to 40 seconds of play, one new hazard idea per stage, instant respawn. Hazards share one danger colour so they are never confused with safe platforms.'],
  ['rpg', 'Adventure RPG', 'Quests, loot and bosses', 'Adventure RPG. Explore zones, fight enemies with clear wind-up attacks, earn loot and levels, finish quests, beat a boss at the end of each zone. Landmarks guide the player instead of arrows.'],
  ['battle', 'Fighting', 'Player against player combat', 'Player versus player combat. Server-checked hits, a basic combo, block, dash and three to four abilities per character. Every ability needs a wind-up, an impact and a recovery the opponent can read.'],
  ['defense', 'Tower defense', 'Place towers, stop waves', 'Tower defense. Enemies follow a fixed visible path in waves. Towers have clear roles, visible range circles and three or more upgrade looks. Always show wave number, base health and next wave.'],
  ['horror', 'Horror', 'Dark, tense and scary', 'Horror. Tension comes from limited light, sound and what is not shown. Tight sight lines, small safe rooms, one main threat with learnable rules. Do not lean on repeated jump scares.'],
  ['survival', 'Survival', 'Gather, craft, last the night', 'Survival. Gather, craft, build shelter, survive a day and night cycle. Days are for exploring, nights are for defending. Keep crafting to a small set of materials with many uses.'],
  ['roleplay', 'Town life', 'Houses, jobs, cars, friends', 'Town roleplay. Houses, jobs, vehicles and hangout spots with no fail state. Nearly everything can be used: doors, seats, taps, beds. Focus on social tools, emotes and customisation.'],
  ['racing', 'Racing', 'Fast laps and rivals', 'Racing. Tight responsive steering, drift or boost, visible racing line, rubber-band only lightly. Track edges stay readable at top speed. Races last 60 to 120 seconds with instant restart.'],
  ['party', 'Party rounds', 'Quick minigames, last one wins', 'Round-based party game. Lobby, 60 to 90 second minigame, results, repeat. Rules must be understood in one sentence. Eliminated players get something to do or watch.']]},

{ id: 'layout', sec: 'game', core: 1, max: 5, label: 'Map layout', q: 'How should the map be laid out?', hint: 'Look at where the blue spawn pad is and how you get around.', opts: [
  ['hub', 'Hub with zones around it', 'One centre, areas branch off', 'Central hub with spawn, shops and leaderboards. Zones branch off like spokes with a clear gate for each. Every zone entrance is visible from spawn.'],
  ['road', 'One road, zone after zone', 'Unlock each area in order', 'Linear chain of zones joined end to end by gates that show their price. Each zone changes ground colour, trees and lighting so progress is obvious. Never hide the next gate.'],
  ['tee', 'T-shaped: plots and road', '6 plots on top, zones down the middle', 'T-shaped map like classic launch and pet games. The top bar of the T is the lobby with six player plots in a row (three each side), spawn sits where the bar meets the stem, and the long stem is one road of zones, zone after zone, each behind a gate that shows its price.'],
  ['center', 'Start in the middle', 'Spawn in the centre, spread outward', 'Everyone spawns in the exact centre of the map. Zones surround it in rings that get harder and more valuable the further out you walk. Straight paths run from the centre outward and shops sit close to spawn.'],
  ['plots', 'Everyone gets a plot', 'Player bases around a middle', 'Ring of equal player plots around a shared middle. Every plot faces the centre, same size and same distance, with a name sign and its own colour.'],
  ['open', 'Open world', 'Go anywhere, find things', 'Open world. Freely explorable land with hills, water, forest and settlements. A tall landmark is visible from everywhere. Place something worth finding every 10 to 15 seconds of walking.'],
  ['islands', 'Islands', 'Separate places to travel to', 'Separate islands with water or sky between them, each with its own theme and silhouette. Travel by boat, bridge or teleport. The next island is always visible in the distance.'],
  ['arena', 'Arena', 'One tight fighting space', 'Single compact arena, symmetrical so no side is favoured. Cover at mid distance, a clear edge, spectator space outside. Any point reachable within about 6 seconds.'],
  ['lanes', 'Lanes and two bases', 'Two teams push at each other', 'Two mirrored bases joined by two or three lanes with cover between them. Team colours mark each side. Lanes connect in the middle for flanking.'],
  ['tower', 'Tower to climb', 'Everything goes up', 'Vertical map. Players climb a tower or mountain by a path that wraps around it. Each floor has its own colour. The top is visible from the bottom.'],
  ['maze', 'Maze and corridors', 'Tight paths, hidden turns', 'Corridors and rooms with short sight lines. Use lights or unique props at junctions so players can learn the way. Paths at least 8 studs wide so the camera does not clip.'],
  ['city', 'City blocks', 'Streets on a grid', 'City grid with roads, pavements and blocks of buildings. A park or plaza breaks up the middle. Roads wide enough for two cars and a walking lane on both sides.'],
  ['stack', 'Stacked worlds', 'Zones on top of each other', 'Zones stacked vertically as separate floating worlds, each above the last and offset so all of them are visible from below. Players rise by launch pad, lift or stairs. Looking up always shows the next goal.']]},

{ id: 'camera', sec: 'game', max: 5, label: 'Camera', q: 'How does the player see the game?', hint: 'Same village and same hero, eight cameras.', opts: [
  ['third', 'Behind the player', 'Normal Roblox camera', 'Default Roblox third-person follow camera. Keep zoom limits 8 to 40 studs and make ceilings high enough that it never clips.'],
  ['shoulder', 'Over the shoulder', 'Close and to the side', 'Over-the-shoulder camera, offset about 2 studs right and 1 up through Humanoid.CameraOffset or a custom camera, mouse locked to centre. Good for aiming.'],
  ['first', 'First person', 'Through their eyes', 'First-person camera (CameraMode LockFirstPerson). Show hands and the held item with a view model. Detail props at eye level.'],
  ['topdown', 'From above', 'Looking straight down', 'Scripted top-down camera, 40 to 60 studs up, following the player. Roofs hide or fade when the player goes inside. Characters need clear colours from above.'],
  ['iso', 'Tilted from above', 'Angled, board-game look', 'Scripted isometric-style camera at a fixed 45 degree turn and 35 to 45 degree tilt. Use an orthographic camera or a narrow field of view. Fade anything between the camera and the player.'],
  ['side', 'From the side', 'Classic platformer', 'Side-scrolling camera locked to one axis. Lock the character to that plane too. Background layers sit further back and paler than the play layer.'],
  ['cinematic', 'Low and dramatic', 'Fixed film-like angles', 'Fixed cinematic camera angles per area that cut or glide between positions. Low angles make things feel big. Keep movement controls relative to the camera.'],
  ['overview', 'High overview', 'Manage everything at once', 'High free-moving camera for building or managing. Drag to pan, scroll to zoom, tap to select. Selected things get a highlight.']]},

{ id: 'mapq', sec: 'world', core: 1, max: 1, ladder: 1, label: 'Map quality', q: 'How high quality should the map be?', hint: 'Style comes next. This is only about how much work goes into it.', opts: [
  ['light', 'Simple and clean', 'Neat shapes, open space', 'Level 1 of 5, simple and clean. Few shapes, one clear landmark, no small detail. Every object is 1 to 6 pieces. It must look deliberate: tidy edges, even spacing, good colours.'],
  ['medium', 'Nice', 'A finished little world', 'Level 2 of 5, nice. Props have a second and third shape for depth (roof trim, window frames, tree roots). Height changes, path edges, grouped plants. 5 to 15 pieces for each prop.'],
  ['detailed', 'Detailed', 'Lots of care in every corner', 'Level 3 of 5, detailed. Buildings have beams, shingles, lamps and signs. Paths have stones, water has banks, ground has two or three plant sizes. Small story props near each building. 15 to 60 pieces or a proper mesh for each main prop.'],
  ['epic', 'Epic', 'Castle, cliffs, waterfalls', 'Level 4 of 5, epic. Strong height differences, waterfalls, a huge landmark seen from everywhere, layered foreground, middle and background. Custom meshes for all main props, moving water, flags and lights, particles in the air.'],
  ['insane', 'Insane', 'Floating worlds and magic', 'Level 5 of 5, insane. A showpiece: several floating worlds, giant landmark, magic rings, light beams, glowing crystals, animated scenery everywhere. Custom modelled meshes throughout, several levels of detail, vistas composed like a poster from every spawn point. Protect the frame rate with StreamingEnabled, instanced meshes and SLIM or level of detail.']]},

{ id: 'terrain', sec: 'world', core: 1, max: 5, label: 'How the map is built', q: 'What should the map be built out of?', hint: 'The same hill, path and river, made twelve ways.', mix: 'Build the main ground from the first pick. Use the second pick for one special zone, not mixed into the same ground.', opts: [
  ['plate', 'Flat blocks', 'Simple flat steps', 'Flat plain parts. Hills are two or three stacked blocks. No Terrain. Very readable.'],
  ['studs', 'Studs', 'Stepped with studs', 'Stepped blocks with studs on top on a fixed stud grid, like a baseplate sculpture. Studs always face up and are never stretched. No Terrain.'],
  ['voxel', 'Cubes', 'Small cube terraces', 'Small cube terraces, one step high at a time so players can walk up. One cube size everywhere. Merge flat runs into larger parts for speed.'],
  ['round', 'Round discs', 'Stacked circles', 'Ground made from overlapping round discs of different size and height, like stepping stones. Every edge is a clean curve. Hills are smaller discs stacked on larger ones.'],
  ['layers', 'Paper layers', 'Sliced like a contour map', 'Thin even slices stacked like a paper contour map, each slice one tone lighter toward the top. Equal slice height everywhere. Add hidden ramps so players walk up smoothly.'],
  ['facet', 'Low poly', 'Flat triangle slopes', 'Faceted ground mesh with large visible triangles and slight tone changes per triangle. Use mesh ground with accurate collision, not Terrain.'],
  ['smooth', 'Smooth hills', 'Rolling and soft', 'Gentle rolling hills with smooth slopes a player can always walk up. Smooth meshes, or Roblox Terrain with plain recoloured materials and decoration grass off.'],
  ['cliff', 'Grass-topped cliffs', 'Grass lip over dirt', 'Layered plateaus: rounded grass cap that overhangs slightly, straight dirt or rock wall below, clear height levels joined by ramps or stairs.'],
  ['painted', 'Painted hills', 'Brushed grass colour', 'Smooth hills with a hand-painted colour texture: brush variation in the grass, soft blend where path meets grass, darker at the base.'],
  ['floating', 'Floating islands', 'Chunks in the sky', 'Separate floating chunks with a flat grass top and a rough tapering underside, joined by bridges. Falling returns players quickly.'],
  ['real', 'Realistic ground', 'Real grass, rock and mud', 'Realistic Roblox Terrain with blended materials, decoration grass on, eroded river banks, rocks where slopes are steep, natural uneven paths.'],
  ['insane', 'Shattered crystal land', 'Broken, glowing, floating', 'Land broken into floating shards with glowing cracks and crystal undersides, water that pours into the void, energy bridges between pieces. Walkable tops stay flat and clear.']]},

{ id: 'art', sec: 'world', core: 1, max: 5, label: 'Overall art style', q: 'Which overall look do you want?', hint: 'The biggest choice of all. It is the same corner of a village in twelve art styles.', mix: 'The first pick decides shapes, edges and materials for everything. Borrow only small touches from the others.', opts: [
  ['studs', 'Classic studs', 'Old-school blocks with studs', 'Classic Roblox look. Plain rectangular parts with visible studs on top surfaces, square corners, flat bright colours, trees and props made of a few blocks. Use stud textures or a stud MaterialVariant on Plastic. No smooth meshes, no gradients.'],
  ['smooth', 'Smooth simulator', 'Rounded, clean, bright', 'Clean modern simulator look. SmoothPlastic, rounded and bevelled edges on everything, simple chunky shapes, bright solid colours, no textures. Each object is 3 to 15 pieces and readable from far away.'],
  ['lowpoly', 'Low poly', 'Flat facets, soft colours', 'Low-poly look. Meshes with large flat triangular facets, hard shading, no smoothing and no textures. Neighbouring facets differ slightly in tone. Slightly irregular shapes, never perfect spheres or cubes.'],
  ['voxel', 'Voxel cubes', 'Everything made of tiny cubes', 'Voxel look. Everything is built on one cube grid with one cube size for the whole game. Slight tone changes from cube to cube. No slopes, no curves, no rotated blocks.'],
  ['ink', 'Cartoon outline', 'Bold black lines, two-tone shade', 'Cel-shaded cartoon. Thick dark outline around every object (inverted-hull mesh or Highlight on key objects), flat colour with one hard shadow tone, exaggerated chunky shapes.'],
  ['clay', 'Clay', 'Handmade, soft, squishy', 'Clay stop-motion look. Soft lumpy shapes with rounded edges, slight unevenness, faint fingerprints in the normal map, matte surface with a soft sheen, slightly muted warm colours.'],
  ['painted', 'Hand painted', 'Brushed colour, fantasy feel', 'Hand-painted stylised look. Textures with visible brush variation, darker cooler tone toward the bottom, lighter warm edge highlights painted on corners. Chunky slightly crooked shapes. No photo textures.'],
  ['plush', 'Plush and fuzzy', 'Soft toys and felt', 'Plush toy look. Rounded stuffed shapes, fabric or short-fur texture, visible seams and stitches, button details. Nothing sharp or shiny apart from eyes.'],
  ['neon', 'Neon wireframe', 'Glowing edges in the dark', 'Neon look. Near-black surfaces with thin glowing edges in two or three neon colours, dark background, bloom. Use Neon material only on edges and signs so shapes stay readable.'],
  ['retro', 'Retro 3D', 'Crunchy old console look', 'Late-1990s console look. Very low polygon counts, small blocky low-resolution textures with no filtering look, slight colour banding, short draw distance hidden by fog.'],
  ['wood', 'Wooden toys', 'Carved and varnished', 'Wooden toy look. Everything reads as carved painted wood: visible grain, rounded sanded edges, warm base tone showing through the paint, simple peg-like joints.'],
  ['real', 'Realistic', 'Real materials and light', 'Realistic look. PBR materials with roughness and normal maps through MaterialVariant and SurfaceAppearance, real-world proportions and scale, detailed foliage, muted natural colours, wear and dirt where things get used.']]},

{ id: 'theme', sec: 'world', core: 1, max: 5, label: 'Map theme', q: 'Where does it take place?', hint: 'The same kind of zone in fourteen themes. Pick up to five.', mix: 'The first pick is the starting zone and the overall feel. Use the others as later zones.', opts: [
  ['meadow', 'Green meadow', 'Sunny village and fields', 'Sunny grassland village: cottages, round trees, winding path, ponds, fences, flowers.'],
  ['desert', 'Desert', 'Sand, cactus, canyons', 'Desert: warm sand, layered orange rock, cactus, flat-roofed clay houses, an oasis as the landmark.'],
  ['snow', 'Snow', 'Pines and log cabins', 'Snowy land: white ground with blue shadows, snow-capped pines, log cabins with warm windows, frozen pond.'],
  ['candy', 'Candy land', 'Sweets everywhere', 'Candy world: pink frosting ground, lollipop trees, biscuit houses, chocolate river, sprinkles as small detail.'],
  ['jungle', 'Jungle ruins', 'Palms and old temples', 'Jungle: dense greens, palms, vines, mossy stone temple ruins, teal water, light coming through the canopy.'],
  ['sea', 'Under the sea', 'Coral and blue light', 'Underwater: sandy floor, coral as trees, shell and dome buildings, blue-green haze, bubbles, slow swaying plants.'],
  ['sky', 'Sky islands', 'Clouds and blossom', 'Sky world: floating pale islands, clouds below, blossom trees, white and gold buildings, soft light.'],
  ['space', 'Space base', 'Moon, domes, antennas', 'Space base: grey moon ground with craters, dome buildings, antennas with coloured lights, black starry sky, glowing panels.'],
  ['city', 'City', 'Streets and modern buildings', 'Modern city: roads, pavements, flat-roofed buildings, street lights, signs, small parks for green.'],
  ['mushroom', 'Glowing mushroom forest', 'Magic night forest', 'Magic night forest: giant red and pink mushrooms as trees, glowing pools and flowers, dome houses with lit windows, blue-purple light.'],
  ['haunt', 'Haunted', 'Graveyard and crooked houses', 'Haunted land: dull grey-green ground, bare twisted trees, tall crooked houses with lit windows, gravestones, sickly green glow, low fog.'],
  ['lava', 'Volcano', 'Black rock and lava', 'Volcanic land: black and dark purple rock, rivers of glowing lava as the main light, burnt trees, embers in the air.'],
  ['crystal', 'Crystal cave', 'Giant glowing gems', 'Crystal cavern: dark blue-violet rock, giant glowing gem clusters as the main light, still reflective water, small huts lit from inside.'],
  ['rift', 'Broken galaxy', 'Shattered land in space', 'Shattered world in deep space: broken land chunks held by glowing cracks, nebula sky, floating ruins, energy bridges between the pieces.']]},

{ id: 'palette', sec: 'world', core: 1, max: 5, label: 'Colours', q: 'Which colours feel right?', hint: 'Only the colours change here. The exact colour codes go into your pack.', mix: 'Use the first palette for the world. Use the second only for one zone or for menus.', opts: [
  ['arcade', 'Bright arcade', 'Loud and saturated', 'High-saturation primary colours with strong contrast. Keep one quiet neutral so the eye can rest.'],
  ['calm', 'Bright but calm', 'Colourful, not shouting', 'The middle ground: clearly colourful but about 35 percent less saturated than a typical simulator. Accents are the only fully saturated colours.'],
  ['pastel', 'Pastel', 'Soft and sweet', 'Light, low-contrast pastels. Shadows are tinted lilac or blue, never grey or black.'],
  ['earth', 'Earthy', 'Olive, clay and sand', 'Muted natural earth tones. One warm accent for things the player can use.'],
  ['autumn', 'Autumn', 'Orange leaves, dark red', 'Warm autumn range. Orange and red foliage against golden ground, with blue water as the only cool colour.'],
  ['jungle', 'Deep jungle', 'Rich greens, orange pop', 'Deep saturated greens and teal with orange as the contrast colour for anything important.'],
  ['ice', 'Icy blue', 'White, sky and navy', 'White and blues from pale to navy. Warm colours only for rewards and light sources.'],
  ['sunset', 'Sunset', 'Plum, coral and gold', 'Plum and brown shadows, coral and orange midtones, gold highlights. Avoid pure green.'],
  ['tropical', 'Tropical beach', 'Turquoise, sand and coral', 'Bright tropical range: turquoise water, warm sand, fresh palm green, coral pink and sunny yellow. Sunny and clean, never muddy.'],
  ['candy', 'Candy pop', 'Hot pink, blue and lemon', 'Sweet and loud: hot pink, bubblegum blue, lemon yellow and mint with white to rest the eye. Fully saturated, high energy.'],
  ['royal', 'Royal blue and gold', 'Deep blue, gold and white', 'Rich royal blues with polished gold and clean white. Gold marks rewards, buttons and anything rare.'],
  ['summer', 'Sunny summer', 'Fresh green, sky blue, orange', 'Cheerful summer range: fresh yellow-green grass, clear sky blue, orange and tomato red accents, warm cream. Bright and friendly without glare.'],
  ['retro', 'Retro 70s', 'Mustard, teal, burnt orange', 'Vintage 1970s range: mustard, burnt orange, teal and cream. Slightly faded, never neon.']]},

{ id: 'light', sec: 'world', core: 1, max: 5, label: 'Light and sky', q: 'What should the light feel like?', hint: 'Same village, different sky. Lighting changes a game more than almost anything.', mix: 'Use the first for normal play. Use the second for one zone, an event or night time.', opts: [
  ['noon', 'Clear day', 'Crisp and sunny', 'Clear midday light, crisp but not black shadows, blue sky, light haze far away.'],
  ['golden', 'Golden hour', 'Warm, long shadows', 'Low warm sun, long soft shadows, golden haze in the distance.'],
  ['pink', 'Pink dusk', 'Purple sky, soft glow', 'Dusk with a purple to pink sky, warm lamps starting to show, low contrast.'],
  ['moon', 'Moonlit night', 'Blue night, warm windows', 'Blue moonlight that is still bright enough to play in. Warm windows and lamps mark places to go.'],
  ['neon', 'Neon night', 'Pink and blue glow', 'Very dark sky, coloured pink and blue light from signs, wet reflective ground, bloom.'],
  ['overcast', 'Soft and cloudy', 'Even light, no harsh shadow', 'Even soft light with almost no shadow edges. Colours look true. Relies on model colour for depth.'],
  ['fog', 'Foggy', 'Distance fades away', 'Thick pale fog that hides anything beyond 150 to 250 studs. Silhouettes appear slowly.'],
  ['storm', 'Storm', 'Dark clouds, cold light', 'Dark blue-grey clouds, cold dim light, wind and rain, occasional lightning as a real light flash.'],
  ['dream', 'Dreamy', 'Bright, airy, soft bloom', 'Bright airy light, pastel sky from blue to pink, soft bloom on highlights, very light shadows.'],
  ['toxic', 'Eerie green', 'Sick glow, creepy', 'Dim green-tinted light with fog. Small warm lights feel safe. Keep the path readable.'],
  ['aurora', 'Aurora night', 'Green and violet sky ribbons', 'Clear dark night with green and violet aurora ribbons across the sky, cool light on the ground, warm lamps for contrast.'],
  ['eclipse', 'Eclipse', 'Black sun, red sky', 'Total eclipse: black sun with a white ring, deep red sky, low red light, long shadows. Keep players and paths readable with warm lamps.']]},

{ id: 'busy', sec: 'world', max: 1, scale: 1, label: 'How full the map is', q: 'How much stuff should be on the map?', hint: 'AI often overfills a map. Pick exactly how much you want.', opts: [
  ['empty', 'Nearly empty', 'Only what is needed', 'Nearly empty. Only gameplay objects and one or two landmarks. No decoration for its own sake.'],
  ['light', 'A few things', 'Open, tidy, easy to read', 'Sparse. One tree or prop group per 40 by 40 studs, kept to the edges. Large clear ground. Paths completely free.'],
  ['medium', 'Balanced', 'Some trees, clear paths', 'Balanced. Props in small groups of two or three with open space between. Paths and doorways stay clear by at least 6 studs.'],
  ['rich', 'Full and lively', 'Lots to look at', 'Lively. Most edges and corners have props, two sizes of plants, but the walking routes and main views stay open.'],
  ['packed', 'Packed', 'Detail everywhere', 'Dense detail in every direction. Layer large, medium and small props. Keep one clean walking route and use StreamingEnabled and instancing for speed.']]},

{ id: 'trees', sec: 'world', max: 5, label: 'Trees and plants', q: 'Which tree belongs in your world?', hint: 'Bushes, flowers and rocks will follow the same style.', opts: [
  ['lollipop', 'Round ball tree', 'One ball on a trunk', 'Trunk plus one large smooth ball. Two pieces. Vary size and tone only.'],
  ['cubes', 'Stud block tree', 'Stacked blocks', 'Three stacked studded blocks getting smaller on a square trunk.'],
  ['layered', 'Layered pine', 'Soft stacked skirts', 'Four stacked cone skirts with rounded lips, wide at the bottom, straight thin trunk.'],
  ['lowpoly', 'Low-poly tree', 'Faceted leaf clumps', 'Several faceted leaf clumps in two or three greens on a bent trunk with a visible branch.'],
  ['voxel', 'Voxel tree', 'Cube leaves', 'Irregular canopy of small cubes with tone variation on a cube trunk with roots.'],
  ['puffy', 'Puffy cloud tree', 'Soft lumpy canopy', 'Soft matte canopy of seven to nine overlapping lumps, thick short trunk with rounded roots.'],
  ['ink', 'Outlined cartoon tree', 'Thick line, two greens', 'Large rounded clumps with a thick dark outline and one hard shadow tone. Chunky trunk that flares at the base.'],
  ['painted', 'Painted tree', 'Brushed leaf masses', 'Leaf masses with painted light on top and cool shadow below, lumpy outline, curved trunk with bark strokes.'],
  ['swirly', 'Swirly storybook tree', 'Curls and bends', 'Whimsical curled branches that spiral like ferns, wavy coloured trunk, small floating blossoms.'],
  ['real', 'Realistic tree', 'Individual leaves', 'Realistic tree with leaf-card foliage, bark texture and natural branching. Use level of detail and a few shared meshes.'],
  ['giant', 'Giant world tree', 'One huge magic tree', 'One gigantic landmark tree with huge roots, pink glowing canopy, hanging lights and homes built into the trunk. Ordinary trees nearby are small simple versions of it.']]},

{ id: 'houseq', sec: 'world', core: 0, max: 1, ladder: 1, label: 'Building quality', q: 'How detailed should buildings be?', hint: 'One cottage taken from plain to unbelievable.', opts: [
  ['1', 'Simple', 'Walls, roof, door', 'Level 1 of 5. Walls, roof slab, door and one window. 6 to 12 parts. Clean proportions.'],
  ['2', 'Nice', 'Trim, frames, chimney', 'Level 2 of 5. Add corner posts, window frames, base and chimney. 15 to 40 parts.'],
  ['3', 'Detailed', 'Shingles, beams, flowers', 'Level 3 of 5. Individual shingles, beams, flower boxes, lamp, stepping stones, plants at the base. Visible interior light.'],
  ['4', 'Epic', 'Tower, balcony, garden', 'Level 4 of 5. A place with a story: attached tower, balcony, garden, well, string lights, smoke and moving details. Fully furnished interior if players can enter.'],
  ['5', 'Insane', 'Castle in the sky', 'Level 5 of 5. Landmark architecture: many towers, buttresses, hundreds of windows, floating base, waterfall, glowing gems. Modelled in Blender in reusable pieces, with a simple far version.']]},

{ id: 'houses', sec: 'world', max: 5, label: 'Building style', q: 'How should buildings look?', hint: 'One small house: a door, windows and a roof. How would your game build it?', opts: [
  ['simple', 'Clean and simple', 'Chunky, neat, bright', 'Simple chunky house: plain walls, thick roof slab, corner posts, oversized door and window. No texture.'],
  ['bricks', 'Toy brick house', 'Studded coloured bricks', 'Built from visible studded bricks in primary colours, stepped roof, brick-by-brick pattern in the walls.'],
  ['wonky', 'Wonky cartoon', 'Leaning and squashed', 'Crooked storybook shape: wider at the top, leaning walls, curved roof line, no perfectly straight edges.'],
  ['lowpoly', 'Low-poly house', 'Slightly uneven facets', 'Simple faceted house with slightly uneven corners, flat colours, no small detail.'],
  ['voxel', 'Voxel house', 'Tiny cubes', 'Built on the voxel grid with stepped roof, cube window frames and slight colour noise on walls.'],
  ['ink', 'Outlined cartoon', 'Bold black lines', 'Wonky cartoon house with thick dark outlines around the roof, walls and frames.'],
  ['painted', 'Painted fantasy', 'Brushed and chunky', 'Chunky crooked fantasy house with painted wear, light edges on beams and brush variation on roof and walls.'],
  ['timber', 'Medieval timber', 'Beams, plaster, shingles', 'Timber-framed medieval house: dark beams, plaster infill, individual roof shingles, stone base.'],
  ['modern', 'Modern', 'Flat roofs and glass', 'Modern architecture: stacked boxes, flat overhanging roofs, large glass, white with one dark volume and wood accents.'],
  ['gothic', 'Dark gothic', 'Spires and lit windows', 'Tall gothic building: steep spires, dark stone, narrow glowing windows, small spikes along the roof.']]},

{ id: 'landmark', sec: 'world', max: 5, scale: 1, label: 'Centre of the map', q: 'What stands in the middle of the map?', hint: 'The thing players see first and meet at.', opts: [
  ['spawn', 'Spawn pad', 'Flat and simple', 'Flat round spawn pad with a simple star or logo. Clear space around it.'],
  ['sign', 'Welcome board', 'Tells you what to do', 'Large wooden board with one short goal and a picture. Never more than three lines.'],
  ['fountain', 'Fountain', 'Water and stone', 'Round stone fountain with moving water, steps to sit on and a paved circle around it.'],
  ['statue', 'Golden statue', 'A hero on a base', 'Large golden statue on a stone base. Can show the top player using HumanoidDescription.'],
  ['tree', 'Big tree', 'Lights and benches', 'Big full tree in a round planter with hanging lights and benches around it.'],
  ['clock', 'Clock tower', 'Seen from everywhere', 'Tall clock tower seen from every zone. Its clock can show event time.'],
  ['beacon', 'Crystal beacon', 'Floating gem and light beam', 'Huge floating crystal over a stone ring with pillars, slow spin and a light beam to the sky that can be seen from the whole map.'],
  ['insane', 'Celestial engine', 'Galaxy orb, rings, planets', 'Giant galaxy orb held in turning gold and light rings with orbiting planets, small towers around the base and floating rocks. Rings move at different slow speeds. Reacts to events.']]},

{ id: 'gates', sec: 'world', max: 5, scale: 1, label: 'Zone gates', q: 'How do you get into the next zone?', hint: 'Same grass zone into the same snow zone.', opts: [
  ['pad', 'Coloured pad', 'Step on it and go', 'Flat coloured pad with arrows on the path. No barrier.'],
  ['fence', 'Fence and lock', 'Small wooden gate', 'Low picket fence with a wooden gate and a padlock. The gate swings open when unlocked.'],
  ['arch', 'Wooden arch', 'Price on a hanging sign', 'Wooden arch over the path with a hanging sign that shows the price.'],
  ['stone', 'Stone arch', 'Old stones and vines', 'Old stone arch with vines. Glows softly once unlocked.'],
  ['field', 'Force field', 'Glowing wall with a lock', 'See-through energy wall between two posts with a big floating lock and price. Dissolves when bought.'],
  ['castle', 'Castle gate', 'Towers and big doors', 'Castle gate with two towers, banner and heavy doors that open slowly with dust and sound.'],
  ['portal', 'Magic portal', 'Swirling ring', 'Stone ring with gems and a swirling surface showing the next zone colours. Players step through and arrive with a flash.'],
  ['insane', 'Titan rift', 'Statues, broken ring, galaxy', 'Giant broken ring floating around a galaxy rift, winged guardian statues on both sides, shards orbiting it, stairs of light. When unlocked the ring assembles itself.']]},

{ id: 'shops', sec: 'world', max: 5, scale: 1, label: 'Shops', q: 'What should shops look like?', hint: 'The same shopkeeper sells the same things in every one.', opts: [
  ['pad', 'Pad and seller', 'Stand here to shop', 'Coloured pad, one shopkeeper and a small sign. The menu opens when the player steps on the pad.'],
  ['table', 'Table', 'Things on display', 'Simple table with the real items on display and the shopkeeper behind it.'],
  ['crates', 'Crate stand', 'Boxes as a counter', 'Counter made of wooden crates, a sign on a pole, stacked boxes behind.'],
  ['stall', 'Market stall', 'Striped roof', 'Market stall with a striped cloth roof, wooden counter, hanging sign and baskets of goods.'],
  ['wagon', 'Travelling wagon', 'Wheels and canvas', 'Colourful travelling wagon with a fold-out counter, canvas roof and lantern. Good for a seller that comes and goes.'],
  ['store', 'Real shop front', 'Windows, door, big sign', 'Full shop building with display windows, door, awning, plants and a large sign on the roof.'],
  ['theme', 'Shaped like what it sells', 'An egg shop in an egg', 'The building is a giant version of what it sells: an egg shop inside an egg, a sword shop under a giant sword. Readable from far away without text.'],
  ['neon', 'Neon store', 'Glowing signs at night', 'Dark building with bright outline lights, glowing sign with a picture, lit window display.'],
  ['insane', 'Floating palace shop', 'Domes, gold, giant crystal', 'Floating palace shop with domed roof, towers, gold trim, giant spinning crystal above it, coins orbiting, stairs up to a glowing counter.']]},

{ id: 'surface', sec: 'world', max: 5, label: 'Surfaces', q: 'What should things feel like to touch?', hint: 'Same three shapes, same colour, different material.', mix: 'Use the first on most things. Use the others only for special objects.', opts: [
  ['plastic', 'Smooth plastic', 'Clean, soft shine', 'SmoothPlastic, Reflectance 0. The default for everything.'],
  ['studs', 'Studded plastic', 'Studs on top', 'Plastic with a stud texture on top faces, aligned to a 1 stud grid. Never stretch or rotate the studs.'],
  ['glossy', 'Glossy toy', 'Wet, shiny highlight', 'Glossy toy plastic: SmoothPlastic with small Reflectance (0.05 to 0.12) or a low-roughness SurfaceAppearance.'],
  ['clay', 'Clay', 'Lumpy and matte', 'Matte clay with a soft lumpy normal map and faint prints.'],
  ['wood', 'Wood', 'Warm visible grain', 'Wood or WoodPlanks through a custom MaterialVariant, grain along the longest side.'],
  ['metal', 'Metal', 'Polished with wear', 'Metal with visible reflections and slight wear on edges. Use Metal or a PBR variant, never plain grey plastic.'],
  ['glow', 'Glowing', 'Lights up', 'Neon material for the glowing part plus a PointLight of the same colour. Use only for energy, magic and pickups.'],
  ['glass', 'Glass', 'See-through and shiny', 'Glass material, Transparency 0.4 to 0.6, light tint. Avoid stacking many layers because it sorts badly.'],
  ['fabric', 'Fabric or fur', 'Soft and fuzzy', 'Fabric material or a felt texture, matte, soft rounded shapes.'],
  ['painted', 'Painted', 'Brush marks, light edges', 'Hand-painted colour map with light worn edges and brush variation, no shine.'],
  ['stone', 'Cracked stone', 'Rough and heavy', 'Rough stone with visible cracks or blocks through a MaterialVariant. Chunky broken edges on the shape too.'],
  ['ink', 'Flat cartoon', 'One shadow, black line', 'Flat colour with one hard shadow step and a dark outline.'],
  ['magma', 'Magma', 'Dark crust, glowing cracks', 'Dark rock crust with glowing orange cracks, through a MaterialVariant with an emissive map or thin Neon seams. Add a warm PointLight.'],
  ['galaxy', 'Galaxy', 'Swirling space inside', 'Deep purple and blue nebula texture with stars that scrolls slowly (Texture offset in RunService), as if the object contains space. Only for the rarest things.']]},

{ id: 'personq', sec: 'cast', core: 0, max: 1, ladder: 1, label: 'Character quality', q: 'How detailed should characters be?', hint: 'One adventurer, from basic to legendary.', opts: [
  ['1', 'Simple', 'Blocks and a face', 'Level 1 of 5. Standard block body, flat colours, simple face.'],
  ['2', 'Nice', 'Clothes and boots', 'Level 2 of 5. Modelled hair, scarf, belt and boots as separate simple pieces.'],
  ['3', 'Detailed', 'Gear and bags', 'Level 3 of 5. Backpack, straps, shoulder pads, pouches and a held item. Idle animation with small movements.'],
  ['4', 'Epic', 'Full armour and cape', 'Level 4 of 5. Layered armour with gold trim, helmet plume, shield, cloth cape that moves, custom idle and run animations.'],
  ['5', 'Insane', 'Wings, halo, glow', 'Level 5 of 5. Legendary form: layered wings, halo, glowing gems, detailed armour, ground aura, custom animation set and entrance effect. Keep the silhouette clear.']]},

{ id: 'people', sec: 'cast', core: 1, max: 5, label: 'Character style', q: 'What should characters look like?', hint: 'The same adventurer every time. This covers players, shopkeepers and other people.', opts: [
  ['classic', 'Classic R6', 'Big blocks, simple face', 'Classic R6 proportions: 2x2x1 torso, 1x2x1 arms and legs, rounded head, decal face. Six body parts and simple stiff animation.'],
  ['modern', 'Modern R15 blocky', 'Slimmer, with details', 'R15 blocky proportions with modelled details such as belt, boots, scarf and hair. Bends at elbows and knees.'],
  ['toy', 'Chunky toy', 'Short, wide, rounded', 'Chunky vinyl toy: head about one third of the height, thick short limbs, very rounded edges, glossy plastic.'],
  ['chibi', 'Chibi', 'Huge head, tiny body', 'Chibi: head about half of the total height, large shiny eyes set low, tiny body, small rounded hands with no fingers.'],
  ['bean', 'Bean', 'One blob with legs', 'One-piece bean body with a face area, stubby arms and feet, no neck. Movement is wobbly and physical.'],
  ['noodle', 'Noodle limbs', 'Long bendy arms', 'Rubber-hose cartoon: thin bendy limbs without elbows, big hands and shoes, large round head.'],
  ['anime', 'Anime', 'Tall, spiky hair, sharp', 'Anime proportions: about seven heads tall, slim, spiky layered hair, large eyes, coat tails or cloth that moves, thin outline.'],
  ['lowpoly', 'Low poly', 'Faceted and simple', 'Human proportions with large facets, flat colours, simple face, no small detail.'],
  ['voxel', 'Voxel', 'Built from cubes', 'Built on a cube grid with a pixel face. Limbs rotate at the joints but the cubes never deform.'],
  ['real', 'Semi-realistic', 'Natural proportions', 'Natural human proportions, layered clothing with fabric texture, small eyes, believable hair and motion-captured style animation.']]},

{ id: 'petq', sec: 'cast', core: 1, max: 1, ladder: 1, label: 'Pet and creature quality', q: 'How detailed should pets be?', hint: 'The same fox, with more and more work in it.', opts: [
  ['1', 'Simple', 'A few blocks', 'Level 1 of 5. 8 to 15 blocks, square eyes, flat colours. Charm comes from proportions.'],
  ['2', 'Nice', 'Big eyes, clean shapes', 'Level 2 of 5. 15 to 30 pieces: big shiny eyes, ear and tail tips in a second colour, cheeks, muzzle.'],
  ['3', 'Detailed', 'Collar, fur tufts, markings', 'Level 3 of 5. 30 to 70 pieces: eyebrows, fur tufts, markings, collar or item, clear personality in the face.'],
  ['4', 'Epic', 'Mane, spikes, claws', 'Level 4 of 5. 100 to 200 pieces or a sculpted mesh: layered mane, spikes, claws, glowing eyes, gold trim, idle movement.'],
  ['5', 'Insane', 'Wings, nine tails, halo', 'Level 5 of 5. Mythic form: wings, many tails, halo, glowing platform, orbiting crystals, own trail and entrance effect. Only the rarest pets reach this. Common pets stay two levels lower so rarity is visible.']]},

{ id: 'pets', sec: 'cast', core: 1, max: 5, label: 'Pet and creature style', q: 'Which pet style do you like?', hint: 'One little fox, ten ways. Every pet and friendly creature will follow it.', opts: [
  ['blocky', 'Simple blocks', 'Cube head, square eyes', 'Built from about 15 to 25 plain blocks: large cube head, smaller block body, four stub legs, flat square eyes, small muzzle. Colour blocks carry the markings.'],
  ['bighead', 'Big head simulator', 'Giant head and eyes', 'Head is about 70 percent of the pet, a rounded cube, with large round glossy eyes and white highlights set wide and low. Tiny body and legs. Clean glossy surface.'],
  ['round', 'Round and smooth', 'Soft ball shapes', 'Soft overlapping balls with no visible neck, plump cheeks, small shiny eyes, short legs. No hard edges.'],
  ['lowpoly', 'Low poly', 'Clean flat facets', 'Animal shape simplified into large flat facets, correct species proportions but short legs and larger head.'],
  ['voxel', 'Voxel', 'Tiny cube sculpture', 'Sculpted from one size of small cubes with colour variation. Stepped ears and tail.'],
  ['plush', 'Plush toy', 'Fluffy and huggable', 'Stuffed toy: short fluffy fur texture, seams, rounded body, small button eyes, soft shading.'],
  ['ink', 'Outlined cartoon', 'Big eyes, bold line', 'Cartoon with thick dark outline, very large white eyes with black pupils, two-tone shading, expressive face.'],
  ['armored', 'Detailed beast', 'Layered spikes and trim', 'Detailed boss-like creature built from overlapping wedges: mane, cuffs and tail made of layered directional spikes in three tones, gold trim, glowing eyes, claws. 150 or more pieces. Readable silhouette first, detail second.'],
  ['real', 'Realistic animal', 'Natural body and fur', 'Natural animal anatomy, real proportions, fur texture, small eyes, believable walk cycle.'],
  ['crystal', 'Crystal or magic', 'Glowing gem body', 'Body made of translucent gem facets with an inner glow and a floating gap between body pieces. Small orbiting particles.']]},

{ id: 'eggs', sec: 'cast', max: 5, scale: 1, label: 'Eggs and crates', q: 'Which eggs do you like?', hint: 'Pick up to five. They can become your common, rare and top rarity.', mix: 'Use the picks as rarity steps, from the simplest one as common to the wildest one as the rarest.', opts: [
  ['plain', 'Plain', 'One clean colour', 'Smooth single-colour egg with a soft shine.'],
  ['spots', 'Spotted', 'Simple spots', 'Two-colour egg with large round spots.'],
  ['stripes', 'Zigzag', 'Bold stripes', 'Bold zigzag stripes in three colours.'],
  ['nature', 'Nature', 'Nest, vines, flowers', 'Egg in a nest with vines, leaves and small flowers growing over it.'],
  ['royal', 'Royal', 'Gold bands and gems', 'Rich coloured egg with gold lattice, gem band, small crown and a cushion.'],
  ['scales', 'Dragon', 'Scales and horns', 'Egg covered in overlapping scales with small horns, sitting in a dark nest.'],
  ['crystal', 'Crystal', 'Glowing facets', 'Faceted glowing crystal egg with small crystals growing at the base.'],
  ['magma', 'Magma', 'Cracked and burning', 'Dark cracked egg with lava light inside, embers and scorched stone.'],
  ['insane', 'Celestial', 'Galaxy, wings, rings', 'Galaxy surface, gold trim, wings, turning rings and orbiting planets. For the rarest egg only.']]},

{ id: 'aura', sec: 'cast', max: 5, scale: 1, label: 'Rarity effects', q: 'How should rare things show off?', hint: 'The same fox with different auras. Pick up to five for rising rarity.', mix: 'Use the picks as rarity steps, from the calmest one as rare to the wildest one as the top rarity.', opts: [
  ['none', 'Nothing', 'Just the model', 'No aura. Rarity is shown by the model and its name colour only.'],
  ['rim', 'Coloured outline', 'Thin glowing line', 'Thin outline in the rarity colour, using Highlight sparingly or an outline mesh.'],
  ['sparkle', 'Sparkles', 'A few twinkles', 'A few small four-point sparkles that appear and fade around it.'],
  ['ring', 'Ground ring', 'Glowing circle', 'Glowing ring on the ground with short light bars.'],
  ['petals', 'Petals', 'Swirling leaves', 'Petals or leaves that swirl slowly around it.'],
  ['flame', 'Flames', 'Burning behind it', 'Stylised flames behind and around the feet, solid shapes, warm light.'],
  ['storm', 'Lightning', 'Sparks all around', 'Jagged lightning arcs around the body, short flashes, ring on the ground.'],
  ['orbit', 'Orbiting crystals', 'Gems circle around', 'Crystals that orbit on a thin ring with a second ring on the ground.'],
  ['insane', 'Divine', 'Wings, rings, rainbow fire', 'Wings, halo, several turning rings, rainbow flames, light pillar and sparkles. For the top rarity only, with a lighter version for other players on phones.']]},

{ id: 'enemyq', sec: 'cast', core: 0, max: 1, ladder: 1, label: 'Enemy quality', q: 'How detailed should enemies be?', hint: 'One troll, five levels.', opts: [
  ['1', 'Simple', 'Block monster', 'Level 1 of 5. Block body, square eyes, small horns. Different enemies by colour and size.'],
  ['2', 'Nice', 'Rounder, big eyes', 'Level 2 of 5. Rounded body, modelled hands, horns, belt, expressive face.'],
  ['3', 'Detailed', 'Club, straps, spikes', 'Level 3 of 5. Weapon, straps, shoulder pad, wrist bands, scars. Three clear attack poses.'],
  ['4', 'Epic', 'Armoured brute', 'Level 4 of 5. Dark armour plates, huge horns, glowing core, heavy silhouette, wind-up effects, own music sting.'],
  ['5', 'Insane', 'Burning titan', 'Level 5 of 5. World boss many times player size: fire wings, burning crown, cracked glowing ground, floating rocks, several phases that change its look, arena that reacts. Ordinary enemies stay at level 2 or 3.']]},

{ id: 'enemies', sec: 'cast', max: 5, label: 'Enemy style', q: 'What should enemies look like?', hint: 'One swamp troll, from adorable to terrifying.', opts: [
  ['cute', 'Cute', 'More funny than scary', 'Cute enemy: big head, big shiny eyes, tiny fangs and horns, soft round body. Defeat is a poof, never gore.'],
  ['goofy', 'Goofy', 'Silly and lopsided', 'Comedy monster: mismatched eyes, uneven teeth, floppy arms, lumpy body. Clumsy animation with overshoot.'],
  ['blocky', 'Simple blocks', 'Plain and readable', 'Plain block body with flat face, coloured belly plate, small horns. Enemy types differ by colour, size and one clear feature.'],
  ['voxel', 'Voxel', 'Cube monster', 'Voxel monster on the cube grid with a pixel face. Breaks into cubes when beaten.'],
  ['lowpoly', 'Low poly', 'Faceted and chunky', 'Chunky faceted monster with large hands, one weapon, flat colours.'],
  ['ink', 'Outlined cartoon', 'Bold comic villain', 'Cartoon brute with a thick outline, huge arms, small head, exaggerated wind-up poses.'],
  ['painted', 'Painted fantasy', 'Heavy brute, warm paint', 'Stylised fantasy brute: massive shoulders and forearms, small head set low, painted muscle shapes, glowing eyes, bone and leather gear.'],
  ['boss', 'Armoured boss', 'Horns, plates, glowing core', 'Boss design: two to three times player height, long horns, dark metal plates, one glowing core that shows the weak point, heavy slow attacks with ground markers.'],
  ['real', 'Gritty realistic', 'Rough skin, natural', 'Grounded creature with rough skin texture, natural anatomy, dull colours, worn gear.'],
  ['horror', 'Horror', 'Too tall, too thin', 'Horror creature: unnaturally tall and thin, arms too long, almost black, only small white eyes visible. Moves in stillness and sudden bursts. Rarely seen fully.']]},

{ id: 'weaponq', sec: 'cast', core: 0, max: 1, ladder: 1, label: 'Weapon and item quality', q: 'How detailed should weapons and items be?', hint: 'One sword, from plain to godly.', opts: [
  ['1', 'Simple', 'Plain blocks', 'Level 1 of 5. 4 to 8 parts.'],
  ['2', 'Nice', 'Clean blade, gem', 'Level 2 of 5. Shaped blade, curved guard, wrapped grip, one gem.'],
  ['3', 'Detailed', 'Big shape, strong guard', 'Level 3 of 5. Strong readable shape with bevels, layered guard, large gem, small shine effect.'],
  ['4', 'Epic', 'Runes and gold wings', 'Level 4 of 5. Glowing runes, winged gold guard, two-tone blade, trail when swung.'],
  ['5', 'Insane', 'Galaxy blade, rings', 'Level 5 of 5. Godly: galaxy inside the blade, orbiting rings and shards, massive guard, own swing effect, sound and screen reaction. For the top one or two items only.']]},

{ id: 'weapons', sec: 'cast', max: 5, label: 'Weapon and item style', q: 'How should weapons and items look?', hint: 'The same hero sword. Tools, gear and pickups will follow it.', opts: [
  ['classic', 'Classic blocks', 'Simple square sword', 'A handful of plain blocks: straight blade, square guard, block pommel.'],
  ['toy', 'Oversized toy', 'Huge, fat, rounded', 'Oversized and fat: blade as wide as a torso, big rounded guard, one large gem, glossy.'],
  ['lowpoly', 'Low poly', 'Clean facets', 'Clean simple blade with a faceted bevel, flat colours, small gem.'],
  ['voxel', 'Voxel', 'Cube-built', 'Cube-built with a stepped edge, thick enough to read from the side.'],
  ['ink', 'Outlined cartoon', 'Fat blade, black line', 'Fat cartoon blade with thick outline, one shine shape, chunky guard.'],
  ['painted', 'Painted fantasy', 'Worn edges, warm gold', 'Chunky fantasy weapon with painted edge wear, warm gold fittings and wrapped grip.'],
  ['anime', 'Anime blade', 'Long, slim, glowing edge', 'Very long slim curved blade with a glowing edge line, small guard and energy shards around it.'],
  ['dark', 'Cursed and jagged', 'Black blade, purple core', 'Jagged dark blade with a glowing crack down the middle, horned guard and a slow smoke or ember trail.'],
  ['crystal', 'Crystal', 'See-through gem blade', 'Translucent crystal blade with inner glow, metal guard, light refraction look.'],
  ['real', 'Realistic steel', 'Thin, real proportions', 'Believable steel: thin blade with a fuller, real length and weight, leather grip, light scratches.']]},

{ id: 'vfxq', sec: 'feel', core: 1, max: 1, ladder: 1, label: 'Effects quality', q: 'How big should effects be?', hint: 'These move. The same hit with more and more going on.', opts: [
  ['1', 'Simple', 'A small pop', 'Level 1 of 5. A few squares or dots for 0.2 seconds. No light, no shake.'],
  ['2', 'Nice', 'Ring and stars', 'Level 2 of 5. One ring and a few stars with matching colour and sound.'],
  ['3', 'Detailed', 'Flash, sparks, dust', 'Level 3 of 5. Flash, shockwave, sparks and dust in layers with a short light and a very small camera kick.'],
  ['4', 'Epic', 'Slash, lightning, crystals', 'Level 4 of 5. Layered slash, lightning, crystals from the ground, flying rocks, light pulse and camera kick.'],
  ['5', 'Insane', 'Light pillar, magic circle', 'Level 5 of 5. Full showpiece with ground circle, light pillar, rings, lightning, floating rocks and a final cut. Only on big moments. Normal hits stay at level 2 or 3 so the screen stays readable.']]},

{ id: 'vfx', sec: 'feel', core: 1, max: 5, label: 'Effect style', q: 'Which hit effects feel best?', hint: 'These move. Same training dummy, same hit, different effect.', opts: [
  ['pow', 'Comic burst', 'Pop-art star', 'Flat comic starburst that pops in within 0.1 seconds and shrinks out, with a few small stars. No soft glow.'],
  ['sparkle', 'Magic sparkles', 'Soft rising glitter', 'Many small four-point sparkles in two or three soft colours that rise and twinkle. Gentle, about 1 second.'],
  ['ring', 'Shockwave', 'Rings and debris', 'Fast expanding rings on the ground and at the hit point, plus small chunks of debris. Light camera shake.'],
  ['smoke', 'Cartoon smoke', 'Puffy white clouds', 'Solid puffy smoke balls that burst outward and shrink. No transparent smoke textures.'],
  ['lightning', 'Lightning', 'Jagged bolts', 'Jagged bolts that change shape every few frames, a short light flash and sparks along the ground.'],
  ['fire', 'Fire', 'Stylised flames', 'Stylised flames as solid shapes moving from yellow to orange to red as they rise. Embers after.'],
  ['coins', 'Coins and confetti', 'Rewards fly out', 'Coins and confetti fly up, fall with gravity and get pulled to the player or the counter.'],
  ['slash', 'Clean slashes', 'Sharp energy arcs', 'Thin bright crescent arcs that follow the swing, visible for 0.15 seconds, with speed lines. High contrast.'],
  ['cubes', 'Breaking cubes', 'Bursts into blocks', 'Target bursts into small coloured cubes that shrink as they fly.'],
  ['runes', 'Magic circles', 'Glowing runes on the floor', 'Glowing circle on the floor with rotating symbols and floating crystals. Builds up before the hit.'],
  ['ultimate', 'Ultimate', 'Everything at once', 'Ultimate move: ground circle draws in, light pillar, layered rings, lightning, floating rocks and crystals, final slash. 1.5 to 2 seconds. Keep it for the biggest moment and offer a reduced-effects setting.']]},

{ id: 'motion', sec: 'feel', max: 5, label: 'Movement feel', q: 'How should things move?', hint: 'Same fox, same jump. This also sets how menus, buttons and pickups move.', opts: [
  ['snappy', 'Snappy', 'Fast, then a clean stop', 'Quick start, clean stop, no overshoot. Quad or Quart Out, 0.12 to 0.2 seconds.'],
  ['bouncy', 'Bouncy', 'Settles with a wobble', 'Overshoots and bounces before it settles. Back or Bounce Out, 0.35 to 0.5 seconds.'],
  ['squash', 'Squash and stretch', 'Rubbery cartoon', 'Cartoon squash before a jump, stretch in the air, squash on landing. Change scale while keeping volume.'],
  ['smooth', 'Smooth', 'Even and gentle', 'Gentle start and stop with no bounce. Sine InOut, 0.3 to 0.5 seconds.'],
  ['floaty', 'Floaty', 'Slow and weightless', 'Light and slow with long hang time. Lower gravity feel, Sine InOut, 0.8 seconds or more.'],
  ['heavy', 'Heavy', 'Slow start, hard landing', 'Slow wind-up, low arc, hard landing with dust, camera shake and a short pause.'],
  ['stop', 'Stop motion', 'Moves in steps', 'Animation held on steps at about 8 to 12 poses a second, like stop motion. Camera stays smooth.'],
  ['slide', 'Minimal', 'Just slides over', 'Plain linear or near-linear movement with no extra animation. Fast and quiet.'],
  ['flip', 'Showy flips', 'Spins, trails and stars', 'Showy movement: full flips on jumps, coloured trail, star burst on landing, menus that spin or flip in. Back Out, 0.4 to 0.6 seconds.']]},

{ id: 'reward', sec: 'feel', max: 5, label: 'Reward moment', q: 'How should players get their rewards?', hint: 'This is the moment players come back for.', mix: 'Use the first for the normal reward. Use the others for special or rarer rewards.', opts: [
  ['egg', 'Hatching egg', 'Shake, crack, reveal', 'Egg shakes with growing cracks and light, then bursts open to reveal the creature. Rarer results shake longer and change light colour.'],
  ['chest', 'Treasure chest', 'Lid opens with light', 'Chest lid opens with a beam of light and items rise out one by one.'],
  ['forge', 'Forge', 'Hammer and sparks', 'Hammer strikes heat the item in steps with sparks, and the final strike reveals the result.'],
  ['capsule', 'Capsule machine', 'Turn, drop, pop open', 'Turn the handle, a coloured capsule rolls out and pops open. The capsule colour hints at the rarity.'],
  ['cards', 'Card flip', 'Cards turn over', 'Face-down cards flip one at a time with the best one last. Rare cards glow at the edges before they flip.'],
  ['gift', 'Gift box', 'Box pops, confetti', 'Wrapped box wobbles, the lid flies off and the prize jumps out with confetti.'],
  ['wheel', 'Spinning wheel', 'Slows onto a prize', 'Prize wheel slows down with ticking. Slices match the true odds and the odds are written next to the wheel.'],
  ['slots', 'Matching reels', 'Three in a row', 'Reels stop one by one with a pause before the last. Use for free or earned rolls only, and show the odds. Never frame it as betting.'],
  ['mega', 'Divine reveal', 'Wings, rings, beam of light', 'Full-screen reveal for the rarest result only: world dims, rings spin up, beam of light, creature rises with wings and orbiting gems, name slams in with a sound hit. 4 to 6 seconds, skippable.']]},

{ id: 'uiq', sec: 'screen', core: 1, max: 1, ladder: 1, label: 'Menu quality', q: 'How fancy should menus be?', hint: 'The same shop with the same things in it. Style comes next.', opts: [
  ['1', 'Simple', 'Flat boxes', 'Level 1 of 5. Flat single-colour boxes, plain text, no outline.'],
  ['2', 'Nice', 'Rounded, outlined', 'Level 2 of 5. Rounded corners, outline, bold text with stroke, one colour for each purpose.'],
  ['3', 'Detailed', 'Shading and shadows', 'Level 3 of 5. Gradients, highlight on top edges, drop shadow, coloured icon backgrounds, press and hover animation.'],
  ['4', 'Epic', 'Pop-out icons, patterns', 'Level 4 of 5. Double frame, tilted title badge, patterned background, large icons that break out of their card, light rays, badges, every open and close animated.'],
  ['5', 'Insane', 'Gold, gems, light rays', 'Level 5 of 5. Gold metal frames, gems, moving rays, glowing rarity cards, sparkles, animated shine across buttons. Text still has strong contrast and buttons are still at least 44 pixels on phones.']]},

{ id: 'ui', sec: 'screen', core: 1, max: 5, label: 'Menu style', q: 'Which menu style do you want?', hint: 'The same shop and the same screen in twelve styles.', mix: 'The first pick sets every menu. Borrow one detail from the second.', opts: [
  ['classic', 'Classic simple', 'Plain, bold, easy to read', 'Simple classic Roblox UI. Flat bright panels with small rounded corners, thin dark outline, a coloured title bar, big plain buttons (green buy, red close), white text with black stroke. Minimal decoration and no gradients.'],
  ['slanted', 'Slanted and glossy', 'Dark panel, angled tabs', 'Dark navy panels with a coloured metal-like rim. Title tab, buttons and labels are slanted parallelograms with diagonal shine streaks. Item cards have bright studded or ray backgrounds. Large sticker icons break out of the frame. White rounded text with dark outline. Each menu has its own rim colour.'],
  ['midnight', 'Dark and golden', 'Purple panels, gold buttons', 'Dark purple rounded panels in two tones with a thin lighter edge. Gold gradient main buttons, other buttons in one strong colour each. Clean extra-bold text. Resource counters as small dark pills.'],
  ['bubbly', 'Bubbly', 'Thick white borders', 'Bright bubbly UI. Sky-blue and white panels with very round corners, thick white borders, a coloured shadow under every button, glossy top highlight. Big friendly icons.'],
  ['minimal', 'Clean minimal', 'Small, quiet, modern', 'Minimal modern UI. Small translucent dark panels, thin white text, lots of empty space, one accent colour, no outlines. Shows only what is needed right now.'],
  ['glass', 'Frosted glass', 'See-through and soft', 'Frosted glass panels with a light border and soft shadow, large rounded corners, white text, gentle gradients. Use a semi-transparent panel with a UIStroke because Roblox UI cannot blur what is behind it.'],
  ['anime', 'Anime', 'Sharp, slashed, high contrast', 'Anime fighter UI. Black and white slashed shapes with one hot accent, steep angles, halftone dots, italic heavy text, menus that slide in fast.'],
  ['fantasy', 'Wood and parchment', 'Old adventure book', 'Fantasy UI. Wooden frames with metal corners, parchment inside, carved buttons, dark brown text, wax-seal style markers.'],
  ['scifi', 'Sci-fi hologram', 'Thin glowing lines', 'Sci-fi HUD. Transparent dark blue panels, thin cyan lines, cut corners, small grid and tick marks, wide technical font, scan-line open animation.'],
  ['pixel', 'Pixel retro', 'Chunky pixels', 'Pixel-art UI. Hard square corners, 4 pixel borders, limited colours, pixel font, buttons that shift down when pressed. No smooth gradients or rounded corners.'],
  ['sticker', 'Paper and stickers', 'Cut-out scrapbook', 'Scrapbook UI. Paper cards at small angles, tape, white sticker outlines, marker handwriting, doodled arrows. Buttons look like cut paper.'],
  ['horror', 'Worn and dark', 'Scratched, almost no colour', 'Horror UI. Almost no HUD. Black and dirty grey with scratches, typewriter text, dark red only for danger, slow fades.']]},

{ id: 'lettering', sec: 'screen', max: 5, label: 'Lettering', q: 'Which lettering fits your game?', hint: 'All of these fonts exist in Roblox.', opts: [
  ['fredoka', 'Round and friendly', 'Fredoka One', 'Enum.Font.FredokaOne for titles, buttons and numbers. White with a dark stroke.'],
  ['luckiest', 'Loud cartoon', 'Luckiest Guy', 'Enum.Font.LuckiestGuy for titles and rewards in capitals, thick dark stroke. Use a plainer bold font for long text.'],
  ['builder', 'Clean and bold', 'Builder Sans', 'Enum.Font.BuilderSansExtraBold for titles and BuilderSansMedium for text. Modern and highly readable.'],
  ['bangers', 'Comic book', 'Bangers', 'Enum.Font.Bangers for titles and hit text, slightly rotated. Builder Sans for body text.'],
  ['arcade', 'Pixel arcade', 'Press Start 2P', 'Enum.Font.Arcade at whole-number sizes only. Keep text very short because it is wide.'],
  ['oswald', 'Tall and serious', 'Oswald', 'Enum.Font.Oswald in capitals for titles and scores. Good for shooters, sports and racing.'],
  ['michroma', 'Wide sci-fi', 'Michroma', 'Enum.Font.Michroma for titles and labels with extra letter spacing. Pair with Builder Sans for text.'],
  ['grenze', 'Medieval', 'Grenze Gotisch', 'Enum.Font.GrenzeGotisch for titles and names only. Use a plain serif or sans for text.'],
  ['marker', 'Handwritten', 'Permanent Marker', 'Enum.Font.PermanentMarker for titles and notes. Slight rotation. Plain font for numbers.'],
  ['creepster', 'Spooky', 'Creepster', 'Enum.Font.Creepster for the title and scares only. SpecialElite for notes and text.']]},

{ id: 'logo', sec: 'screen', max: 5, scale: 1, label: 'Game logo', q: 'What should the game title look like?', hint: 'For the logo, the loading screen and signs in the map.', opts: [
  ['plain', 'Plain text', 'Clean white letters', 'Clean bold white text, no effects.'],
  ['outline', 'Outlined', 'Thick dark line', 'Rounded letters in two colours with a thick dark outline.'],
  ['bubble', 'Bubble letters', 'Every letter a colour', 'Puffy 3D letters, each its own colour, white border, slight tilt for each letter.'],
  ['blocks', 'Studded blocks', 'Built from bricks', 'Letters built from studded bricks in primary colours.'],
  ['comic', 'Comic burst', 'Slanted with a burst', 'Slanted comic letters with double outline on a jagged burst.'],
  ['wood', 'Wooden sign', 'Planks and leaves', 'Carved cream letters on wooden planks with leaves.'],
  ['stone', 'Cracked stone', 'Heavy and old', 'Thick cracked stone letters.'],
  ['gold', 'Royal gold', 'Shiny with a crown', 'Polished gold letters with dark red backing, crown and gems.'],
  ['element', 'Ice and fire', 'Frozen top, burning bottom', 'First word glowing ice with icicles, second word burning lava. Change the elements to fit the game.'],
  ['insane', 'Legendary', 'Galaxy letters, wings, sword', 'Galaxy-filled letters with gold frame, wings, sword behind, rings, crystals and sparkles.']]},

{ id: 'icons', sec: 'screen', max: 5, label: 'Icons', q: 'How should icons be drawn?', hint: 'A coin, a gem and a sword in ten finishes.', opts: [
  ['sticker', 'Sticker', 'Dark line, white border', 'Cartoon icons with dark outline, then a white sticker border. Simple shading with one highlight.'],
  ['ink', 'Bold cartoon', 'Thick black outline', 'Thick dark outline, saturated colour, one hard shadow and one shine.'],
  ['glossy', 'Glossy 3D', 'Rendered and shiny', 'Rendered 3D icons, glossy, soft studio light, slight three-quarter angle, transparent background.'],
  ['clay', 'Clay 3D', 'Matte and soft', 'Rendered clay-like 3D icons with soft rounded shapes and matte finish.'],
  ['flat', 'Flat colour', 'Simple shapes, no shading', 'Flat shapes with two or three tones each, no outline and no gradient.'],
  ['line', 'Line icons', 'White with thin lines', 'White icons with even dark line work, same line thickness everywhere.'],
  ['pixel', 'Pixel art', 'Small pixel grid', 'Pixel art on a 24 or 32 pixel grid, limited palette. Export scaled up without smoothing.'],
  ['painted', 'Painted', 'Brushed fantasy', 'Painted icons with brush texture, warm light edges and cool shadow.'],
  ['metal', 'Realistic', 'Real materials', 'Realistic material icons: worn gold, cut gem, steel, dramatic side light.'],
  ['neon', 'Neon', 'Glowing lines', 'Glowing single-colour line icons on dark, no fill.'],
  ['epic', 'Epic gold and rays', 'Gold frames, light rays', 'Showpiece icons: gold trim, cut gems, light rays and sparkles behind the object, strong contrast. Best for shop offers and rare rewards.']]},

{ id: 'hud', sec: 'screen', max: 1, label: 'Screen layout', q: 'How much should be on the screen while playing?', hint: 'Same game, different amount of buttons.', opts: [
  ['clean', 'Almost nothing', 'Only appears when needed', 'Near-empty screen. Show health, money or prompts only when they change, then fade. Everything else lives behind one menu button.'],
  ['corners', 'Tucked in corners', 'Middle stays clear', 'Information in the corners only: money top right, player top left, main action bottom right. Middle 70 percent stays empty.'],
  ['dock', 'Bottom dock', 'Main buttons in a row', 'One row of four to six icon buttons at the bottom centre, money at the top. Everything within thumb reach on phones.'],
  ['left', 'Left button stack', 'Classic simulator side', 'Classic simulator layout: money and two columns of square buttons on the left side, events on the right. Keep to six buttons at most.'],
  ['hotbar', 'Hotbar and bars', 'Items, health and energy', 'Item hotbar at the bottom centre with health and energy bars above it, small map top right, quest text on the right.'],
  ['full', 'Busy and full', 'Lots going on', 'Full simulator screen: money, boosts, quests, offers, side buttons and dock. Still leave the centre clear and avoid overlapping Roblox top-bar buttons.']]},

{ id: 'music', sec: 'rules', max: 5, label: 'Music and sound', q: 'What should it sound like?', hint: 'Press play on each one. These are short sketches so you can hear the mood.', opts: [
  ['chip', 'Chiptune', '8-bit and fast', 'Chiptune: square-wave melody, fast arpeggios, about 150 BPM. Sounds are short 8-bit blips.'],
  ['happy', 'Happy pop', 'Bouncy and bright', 'Upbeat major-key pop with plucks, claps and light bass, about 120 BPM. Sounds are pops, dings and soft clicks.'],
  ['lofi', 'Lo-fi chill', 'Slow and cosy', 'Lo-fi: mellow electric piano chords, soft drums, vinyl noise, about 78 BPM. Sounds are soft and low.'],
  ['epic', 'Epic adventure', 'Big strings and drums', 'Orchestral adventure: strings, brass and big drums, about 95 BPM, building with the action. Sounds are weighty.'],
  ['edm', 'Electronic', 'Hard beat and drops', 'Electronic dance: four-on-the-floor kick, sidechained synth chords, about 128 BPM. Sounds are punchy with risers.'],
  ['phonk', 'Phonk', 'Cowbell and heavy bass', 'Phonk: distorted low bass, cowbell melody, dark mood, about 135 BPM. Sounds are hard and clipped.'],
  ['cozy', 'Acoustic', 'Guitar and warmth', 'Warm acoustic: plucked guitar, soft bells, light percussion, about 96 BPM. Sounds are natural: wood, leaves, water.'],
  ['ambient', 'Ambient', 'Quiet and spacious', 'Slow ambient pads with no clear beat. Lots of room for world sounds such as wind and birds.'],
  ['spooky', 'Spooky', 'Low, eerie, music box', 'Eerie music box over a low drone, long silences, off-key notes. Sounds are close, dry and sudden.'],
  ['funk', 'Funky', 'Slap bass and groove', 'Funk groove: syncopated bass, clean guitar stabs, tight drums, about 108 BPM. Sounds are playful.']]}
];

/* Tap-to-choose questions with no picture */
const CALLS = [
  { id: 'tools', q: 'How will your AI make 3D models?', opts: ['Blender', 'Parts in Roblox Studio', 'AI mesh generator', 'Let the AI choose'] },
  { id: 'device', q: 'Who is it mainly for?', opts: ['Phones first', 'PC first', 'All devices equally', 'PC and console'] },
  { id: 'size', q: 'How big is the first version?', opts: ['One finished zone', 'Three zones', 'A full map'] },
  { id: 'scale', q: 'What size should things be next to the player?', opts: ['Realistic', 'Slightly oversized', 'Huge and exaggerated', 'Tiny world'] }
];

/* Things AI builders often get wrong. Each one becomes a hard rule. */
const NEVERS = [
  ['clutter', 'Random clutter everywhere', 'Do not scatter filler props. Every object needs a reason to be where it is.'],
  ['blockpath', 'Things blocking paths', 'Keep every path, doorway and spawn completely clear, by at least 6 studs. No water, trees or props over a path.'],
  ['float', 'Floating or clipping objects', 'Nothing floats, sinks, flickers or passes through anything else. Held items sit in the hand and never go through an arm or body. Check from the side and up close.'],
  ['faces', 'Creepy or broken faces', 'Check every face from the front at close range. Eyes level, same size, on the surface.'],
  ['uioverlap', 'Messy menus', 'Test menus at phone, tablet and desktop sizes. Nothing overlaps or leaves the screen, and no text is smaller than 14 pixels on a phone.'],
  ['mix', 'Mixed styles from free models', 'Do not insert free models that do not match the style. Rebuild them in style or leave them out.']
];

/* Exact colours. Same numbers the pictures were rendered with. */
const COLORS = {
  keys: 'Sky top,Sky bottom,Ground,Ground dark,Dirt,Path,Water,Leaves,Leaves light,Walls,Trim,Roof,Accent,Stone'.split(','),
  arcade: '#2f9bff #bfe9ff #56d13c #3bb52c #a5622f #ffe08a #22b8ff #2fb53a #5fdc4a #fff3d6 #ff9a3c #ff3b4e #ffd21f #b8c0cc',
  calm: '#8cc4e6 #e3f1f4 #86b86a #6fa259 #8f6a4c #e6d3a3 #62b4d6 #5d9a58 #7bb36a #f2e6cf #a98058 #cf6a50 #f0b84a #a7aaa9',
  pastel: '#bfdcff #ffe6f3 #b8ecc0 #9adfb0 #d9b8a8 #fff2cf #a9e4ff #a3e0c2 #c6efb0 #fff8ef #e8b9d8 #ff9fb8 #ffe08a #dcd6ea',
  earth: '#d6cfb8 #f1e9d6 #9a9a5a #7f824a #6e4b33 #d8bd8c #6f9aa0 #6b7a3f #868f4e #eadcc0 #7d5a3c #a5533a #d99a3c #9c9384',
  autumn: '#f0b27a #ffe9c9 #b9a24a #9d873c #6d4428 #ecd29a #5a9fae #d9622b #f0932f #f5e3c3 #7f4f30 #8f2f2a #ffc244 #9f938a',
  ice: '#a8d2f2 #f2faff #d9eefa #bfe0f3 #7d9dbb #f4fbff #5cc3f0 #6fb4d8 #97d0ea #ffffff #8fb0cc #3d7fc4 #b8f0ff #b3c6d6',
  sunset: '#5a3f8f #ff9f6b #c9785a #ad5f55 #5e3550 #ffd3a0 #7a6fd0 #d1476a #f07a6a #ffe3c8 #8f4a6a #6a2f73 #ffc04d #a98a9f',
  jungle: '#6fb79a #dff0cf #3f9a4a #2f7f45 #5c432a #cdb878 #1fa79a #1f7a43 #4fae4a #e6dcb6 #6f5a34 #d98a2f #ffcf3f #87917a',
  retro: '#f2c879 #fff0d0 #7fa05a #6b8a4c #7a4a34 #f5dfae #3f9c94 #5c8a4a #93ab54 #fbeccb #c9793a #d9522f #f2b134 #b5a28a',
  tropical: '#38c6f4 #d4f4ff #5cc95a #43ad4a #a9713f #ffe6ab #14d3d0 #1fa85c #6fdc6a #fff4dc #f2735a #ff5c7a #ffd23f #cbbfa8',
  candy: '#6fc8ff #ffd9f0 #7be3b0 #5fcf9c #c4738f #fff0a6 #4fdcff #ff62b0 #ff9fd0 #fff7fb #8a5cf6 #ff2e93 #ffe234 #e3c9f2',
  royal: '#2b4fc7 #9fc0ff #3f8f7a #34796a #4a3a5e #efe3c2 #2a7de0 #2f7f8f #4ba3a8 #fbf7ec #c9a227 #1b2f8f #ffcf40 #aab3cc',
  summer: '#4bb4ff #d9f1ff #9bdd3f #7fc431 #a8682f #ffe9a8 #30c2ff #43b02a #8ee04a #fff6e0 #ff8a1f #f2452d #ffcf1a #c9c2b4'
};

/* Roblox Lighting values: clock, brightness, exposure, ambient, outdoor ambient, colour shift,
   atmosphere [density, haze, colour, decay], colour correction [contrast, saturation, tint], bloom [intensity, size, threshold] */
const LIGHTS = {
  noon: [13.5, 2.6, 0, '#6e7480', '#a3adbd', '#fff4dc', [.26, .8, '#cfe4f5', '#8fb4d6'], [.06, .08, '#ffffff'], [.25, 20, 1.6]],
  golden: [17.2, 2.4, .05, '#7a6558', '#b08c74', '#ffb067', [.32, 2.2, '#ffd9a6', '#e8955a'], [.08, .06, '#fff1dd'], [.4, 26, 1.4]],
  pink: [18.1, 1.6, .15, '#6f5f86', '#9a7fb0', '#ff9fb4', [.34, 2, '#f3b6d2', '#8c6cc4'], [.04, .05, '#ffeaf4'], [.45, 28, 1.3]],
  moon: [0, 1.6, .35, '#3b4a78', '#5a6ca6', '#9db8ff', [.3, 1.2, '#4a63a8', '#1a2550'], [.08, 0, '#dfe8ff'], [.5, 26, 1.2]],
  neon: [0, 1, .3, '#3a2a6e', '#4c3a94', '#ff6fe0', [.32, 1.6, '#5a2a96', '#1a0838'], [.14, .15, '#fbeaff'], [.9, 34, 1]],
  overcast: [12, 1.4, .1, '#8b9096', '#b4bac0', '#ffffff', [.34, 2.4, '#cfd6da', '#aab4bb'], [0, -.05, '#ffffff'], [.15, 18, 1.8]],
  fog: [11, 1.3, .1, '#8e979a', '#b4bdbf', '#ffffff', [.62, 3, '#d9e2e3', '#c2ced0'], [-.04, -.12, '#ffffff'], [.2, 24, 1.6]],
  storm: [15.5, .9, .1, '#4a5565', '#66748a', '#b4c6e0', [.46, 2.8, '#5f7085', '#3c4858'], [.06, -.18, '#e8effa'], [.2, 20, 1.6]],
  dream: [10, 2.4, .1, '#a79fc0', '#cfc4e6', '#ffeaf6', [.3, 1.6, '#e4dcff', '#ffd3ea'], [-.03, .06, '#fff6fc'], [.7, 36, 1.15]],
  toxic: [4.8, 1, .15, '#35503f', '#4c7a5a', '#b9ff9a', [.48, 2.6, '#3c7a52', '#16301f'], [.08, -.05, '#eaffe8'], [.5, 26, 1.2]],
  aurora: [0.5, 1.5, .3, '#2f4a6a', '#4a7a94', '#9dffe0', [.28, 1.2, '#2a6a78', '#1a1f4a'], [.1, .08, '#e6fff8'], [.6, 30, 1.15]],
  eclipse: [5.2, 1.2, .2, '#5a2f34', '#8a4a44', '#ff8a6a', [.38, 2, '#7a2430', '#240a14'], [.12, .02, '#ffe6e0'], [.6, 28, 1.15]]
};

/* Movement numbers: easing style, direction, seconds */
const TWEENS = { snappy: ['Quart', 'Out', .16], bouncy: ['Back', 'Out', .42], squash: ['Back', 'Out', .32], smooth: ['Sine', 'InOut', .4], floaty: ['Sine', 'InOut', .85], heavy: ['Quint', 'In', .45], stop: ['Linear', 'Out', .3], slide: ['Linear', 'Out', .15], flip: ['Back', 'Out', .5] };
const FONTS = { fredoka: 'FredokaOne', luckiest: 'LuckiestGuy', builder: 'BuilderSansExtraBold', bangers: 'Bangers', arcade: 'Arcade', oswald: 'Oswald', michroma: 'Michroma', grenze: 'GrenzeGotisch', marker: 'PermanentMarker', creepster: 'Creepster' };

/* How real or stylised a pick is, 0 to 3. Used to warn about picks that fight each other. */
const REALISM = { art: { studs: 0, smooth: 1, lowpoly: 1, voxel: 0, ink: 0, clay: 1, painted: 2, plush: 1, neon: 0, retro: 1, wood: 1, real: 3 },
  terrain: { plate: 0, studs: 0, smooth: 1, facet: 1, voxel: 0, cliff: 1, round: 0, layers: 1, floating: 1, painted: 2, real: 3, insane: 1 }, trees: { lollipop: 0, cubes: 0, layered: 1, lowpoly: 1, voxel: 0, puffy: 1, ink: 0, painted: 2, swirly: 1, real: 3, giant: 1 },
  houses: { simple: 1, bricks: 0, wonky: 1, lowpoly: 1, voxel: 0, ink: 0, painted: 2, timber: 3, modern: 2, gothic: 2 }, people: { classic: 0, modern: 1, toy: 1, chibi: 0, bean: 0, noodle: 0, anime: 1, lowpoly: 1, voxel: 0, real: 3 },
  pets: { blocky: 0, bighead: 0, round: 1, lowpoly: 1, voxel: 0, plush: 1, ink: 0, armored: 1, real: 3, crystal: 1 }, enemies: { cute: 0, goofy: 1, blocky: 0, voxel: 0, lowpoly: 1, ink: 0, painted: 2, boss: 2, real: 3, horror: 3 },
  weapons: { classic: 0, toy: 1, lowpoly: 1, voxel: 0, ink: 0, painted: 2, anime: 1, dark: 2, crystal: 1, real: 3 } };
