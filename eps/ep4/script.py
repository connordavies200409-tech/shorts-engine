NARR = "am_michael"
LINES = [
    ("pub_exit",    NARR, "You stumble out of the pub at closing time, absolutely F*CK steaming."),
    ("maps",        NARR, "Maps says home is ten minutes away."),
    ("easy",        NARR, "Easy."),
    ("walking",     NARR, "So you start walking."),
    ("hours",       NARR, "Three hours later,"),
    ("antarctica",  NARR, "you're in F*CK Antarctica. Again."),
    ("gary_stare",  NARR, "Gary the penguin just stares at you."),
    ("not_surprised",NARR,"He's not even surprised anymore."),
    ("gary_point",  NARR, "He points over the hill."),
    ("house",       NARR, "And there's your house. Right there. On the ice."),
    ("bed",         NARR, "You walk in and go straight to bed."),
    ("rent",        NARR, "Gary is your landlord now. Rent's due Friday."),
]
TAIL = 1.5
HIGHLIGHT = {"PUB", "STEAMING", "TEN", "MAPS", "EASY", "ANTARCTICA", "GARY", "PENGUIN", "HOUSE", "ICE", "BED", "LANDLORD", "FRIDAY", "AGAIN"}
SFX = [
    ('pub_exit', 's0.15', 'pop', .8), ('maps', 's0.2', 'notif', .6), ('easy', 's0.1', 'boing', .6),
    ('hours', 's0.0', 'whoosh', .8), ('hours', 's0.2', 'pop', .8), (None, ('antarctica', 'rent'), 'wind', .3),
    ('antarctica', 's0.05', 'whoosh_s', .6), ('not_surprised', 's0.2', 'pop', .8), ('gary_point', 's0.3', 'boing', .5),
    ('house', 0.45, 'pop', .8), ('bed', 0.8, 'thud', .6), ('rent', 's0.2', 'pop', .9),
]
BPM = 104
POST = {
    "title": "Walk home",
    "caption": "maps said 10 minutes 🐧 #fyp #drunk #pub #nightout #animation #relatable #funny #british",
}
