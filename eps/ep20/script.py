# "Advent calendar" - drunk, Christmas week
NARR = "am_michael"
LINES = [
    ("arrive",    NARR, "You get home at 3am, F*CK hammered, and you spot the advent calendar."),
    ("one",       NARR, "You tell yourself, just one door."),
    ("all",       NARR, "Then you open all twenty four."),
    ("cardboard", NARR, "Then you eat the cardboard."),
    ("fridge",    NARR, "The fridge just says, mate. That was mine."),
    ("door25",    NARR, "Then you notice a tiny door you've never seen before."),
    ("open25",    NARR, "Number twenty five."),
    ("gary",      NARR, "It's Gary."),
    ("rent",      NARR, "Turns out that calendar was December's rent."),
]
TAIL = 1.8
HIGHLIGHT = {"3AM", "HAMMERED", "ADVENT", "CALENDAR", "ONE", "DOOR", "ALL", "TWENTY", "FOUR", "EAT", "CARDBOARD", "FRIDGE", "MINE",
             "TINY", "FIVE", "GARY", "DECEMBER'S", "RENT"}
SFX = [
    ('arrive', 's0.2', 'pop', .8), ('one', 0.55, 'pop', .8), ('all', 's0.1', 'pop', .5), ('all', 0.3, 'pop', .5), ('all', 0.5, 'pop', .5),
    ('all', 0.7, 'pop', .5), ('all', 0.85, 'ding', .7), ('cardboard', 's0.2', 'bonk', .5), ('cardboard', 0.5, 'bonk', .5),
    ('fridge', 's0.1', 'boing', .6), ('door25', 0.6, 'dong', .6), ('open25', 0.4, 'thud', .6), ('gary', 's0.1', 'pop', .9),
    ('rent', 0.65, 'ding', .8),
]
BPM = 112
POST = {
    "title": "Advent calendar",
    "caption": "8 days till christmas and i've already had all of them 🎄🍫 #fyp #drunk #3am #adventcalendar #christmas #animation #relatable #funny #british",
}
