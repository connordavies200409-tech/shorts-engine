# "Shh" - drunk, trying to be quiet
STYLE = "toon"
NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("arrive",     NARR, "You get home at 3am, F*CK hammered, and your flatmate's asleep."),
    ("mission",    NARR, "So you have to be silent."),
    ("door",       NARR, "You close the front door as gently as you can."),
    ("shush_door", NARR, "You shush the door."),
    ("keys",       NARR, "You drop your keys. You shush the keys."),
    ("stairs",     NARR, "You shush the stairs. In advance."),
    ("pans",       NARR, "Then you get hungry, and every pan you own falls out of the cupboard."),
    ("fridge",     NARR, "The fridge whispers, mate."),
    ("tiptoe",     NARR, "You tiptoe to bed like a F*CK cartoon burglar."),
    ("mate_in",    NARR, "Then the front door opens."),
    ("mate_line",  FLAT, "I've only just got in. Who are you shushing?"),
    ("slam",       NARR, "And she slams the door."),
]
TAIL = 1.5
HIGHLIGHT = {"3AM", "HAMMERED", "ASLEEP", "SILENT", "GENTLY", "SHUSH", "DOOR", "KEYS", "STAIRS", "ADVANCE", "HUNGRY", "PAN", "CUPBOARD", "FRIDGE", "WHISPERS", "MATE", "TIPTOE", "BURGLAR", "OPENS", "SHUSHING", "SLAMS"}
SFX = [
    ('arrive', 's0.2', 'pop', .8), ('mission', 's0.2', 'pop', .7), ('door', 0.72, 'slam', 1.0), ('shush_door', 's0.3', 'whoosh_s', .4),
    ('keys', 0.22, 'glass', .7), ('keys', 0.7, 'whoosh_s', .4), ('stairs', 's0.3', 'whoosh_s', .4), ('stairs', 0.7, 'pop', .7),
    ('pans', 0.5, 'bonk', 1.0), ('pans', 0.58, 'glass', .8), ('pans', 0.66, 'bonk', 1.0), ('pans', 0.75, 'thud', 1.0), ('pans', 0.85, 'glass', .8), ('pans', 0.93, 'bonk', .9),
    ('fridge', 's0.3', 'pop', .5), ('tiptoe', 's0.1', 'scurry', .5), ('tiptoe', 0.6, 'scurry', .5), ('mate_in', 0.5, 'whoosh_s', .6),
    ('mate_line', 's0.05', 'pop', .7), ('slam', 0.6, 'slam', 1.1),
]
POST = {
    "title": "Shh",
    "caption": "the stairs were about to start something 🤫 #fyp #drunk #3am #nightout #animation #relatable #funny #british",
}
