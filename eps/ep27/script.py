# "The inspection" - geeked, Gary story (long)
NARR = "am_michael"
LINES = [
    ("sofa",     NARR, "It's 3am, you're F*CK geeked, and your phone buzzes."),
    ("text",     NARR, "It's Gary. Inspection tomorrow. Nine A M."),
    ("awake",    NARR, "You have never been more F*CK awake in your life."),
    ("hoover",   NARR, "You hoover the entire flat."),
    ("hoover2",  NARR, "Then you hoover the hoover."),
    ("spoons",   NARR, "You alphabetise the spoons."),
    ("shove",    NARR, "Anything you can't clean goes in the fridge."),
    ("full",     NARR, "The fridge says, mate. I'm a fridge, not a loft."),
    ("toast",    NARR, "Your flatmate asks why you're ironing the toast."),
    ("bell",     NARR, "Nine A M. The doorbell goes."),
    ("gary",     NARR, "It's Gary. With a clipboard."),
    ("stare",    NARR, "He hasn't blinked either."),
    ("shelf",    NARR, "He runs a flipper along the counter."),
    ("spotless", NARR, "Spotless."),
    ("open",     NARR, "Then he opens the fridge."),
    ("inside",   NARR, "Everything falls out. Including your flatmate."),
    ("write",    NARR, "Gary writes one thing down."),
    ("note",     NARR, "Fridge. Not fit for purpose."),
    ("evict",    NARR, "He evicts the fridge."),
    ("pack",     NARR, "Gary helps him pack. They seem close."),
    ("postcard", NARR, "The fridge lives in Antarctica now. He sends postcards."),
]
TAIL = 2.0
HIGHLIGHT = {"3AM", "GEEKED", "BUZZES", "GARY", "INSPECTION", "TOMORROW", "NINE", "AWAKE", "LIFE", "HOOVER", "ENTIRE", "FLAT", "FRIDGE", "LOFT",
             "IRONING", "TOAST", "DOORBELL", "CLIPBOARD", "FLIPPER", "COUNTER", "SPOTLESS", "OPENS", "EVERYTHING", "FALLS", "FLATMATE",
             "WRITES", "ONE", "NOT", "FIT", "PURPOSE", "EVICTS", "ANTARCTICA", "POSTCARDS", "ALPHABETISE", "SPOONS", "BLINKED", "EITHER", "PACK", "CLOSE"}
SFX = [
    ('sofa', 0.6, 'notif', .8), ('text', 's0.2', 'pop', .5), ('awake', 's0.0', 'heart', .9), ('hoover', 's0.0', 'fan', .8),
    ('hoover2', 's0.0', 'fan', .7), ('hoover2', 0.6, 'boing', .5), ('spoons', 0.5, 'glass', .5), ('stare', 's0.1', 'dong', .6), ('pack', 0.5, 'pop', .5), ('shove', 0.3, 'thud', .5), ('shove', 0.55, 'thud', .5), ('shove', 0.8, 'thud', .5),
    ('full', 's0.2', 'boing', .5), ('toast', 0.3, 'whoosh_s', .4), ('bell', 0.4, 'dong', .8), ('gary', 's0.2', 'pop', .9),
    ('shelf', 0.3, 'whoosh_s', .5), ('spotless', 's0.1', 'ding', .9), ('open', 0.6, 'creak', .6), ('inside', 's0.1', 'thud', .8),
    ('inside', 0.4, 'thud', .7), ('inside', 0.7, 'bonk', .7), ('write', 0.3, 'scurry', .4), ('note', 's0.1', 'dong', .8),
    ('evict', 0.5, 'sob', .7), (None, ('postcard', 'postcard'), 'wind', .3), ('postcard', 0.75, 'ding', .8),
]
BPM = 108
POST = {
    "title": "The inspection",
    "caption": "6 hours notice and gary still found something 🐧📋 #fyp #geeked #landlord #inspection #animation #relatable #funny #british",
}
