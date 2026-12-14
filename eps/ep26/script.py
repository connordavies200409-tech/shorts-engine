# "Wrapping presents" - drunk, Christmas week
NARR = "am_michael"
LINES = [
    ("arrive",   NARR, "It's 2am, you're F*CK wasted, and you decide to wrap all the presents."),
    ("tape",     NARR, "You lose the end of the sellotape."),
    ("forty",    NARR, "Forty minutes later, you find it. On your forehead."),
    ("all",      NARR, "Then you wrap everything."),
    ("fridge",   NARR, "The fridge says, mate. I can't breathe."),
    ("mate",     NARR, "Your flatmate walks in. You wrap her too."),
    ("yourself", NARR, "Then you wrap yourself, and stick a label on. To Mum."),
    ("morning",  NARR, "Christmas morning, your mum opens her present."),
    ("its_you",  NARR, "It's you. Still F*CK hungover."),
]
TAIL = 2.0
HIGHLIGHT = {"2AM", "WASTED", "WRAP", "PRESENTS", "LOSE", "SELLOTAPE", "FORTY", "MINUTES", "FOREHEAD", "EVERYTHING", "FRIDGE", "BREATHE",
             "FLATMATE", "HER", "TOO", "YOURSELF", "LABEL", "MUM", "CHRISTMAS", "MORNING", "PRESENT", "YOU", "HUNGOVER"}
SFX = [
    ('arrive', 's0.2', 'pop', .7), ('tape', 0.4, 'scurry', .4), ('forty', 0.65, 'ding', .7), ('all', 's0.1', 'whoosh', .5),
    ('all', 0.4, 'pop', .5), ('all', 0.6, 'pop', .5), ('all', 0.8, 'pop', .5), ('fridge', 's0.2', 'boing', .5), ('mate', 0.6, 'whoosh_s', .6),
    ('mate', 0.75, 'pop', .6), ('yourself', 0.3, 'whoosh_s', .5), ('yourself', 0.8, 'pop', .6), ('morning', 's0.1', 'ding', .6),
    ('its_you', 's0.1', 'boing', .8), ('its_you', 0.6, 'dong', .7),
]
BPM = 112
POST = {
    "title": "Wrapping presents",
    "caption": "mum said she wanted me home for christmas 🎁 #fyp #drunk #christmas #wrappingpresents #animation #relatable #funny #british",
}
