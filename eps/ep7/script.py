NARR = "am_michael"
GUY = "bm_george"
LINES = [
    ("enter",      NARR, "You walk into the kebab shop at 4am, F*CK wasted."),
    ("guy_sigh",   NARR, "The kebab guy just sighs."),
    ("order",      NARR, "You point up and say, I'll have whatever's spinning."),
    ("thats_fan",  GUY,  "Mate. That's the fan."),
    ("anyway",     NARR, "You order it anyway."),
    ("wraps",      NARR, "So he wraps the fan in a pitta."),
    ("home",       NARR, "You get home and take a bite."),
    ("aircon",     NARR, "Best F*CK air conditioning you've ever had."),
    ("gary",       NARR, "Somewhere in Antarctica, Gary feels jealous. He doesn't know why."),
]
TAIL = 1.5
HIGHLIGHT = {"KEBAB", "4AM", "WASTED", "SIGHS", "SPINNING", "FAN", "FAN.", "ANYWAY", "PITTA", "BITE", "AIR", "CONDITIONING", "ANTARCTICA", "GARY", "JEALOUS"}
SFX = [
    ('enter', 's0.2', 'pop', .8), ('guy_sigh', 's0.3', 'whoosh_s', .3), ('order', 0.5, 'boing', .5),
    ('thats_fan', 's0.0', 'fan', .5), ('anyway', 's0.2', 'pop', .8), ('wraps', 's0.2', 'fan', .5), ('wraps', 0.7, 'pop', .7),
    ('home', 0.6, 'bonk', .6), ('aircon', 's0.0', 'fan', .8), ('aircon', 's0.3', 'pop', .8),
    (None, ('gary', 'gary'), 'wind', .3), ('gary', 's0.3', 'pop', .8),
]
BPM = 110
POST = {
    "title": "Kebab shop",
    "caption": "extra garlic sauce on the fan pls 🌀 #fyp #drunk #kebab #4am #animation #relatable #funny #british",
}
