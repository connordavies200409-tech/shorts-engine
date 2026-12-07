NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("put_in",     NARR, "You're F*CK geeked, so you put a pizza in the microwave for two minutes."),
    ("watch",      NARR, "Then you stand there and watch it."),
    ("beard",      NARR, "After one minute, you've grown a beard."),
    ("seasons",    NARR, "The seasons change."),
    ("fridge",     NARR, "The fridge starts telling you about its childhood."),
    ("mate_back",  NARR, "Your flatmate gets back from a two week holiday."),
    ("mate_ask",   FLAT, "Have you been stood there this whole time?"),
    ("shush",      NARR, "You tell her to shush. It's at the F*CK good bit."),
    ("ding",       NARR, "Ding."),
    ("perfect",    NARR, "It's perfect."),
    ("again",      NARR, "So you put it back in for another two minutes."),
]
TAIL = 1.6
HIGHLIGHT = {"GEEKED", "PIZZA", "MICROWAVE", "TWO", "MINUTES", "WATCH", "BEARD", "SEASONS", "FRIDGE", "CHILDHOOD", "HOLIDAY", "SHUSH", "GOOD", "DING", "PERFECT", "ANOTHER", "WEEK"}
SFX = [
    ('put_in', 0.7, 'thud', .6), ('put_in', 0.85, 'ding', .5), ('watch', 's0.2', 'pop', .7), ('beard', 0.55, 'boing', .6),
    ('seasons', 's0.0', 'whoosh', .7), ('seasons', 's0.5', 'whoosh_s', .6), ('fridge', 's0.2', 'pop', .8),
    ('mate_back', 's0.2', 'scurry', .5), ('mate_ask', 's0.05', 'pop', .7), ('shush', 0.35, 'pop', .8),
    ('ding', 's0.0', 'ding', 1.0), ('perfect', 's0.2', 'pop', .8), ('again', 0.75, 'thud', .6), ('again', 0.85, 'ding', .45),
]
BPM = 96
POST = {
    "title": "Geeked microwave",
    "caption": "longest 2 minutes of my life 🍕 #fyp #geeked #munchies #3am #animation #relatable #funny #british",
}
