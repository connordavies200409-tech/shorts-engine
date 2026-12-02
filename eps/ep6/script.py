NARR = "am_michael"
LINES = [
    ("wake",        NARR, "You wake up F*CK hungover."),
    ("brain",       NARR, "Your brain files a formal complaint."),
    ("alarm",       NARR, "The alarm clock is screaming."),
    ("throw",       NARR, "So you throw it out the window."),
    ("comes_back",  NARR, "It comes back. Angrier."),
    ("water",       NARR, "You reach for your water. The glass is empty."),
    ("crawl",       NARR, "So you crawl to the kitchen."),
    ("fridge_lock", NARR, "The fridge sees you coming and locks itself."),
    ("phone",       NARR, "Then you check your phone."),
    ("flight",      NARR, "You've booked a flight to Antarctica."),
    ("gary",        NARR, "Gary's already made up the spare room."),
]
TAIL = 1.5
HIGHLIGHT = {"HUNGOVER", "BRAIN", "COMPLAINT", "ALARM", "SCREAMING", "WINDOW", "ANGRIER", "EMPTY", "KITCHEN", "FRIDGE", "LOCKS", "FLIGHT", "ANTARCTICA", "GARY'S", "ROOM", "WATER"}
SFX = [
    ('wake', 's0.2', 'pop', .8), ('brain', 0.5, 'thud', .6), ('brain', 's0.3', 'pop', .8),
    ('alarm', 's0.0', 'ring'), ('throw', 0.45, 'whoosh', .8), ('throw', 0.7, 'glass', .8),
    ('comes_back', 's0.0', 'whoosh_s', .8), ('comes_back', 's0.3', 'ring', .8), ('comes_back', 's0.3', 'pop', .8),
    ('water', 0.7, 'boing', .5), ('crawl', 's0.1', 'scurry', .5), ('fridge_lock', 0.55, 'thud', .8), ('fridge_lock', 0.6, 'pop', .8),
    ('phone', 's0.2', 'notif', .5), ('flight', 's0.2', 'pop', .8), (None, ('gary', 'gary'), 'wind', .3), ('gary', 's0.2', 'pop', .9),
]
BPM = 100
POST = {
    "title": "Hangover",
    "caption": "gary always has a room ready 🐧 #fyp #hungover #sundaymorning #animation #relatable #funny #british",
}
