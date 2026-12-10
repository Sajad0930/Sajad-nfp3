# V04 ep1 shot list → shots-ep1.json + prompts-ep1.json (run from the repo root)
import json
S = []  # (a, cam, prompt, opt)  or ('G', a, code)
def s(a, cam, p, opt=False): S.append((a, cam, p, opt))
def g(a, code): S.append(('G', a, code))

# ── intro
s(1, "in", "Night, frozen city: seen from behind the main character standing at a frosted fourth-floor window, far below a man in only a thin coat sprints across a snowy parking lot toward a snow-buried car; ice crystals glitter in the air.")
s(2, "in", "Extreme close-up: the main character's gloved hand hesitating just above the frost-covered iron handle of an old apartment front door, his breath vapour drifting past it.")
s((3, "فولاد"), "right", "A steel axe head shattering like glass into sharp shards against a frozen log on a snowy balcony, a frozen instant.")
s((3, "گازوئیل"), "in", "Close-up of a fallen jerrycan in the snow, the diesel inside turned into a thick cloudy white wax oozing out of the spout.", True)
s((3, "درخت"), "out", "A snowy city park at night: a tall tree trunk bursting open down its length with a flash of splinters and ice, like a cannon shot.")
s(4, "out", "Dusk establishing shot: THE BUILDING in a snowy old city street, warm lit windows, chimney smoke rising straight up; a tiny tram passes below.")
s(5, "in", "Night, THE KITCHEN lit by one lamp: the main character sits at the table holding a spoon, looking up at the ceiling and listening; beside THE TILED STOVE the HEATING PIPE runs up into the ceiling.")
s(6, "in", "Extreme close-up: the main character's ear pressed against the old iron HEATING PIPE in a dark kitchen, eyes wide, holding his breath.")
# ── hour 0
s(7, "out", "Late afternoon in early winter: the snowy rooftops and brick chimneys of the old city seen from the roof of THE BUILDING, soft pink-grey sky, calm, smoke rising straight up.")
s(9, "in", "The main character warming his hands on a warm old cast-iron radiator under the kitchen window of THE KITCHEN, snow falling gently outside.")
s(10, "out", "Cross-section of THE BUILDING cut open like a dollhouse: five floors of old flats; on the fourth floor the main character in his kitchen next to THE TILED STOVE; on the top floor right above him a bright renovated flat with the FATHER, the MOTHER, the LITTLE GIRL and the HUSKY.")
s(11, "up", "The main character in THE KITCHEN glancing up at his ceiling with a small smile, the ceiling lamp swaying very slightly.", True)
s(12, "in", "The top-floor flat, warm evening: close on the paws of the big HUSKY trotting across shiny new wooden floorboards.")
s(13, "right", "The top-floor flat, warm evening: the LITTLE GIRL runs laughing across the living room chased by the HUSKY, the MOTHER smiling on the sofa, a TV glowing in the corner.")
s(14, "out", "Night, a snowy street from above: warm lit windows in every building, a tram with glowing windows, an ordinary winter evening.", True)
s(15, "in", "Close-up of a small old television on the counter in THE KITCHEN: the weather map on the screen tearing into static lines and going black; the main character's face reflected in the dark screen.")
s(16, "out", "View from space at night: the North Pole of the Earth with a huge swirling ring of icy blue-white air spinning high above the clouds, like a glowing whirlpool.")
s(17, "out", "The giant icy ring cracks and breaks apart; long tongues of frozen blue-white air pour south across the curve of the Earth toward a tiny cluster of city lights.")
s(18, "in", "THE THERMOMETER outside the kitchen window at dusk, frost ferns spreading fast across the window glass behind it, the red column sinking.")
g(19, "graphic: temperature falls −20 → −40 → −60 → −85, digits flip on each word")
s(22, "out", "The street at night suddenly frozen: the air itself glitters with ice crystals, street lamps wrapped in halos, trees white with frost, nobody outside.")
s(23, "in", "Close-up from inside: the main character's face almost touching the icy kitchen window, peering at THE THERMOMETER hanging on its nail outside.")
g(24, "graphic: mercury thermometer stops at −38° · polar alcohol thermometer goes to −120°")
s(26, "down", "High angle from the fourth-floor window into the snowy parking lot at night: THE FATHER in only a thin coat runs out of THE BUILDING toward his snow-buried car, breath puffing.")
s(27, "in", "THE FATHER fumbling his car keys with bare shaking hands beside a car buried in snow, frost on his beard, determined.", True)
s(28, "right", "Inside THE KITCHEN at the window: the main character slaps his palm against the frosted glass, mouth wide open in a shout, warning someone below.")
g(29, "graphic: car cutaway — diesel → wax · engine oil → paste · battery ≈ 10%")
s(30, "out", "A car completely frozen in the empty parking lot under the night sky, thick ice on the windows, icicles hanging from the bumper, dark and dead.")
s(31, "in", "Close-up of THE FATHER's face as he runs in the cold, his breath freezing instantly into a white cloud of ice dust, frost on his eyebrows, gasping.")
s(32, "down", "From the fourth-floor window high above: the tiny figure of THE FATHER reaches the snow-covered car in the empty parking lot.", True)
s(33, "in", "Close-up: a bare hand gripping a frozen car door handle, frost creeping over the fingers.")
s(34, "down", "High angle at night: the man slumped motionless against the frozen car in the snow, small and dark under a single streetlamp, snow drifting over him (no injury shown).")
s(35, "in", "The top-floor flat by candlelight: the HUSKY barking at the front door, the LITTLE GIRL hugging its neck, the MOTHER at the window looking down into the dark.")
s(36, "in", "Close-up of an old battery radio on the counter in THE KITCHEN, its dial glowing, thin sound-wave lines around the speaker, frost on the window behind.")
s(38, "out", "Night city street in a blizzard: crowds of people in coats and blankets hurry toward a glowing metro station entrance.")
s(39, "right", "THE STAIRWELL: doors on every landing flung open, neighbours in coats hurrying out with bags and blankets.")
s(40, "down", "Looking down THE STAIRWELL's square shaft from the fourth floor: a spiral of railings, neighbours' hands and heads hurrying down far below.")
s(42, "out", "The front door of THE BUILDING at night: the last neighbours step out into the blizzard toward the distant metro, long blue shadows.", True)
s(43, "in", "The main character stands alone in his kitchen doorway, the empty dark stairwell behind him, quiet and determined.")
s(44, "in", "The main character turns toward the corner of THE KITCHEN, where THE TILED STOVE stands tall and white in the dim light.")
s(45, "up", "Hero shot, low angle: THE TILED STOVE in the corner of THE KITCHEN, its white tiles glowing softly, the HEATING PIPE beside it, the main character small next to it.")
s(46, "out", "Faded sepia memory picture: an old-fashioned apartment long ago, a family in old clothes gathered around a white tiled stove like this one.")
s(47, "right", "Workers with sledgehammers smashing an old white tiled stove into rubble, tile shards flying, a shiny new radiator waiting on the wall.")
s(48, "in", "Spring, the top-floor flat under renovation: dust everywhere, THE FATHER with a drill, a pile of broken white tiles where their old stove used to be, the LITTLE GIRL covering her ears, the HUSKY hiding under a table.")
s(49, "up", "The main character in his kitchen looking up at his shaking ceiling, plaster dust trickling down, hands over his ears, annoyed.", True)
s(50, "in", "Faded sepia memory picture: a little girl with two braids (his grandmother as a child) warming her hands beside the same white TILED STOVE in this kitchen, long ago.")
s(51, "right", "THE LANDLORD, a bald man with a big moustache and a clipboard, knocks dismissively on THE TILED STOVE with his knuckles, smirking, while the main character frowns.")
s(52, "out", "Night, a whole snowy street of dark buildings, and only one window — the boy's fourth-floor kitchen in THE BUILDING — glowing warm orange.")
s(53, "in", "Close-up of the stove's small black cast-iron fire door standing open, the firebox inside empty and cold, a little grey ash.")
s(54, "right", "Through the glass balcony door of THE KITCHEN: on THE BALCONY outside, 12 burlap sacks of birch logs stacked against the wall, covered in frost, a howling blue night.")
s(56, "in", "Close-up of the main character's heavy boot at the threshold of the balcony door, frost creeping in under the door, the snowy balcony beyond.")
s(57, "in", "The main character at the balcony door, gloved hand on the handle, eyes closed, gathering courage.")
g(58, "rules card: فقط وقتی مجبوری · فقط چند لحظه · فقط برای آتیش")
s(60, "in", "Close-up of a lit match between the main character's gloved fingers, a small warm flame glowing in the dark freezing kitchen.")
s(62, "in", "The main character in the dark kitchen unwinding his long grey knitted scarf from his neck, looking at it.", True)
s(63, "in", "The main character wrapping his long grey knitted scarf around his face, layer after layer, only his eyes showing under the beanie.")
g(65, "graphic: breath through the scarf — exhale warms the wool, inhale passes through warm wool")
s(67, "in", "Extreme close-up of the main character's eyes above the scarf, calm, breath vapour seeping through the wool, frost on his eyebrows.")
s(69, "right", "Metal things frozen on THE BALCONY: an axe, a snow shovel and the iron railing, all furred with thick white frost.")
s(71, "in", "An axe striking a frozen log: the steel axe head shatters like glass into sharp pieces, ice chips flying.", True)
s(72, "in", "Close-up: a bare wet fingertip frozen stuck to a frosted iron railing, ice crystals spreading from it.")
s(73, "in", "The main character pulling thick oversized mittens over his gloves, a strip of cloth wrapped around the iron balcony door handle.")
g(74, "graphic: 6 trips · stopwatch < 30 s each")
s(76, "out", "The main character steps out onto THE BALCONY into the howling frozen night, a burlap sack of birch logs in each hand, scarf over his face, frost swirling around him.")
s(77, "in", "Inside THE KITCHEN: the main character shoves the balcony door shut with his back, two sacks at his feet, a puff of frost blowing in.")
s(78, "in", "The main character leaning against the closed door, catching his breath through the scarf, eyes closed.", True)
s(79, "out", "The narrow hallway of the flat piled high with 12 sacks of split birch logs, the main character standing proudly beside them.")
g(80, "graphic: 12 sacks ≈ 250 kg → 5 days of fire")
s(81, "in", "Close-up of an old cast-iron radiator gone cold: frost forming along its top, the main character's hand pulling back from it.")
s(82, "out", "Night street: a huge cloud of white steam bursting out of the road from a broken underground heating main, street lamps glowing through it.")
s(83, "out", "The steam cloud freezing in mid-air into glittering ice dust that falls like diamond powder onto the street under the lamps.")
s(84, "in", "The main character kneeling at the open black fire door of THE TILED STOVE, lighting birch logs, the first orange flames lighting his face.")
s(85, "right", "THE KITCHEN at night in warm firelight: the main character jumps and spins toward the wall as a crack splits the wallpaper with a burst of plaster dust.")
s(86, "out", "Cutaway of the wall of THE BUILDING: the water pipe running up through all five floors, frozen solid inside, ice visible through the cut.")
g(87, "graphic: water → ice +9 % → the pipe splits")
s(88, "down", "THE STAIRWELL: water gushing down the stairs from a burst pipe and freezing as it flows, icicles forming on the railings.")
s(89, "up", "THE STAIRWELL between the fourth floor and the top floor turned into a frozen waterfall of thick blue-white ice, the steps buried, icicles hanging from the railing; the main character looks up at it with a flashlight.")
s(91, "in", "Dark quiet kitchen lit only by the stove's glow: the main character sitting by the fire suddenly turns his head toward the HEATING PIPE.")
s(92, "in", "Extreme close-up of the old iron HEATING PIPE, a little frost dust shaken off it as it is struck from somewhere above.")
g(93, "graphic: building section — the heating pipe joins kitchen 4 and kitchen 5 · 3 knocks travel down")
s(94, "up", "The main character looking up at the spot where the pipe disappears into the ceiling, hope in his eyes.")
s(95, "in", "Close-up: the main character's gloved hand tapping a spoon against the HEATING PIPE.")
# ── hour 3
s(96, "out", "Night: the frozen city skyline across a frozen river, power-line pylons along the bank, a clear black-blue sky full of stars, everything white with frost.")
s(97, "out", "Across the frozen river: thick power cables snapping between pylons with a blinding blue flash, sparks raining onto the ice.")
g(98, "graphic: a cable between two pylons shrinks in the cold, tension rises → snap")
s(100, "out", "The city at night going dark district by district: transformers exploding in bright blue flashes one after another, lights blinking out in waves.")
s(101, "in", "The main character in THE KITCHEN spinning around in shock toward the dark bedroom doorway.")
s(102, "in", "The bedroom window cracked straight down the middle in a jagged line, frost flowers on the outer pane, moonlight.")
g(103, "graphic: double window — outer pane −100° · inner pane warm · Δ > 100°")
s(105, "in", "The main character at the kitchen sink holding an empty kettle under a dry tap, frowning.", True)
s(106, "out", "On another balcony of the street, an inexperienced neighbour shovels fluffy snow into a bucket in the freezing night, breath clouds everywhere.")
g(108, "graphic: 10 buckets of snow → 1 bucket of water")
s(110, "in", "A pot of snow melting on top of THE TILED STOVE with only a little water at the bottom, beside it the pile of birch logs shrinking.", True)
s(111, "in", "The main character standing in his dark bathroom doorway with a flashlight, looking at the old water-heater tank on the wall, an idea lighting up his face.")
g(112, "tank graphic: water heater 75 L + radiators 110 L = ~180 L")
s(115, "in", "The main character opening the drain valve of a cast-iron radiator, clean water pouring into a metal bucket, more buckets lined up under the taps.")
s(116, "in", "A row of buckets, pots and bottles full of clean water lined up along the kitchen wall, gleaming in the firelight.")
g(117, "graphic: 180 L ÷ 4 L/day ≈ 45 days")
s(118, "out", "Exterior at night: THE BUILDING in brutal cold, frost crawling up the facade, icicles hanging from every window ledge.")
s(120, "in", "Corner of the dark bedroom: thick white hoarfrost growing on the walls like white fur, the bed covered in frost.")
s(121, "in", "The main character throwing more logs into the stove, the fire roaring, but his breath is still visible in the air.", True)
g(122, "graphic: heat arrows — stove output vs. heat escaping through the cracked window")
s(123, "in", "The main character standing in the middle of the kitchen looking around at the doors and the hallway, thinking hard.", True)
s(125, "right", "The main character nailing a heavy blanket and a rolled rug across the kitchen doorway, sealing off the dark hallway and bedroom.")
s(126, "in", "The main character dragging a mattress and pressing it against the kitchen window.")
s(127, "in", "The main character pushing a tall bookcase in front of the mattress against the window.")
s(128, "in", "Every book he owns stacked in tall piles against the bookcase and window like a wall of books, the main character placing the last one.")
g(129, "floor plan: the whole flat → only the kitchen, ~12 m² around the stove")
s(132, "out", "Faded sepia memory picture: a besieged city in winter long ago, a family in coats huddled around a small iron stove in one small room, its pipe going out of the window.")
s(134, "out", "Cutaway top view of the flat: only the kitchen glowing warm orange around THE TILED STOVE, all the other rooms dark blue and frozen around it like a shell.")
s(135, "in", "The main character resting his gloved hand on the warm white tiles of THE TILED STOVE, eyes closed, grateful.")
g(136, "graphic: stove cutaway — smoke zig-zags through brick channels, bricks soak up heat")
s(138, "in", "THE KITCHEN at dawn, the fire out, but THE TILED STOVE still giving off a soft warm glow; the main character asleep against it wrapped in a blanket.")
s(139, "in", "An open kitchen cabinet lit by firelight: two bags of rice, some pasta, eleven tin cans and a jar of peanut butter.")
g(140, "graphic: food tally → ~3 weeks")
s(142, "out", "Across the street at night: THE TOWER BLOCK stands dark and frozen in the bitter cold.", True)
s(143, "in", "The main character peeking through a small gap between the mattress and the window frame, counting with his gloved finger.")
s(144, "out", "THE TOWER BLOCK at night: most windows dark, but scattered windows glow with candlelight and a few thin trails of smoke rise from stovepipes poking out of windows.")
# ── hour 27
s(145, "in", "Night in THE KITCHEN by the stove's glow: the main character sits next to the HEATING PIPE wrapped in a blanket, spoon in hand, waiting; a clock on the wall.")
s(146, "in", "Close-up of the frosted HEATING PIPE trembling slightly, thin flakes of frost drifting down from it.")
s(147, "in", "The main character pressing his ear to the pipe, listening carefully, worried.")
s(148, "in", "The main character gently tapping the HEATING PIPE with the spoon.", True)
s(149, "up", "Low angle: the old cracked kitchen ceiling, a little dust falling with each footstep from above; the main character lies under his blanket looking up.")
s(150, "out", "Cross-section of two floors of THE BUILDING: below, the main character lying in his warm glowing kitchen; above, in the cold dark top-floor flat, THE MOTHER pacing back and forth wrapped in blankets.")
s(153, "in", "Close-up of the small square ventilation grille high on the kitchen wall, frost around its edges.")
s(154, "out", "Cutaway of the shared ventilation duct between the two kitchens: on the top floor, in the dark, the LITTLE GIRL sits on the floor hugging the big HUSKY under a pile of blankets.")
s(155, "in", "Close-up: the LITTLE GIRL's face pressed into the HUSKY's thick fur, eyes half closed, whispering, frost on her eyelashes.")
s(156, "in", "The main character standing on a chair, his scarf pulled down, shouting up into the ventilation grille.")
s(158, "in", "The LITTLE GIRL startled, covering her mouth with both hands, the HUSKY's ears pricked up.")
s(159, "in", "The dark top-floor kitchen: a spoon hanging on a string next to the HEATING PIPE, a small mittened hand tapping the pipe with it.")
s(160, "in", "The main character on the chair, smiling sadly, nodding to himself.", True)
s(161, "in", "The dark top-floor flat by candlelight: THE MOTHER coughing into her hand, wrapped in a blanket.")
s(162, "up", "The main character lying on blankets by the stove, eyes half closed, looking up at the ceiling and listening to the footsteps.", True)
s(163, "in", "3 a.m., the dark kitchen full of grey haze near the ceiling: the main character jerks awake on the floor clutching his throat, eyes wide.")
s(164, "in", "Close-up through the stove's fire door: weak blue flickering flames over dull coals.")
s(165, "in", "Grey smoke curling out around the edges of the black iron fire door of THE TILED STOVE, gathering under the ceiling.")
s(166, "in", "Close-up: the main character holding his head in pain, dizzy, the room tilting around him.")
g(168, "card: CO · بی‌رنگ · بی‌بو")
g(170, "graphic: red blood cell grabs CO ~200× more easily than O₂")
s(171, "in", "The main character's eyelids drooping heavily as he slides down against the cabinets, the blue flame reflected in his eyes.")
s(172, "in", "Darkness closing in like a vignette around the main character's sleepy face, only a faint blue glow.")
s(173, "out", "Wide: the dark smoky kitchen, the main character slumped against the cabinets, the weak blue stove flame the only light, a wall clock at three o'clock, heavy silence.")

rows, n, gn = [], 0, 0
for x in S:
    if x[0] == 'G':
        gn += 1; rows.append({"id": f"G{gn:02d}", "a": x[1], "code": x[2]})
    else:
        a, cam, p, opt = x; n += 1
        rows.append({"id": f"s{n:03d}", "a": list(a) if isinstance(a, tuple) else a, "cam": cam, "p": p, "char": "A" if "main character" in p else "", "opt": opt, "kind": "still"})
json.dump(rows, open("videos/04/shots-ep1.json", "w"), ensure_ascii=False, indent=1)

CHAR = "THE MAIN CHARACTER (identical in every image, exactly as in the attached reference): a skinny teenage boy, stick-figure body with very thin dark limbs; a big round pale freckled face with a black ink outline, black dot eyes, thick slanted dark eyebrows, a small mouth line, no nose; wild spiky reddish-brown hair sticking out under a mustard-yellow knitted beanie; a long chunky grey knitted scarf; a long worn brown coat with torn ragged edges and patches over a grey hood, dark grey gloves, oversized heavy brown lace-up boots. At home: NO backpack, NO rope and NO iron hooks."
DES = {
 "THE KITCHEN": "THE KITCHEN (same in every image): the boy's old high-ceilinged kitchen in a 100-year-old flat — worn wooden floorboards, a chipped white enamel sink, old wooden cabinets, faded patterned wallpaper, a tall window over the sink, a glass-paned balcony door beside it, a small square ventilation grille high on the wall, and in the corner the tall white tiled stove with an old iron heating pipe running from floor to ceiling beside it.",
 "TILED STOVE": "THE TILED STOVE (same in every image): a tall old masonry stove covered in glossy white ceramic tiles with a thin blue border pattern, reaching almost to the ceiling, a small black cast-iron fire door at waist height, a smaller iron ash door near the floor, and a small round iron cleaning hatch in the wall above it.",
 "HEATING PIPE": "THE HEATING PIPE: an old painted iron radiator pipe running straight up from the floor through the ceiling next to the stove, into the kitchen of the flat above.",
 "THE BUILDING": "THE BUILDING (same in every image): a 100-year-old five-storey apartment house of grey stucco and dark brick, tall narrow windows, small iron balconies, a steep tin roof with several brick chimneys; the boy lives on the fourth floor, a family on the top floor.",
 "STAIRWELL": "THE STAIRWELL: a narrow old staircase winding around a square open shaft, a black wrought-iron railing, worn wooden steps, dim landings with tall wooden doors.",
 "TOWER BLOCK": "THE TOWER BLOCK across the street: a plain 12-storey grey concrete apartment block with rows of identical small windows and little balconies.",
 "BALCONY": "THE BALCONY: a small iron-railed balcony off the kitchen with 12 stuffed burlap sacks of split birch logs stacked against the wall.",
 "THERMOMETER": "THE THERMOMETER: grandpa's old long wooden-backed alcohol thermometer with a red liquid column, hanging on a nail outside the kitchen window; its scale is only abstract tick marks.",
 "FATHER": "THE FATHER (same in every image): a tall thin stick-figure man with a big round head, a short dark beard, a dark-green parka and a grey flat cap.",
 "MOTHER": "THE MOTHER (same in every image): a thin stick-figure woman with a big round head, brown hair in a bun, a long grey-blue cardigan coat and a knitted shawl.",
 "LITTLE GIRL": "THE LITTLE GIRL (same in every image): a tiny stick-figure girl about six years old with a big round head, two short black pigtails with red ribbons, a red knitted sweater with a white star, striped tights.",
 "HUSKY": "THE HUSKY (same in every image): a big fluffy grey-and-white husky dog with pale icy-blue eyes, drawn in the same rough ink style, huge next to the little girl, gentle and friendly.",
 "LANDLORD": "THE LANDLORD: a bald stick-figure man with a big round head, a bushy moustache, a brown suit and a clipboard.",
}
STYLE = "Style: hand-drawn dark storybook cartoon illustration exactly like the attached reference images: rough expressive black ink outlines with scratchy dry-brush and stipple texture, muted earthy palette (sepia brown, charcoal, slate grey, dusty ochre, faded rust, steel blue) with icy blue-white frost and warm firelight, soft painterly shading and paper grain, gloomy but whimsical gothic indie-animation look, cinematic composition. Every person is a thin stick-figure cartoon character with a big round head and thin dark limbs."
RULES = [
 {"if": "night|dark|dusk|3 a\\.m|blizzard", "add": "Keep it readable on a phone: deep blue-grey night rather than pure black, warm fire or candle pools, the characters still clearly visible."},
 {"if": "people|neighbour|man|woman|workers|family|crowds", "add": "Every other person is the same stick-figure style with a big round head and thin dark limbs (never realistic)."},
 {"if": "frost|frozen|ice|icy|snow|cold", "add": "Show the cold: frost crystals, white breath vapour, pale blue-white light on surfaces."},
 {"if": "street|city|THE BUILDING|TOWER BLOCK", "add": "A generic old European-style winter city, no flags, no religious symbols, no Christmas decorations, no readable signs."},
]
shots = [{"id": "C02", "kind": "sheet", "for": "مرجع ۲ · خانواده‌ی طبقه‌ی بالا", "p": "A character design sheet in the same style as the attached reference, showing the new cast side by side on a plain warm paper background, each in a front view, full body: THE FATHER, THE MOTHER, THE LITTLE GIRL, THE HUSKY (side view, sitting), and THE LANDLORD."},
         {"id": "C03", "kind": "sheet", "for": "مرجع ۳ · آشپزخانه و بخاری", "p": "A location design picture, wide view, no people: THE KITCHEN in warm evening lamplight, with THE TILED STOVE in the corner as the clear centrepiece, the HEATING PIPE beside it, the window with THE THERMOMETER hanging outside, and the balcony door."},
         {"id": "C04", "kind": "sheet", "for": "مرجع ۴ · ساختمان و خیابان", "p": "A location design picture at snowy dusk, no people: THE BUILDING seen from across a quiet street, the fourth-floor and top-floor windows lit; on the left edge of the picture a corner of THE TOWER BLOCK across the street."}]
for r in rows:
    if "code" in r: continue
    a = r["a"]; shots.append({"id": r["id"], "kind": "still", "p": r["p"], "for": f"جمله‌ی {a if isinstance(a,int) else a[0]}", "char": r["char"], **({"opt": True} if r["opt"] else {})})
P = {"title": "۱۰۰ ساعت در منفی ۱۰۰ · قسمت ۱ · 16:9", "format": "16:9", "style": STYLE,
     "palette": [["#EFE6D6","paper","highlights"],["#3B2E25","sepia-brown","wood, ink"],["#6E737A","slate grey","stone, concrete"],["#B88A3E","dusty ochre","fire, candle"],["#8E3B2C","faded rust","brick, warm accents"],["#4A6378","steel blue","night"],["#BFD3DE","frost","ice, breath"],["#1F2633","night blue","night (never pure black)"]],
     "character": {"A": CHAR}, "designs": DES, "rules": RULES, "shots": shots}
json.dump(P, open("videos/04/prompts-ep1.json", "w"), ensure_ascii=False, indent=1)
st = [r for r in rows if "code" not in r]
print(len(st), "stills,", sum(r["opt"] for r in st), "optional,", gn, "graphics")
