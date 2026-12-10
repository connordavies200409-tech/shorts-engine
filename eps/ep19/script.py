# "Why did I come in here" - geeked, loops back to the start
STYLE = "toon"
NARR = "am_michael"
LINES = [
    ("walk_in",  NARR, "You're F*CK geeked, and you walk into the kitchen."),
    ("why",      NARR, "And you have no idea why."),
    ("back",     NARR, "So you go back to where you started, to remember."),
    ("got_it",   NARR, "Got it."),
    ("walk_in2", NARR, "You walk back into the kitchen."),
    ("gone",     NARR, "Gone."),
    ("loop",     NARR, "This happens eleven times."),
    ("fridge",   NARR, "The fridge says, mate. You wanted a glass of water."),
    ("water",    NARR, "You pour the water, and go back to the sofa."),
    ("left",     NARR, "The water's still in the F*CK kitchen."),
    ("again",    NARR, "So you walk into the kitchen."),
    ("why2",     NARR, "And you have no idea why."),
]
TAIL = 0.9
HIGHLIGHT = {"GEEKED", "KITCHEN", "WHY", "IDEA", "STARTED", "REMEMBER", "GOT", "IT", "BACK", "GONE", "ELEVEN", "TIMES", "FRIDGE", "MATE", "WATER", "GLASS", "SOFA", "STILL", "NO"}
SFX = [
    ('walk_in', 's0.2', 'pop', .7), ('why', 0.5, 'boing', .6), ('back', 's0.2', 'whoosh_s', .5), ('got_it', 's0.0', 'ding', .9),
    ('walk_in2', 's0.2', 'pop', .7), ('gone', 's0.0', 'boing', .8), ('loop', 's0.1', 'scurry', .7), ('loop', 0.5, 'scurry', .7), ('loop', 0.8, 'pop', .8),
    ('fridge', 's0.3', 'pop', .7), ('water', 0.2, 'drip', .9), ('water', 0.35, 'drip', .8), ('water', 0.7, 'whoosh_s', .5), ('left', 's0.3', 'sob', .6),
    ('again', 's0.2', 'pop', .7), ('why2', 0.5, 'boing', .6),
]
POST = {
    "title": "Why did I come in here",
    "caption": "watch it twice. you'll see 🔁 #fyp #geeked #munchies #overthinking #animation #relatable #funny #british",
}
