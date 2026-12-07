NARR = "am_michael"
LINES = [
    ("arrive",     NARR, "It's 3am, you're F*CK hammered, and you decide to make toast."),
    ("loaf",       NARR, "So you put the whole loaf in the toaster."),
    ("toaster",    NARR, "The toaster just says, really?"),
    ("smoke",      NARR, "Two minutes later, the kitchen is full of smoke."),
    ("alarm",      NARR, "The smoke alarm goes off."),
    ("waft",       NARR, "You try to waft it with a tea towel."),
    ("dance",      NARR, "Now you're just dancing with a tea towel."),
    ("brigade",    NARR, "Then the fire brigade turns up."),
    ("gary",       NARR, "It's Gary. In a tiny helmet."),
    ("rent",       NARR, "He puts out the toast and adds it to your rent."),
]
TAIL = 1.7
HIGHLIGHT = {"3AM", "HAMMERED", "TOAST", "LOAF", "TOASTER", "REALLY", "SMOKE", "ALARM", "WAFT", "TEA", "TOWEL", "DANCING", "FIRE", "BRIGADE", "GARY", "HELMET", "RENT", "WHOLE"}
SFX = [
    ('arrive', 's0.2', 'pop', .8), ('loaf', 0.6, 'thud', .6), ('loaf', 0.7, 'boing', .5), ('toaster', 's0.3', 'pop', .8),
    ('smoke', 's0.1', 'whoosh', .7), ('alarm', 's0.0', 'ring', .9), ('waft', 's0.1', 'whoosh_s', .6), ('waft', 0.6, 'whoosh_s', .6),
    ('dance', 's0.0', 'ring', .6), ('dance', 0.5, 'boing', .5), ('brigade', 's0.1', 'dong', .8), ('gary', 's0.2', 'pop', .9),
    ('rent', 0.6, 'ding', .7),
]
BPM = 110
POST = {
    "title": "Drunk toast",
    "caption": "gary's rent is getting out of hand 🍞🔥 #fyp #drunk #3am #toast #animation #relatable #funny #british",
}
