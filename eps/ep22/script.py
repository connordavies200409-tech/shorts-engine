# "Hiccups" - drunk
NARR = "am_michael"
LINES = [
    ("arrive",   NARR, "You get home at 3am, F*CK hammered, and you've got hiccups."),
    ("jump",     NARR, "Every time you hiccup, you jump a F*CK foot in the air."),
    ("water",    NARR, "You try drinking water upside down."),
    ("boo",      NARR, "Your flatmate jumps out and goes, boo."),
    ("nothing",  NARR, "Nothing."),
    ("fridge",   NARR, "The fridge tries. He shows you the electric bill."),
    ("still",    NARR, "Still nothing."),
    ("gary",     NARR, "Then Gary rings. The rent's gone up."),
    ("gone",     NARR, "Hiccups gone. Instantly."),
    ("mate_hic", NARR, "Your flatmate's got them now."),
]
TAIL = 1.9
HIGHLIGHT = {"3AM", "HAMMERED", "HICCUPS", "HICCUP", "JUMP", "FOOT", "AIR", "WATER", "UPSIDE", "DOWN", "FLATMATE", "BOO", "NOTHING",
             "FRIDGE", "ELECTRIC", "BILL", "STILL", "GARY", "RENT'S", "GONE", "UP", "INSTANTLY", "NOW"}
SFX = [
    ('arrive', 0.82, 'hic', .9), ('jump', 0.15, 'hic', .9), ('jump', 0.55, 'hic', .9), ('jump', 0.85, 'boing', .5),
    ('water', 's0.2', 'whoosh_s', .6), ('water', 0.7, 'hic', .9), ('boo', 0.6, 'bonk', .7), ('nothing', 0.35, 'hic', .9),
    ('fridge', 0.55, 'dong', .6), ('still', 0.4, 'hic', .9), ('gary', 's0.1', 'notif', .6), (None, ('gary', 'gary'), 'wind', .25),
    ('gone', 's0.1', 'thud', .7), ('gone', 0.6, 'ding', .7), ('mate_hic', 0.45, 'hic', .9), ('mate_hic', 0.8, 'hic', .8),
]
BPM = 112
POST = {
    "title": "Hiccups",
    "caption": "only known cure is a rent increase 🐧📈 #fyp #drunk #3am #hiccups #animation #relatable #funny #british",
}
