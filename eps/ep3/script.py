NARR = "am_michael"
CHEESE = "bm_george"
LINES = [
    ("open_fridge",  NARR, "You're F*CK geeked, so you open the fridge for a snack."),
    ("staring",      NARR, "Forty five minutes later, you're still staring."),
    ("cheese_talk",  NARR, "Then the cheese starts talking."),
    ("cheese_insult",NARR, "It says, you look terrible."),
    ("agree",        NARR, "And honestly? You agree with the cheese."),
    ("cheese_point", NARR, "The cheese tells you to eat the yoghurt instead."),
    ("yoghurt_mad",  NARR, "The yoghurt is F*CK furious."),
    ("fight",        NARR, "Now they're fighting."),
    ("close_door",   NARR, "You slowly close the fridge."),
    ("bread",        NARR, "And eat a slice of dry bread in the dark."),
    ("whisper",      NARR, "Then you hear the cheese whisper."),
    ("coward",       CHEESE, "Coward."),
]
TAIL = 1.6
HIGHLIGHT = {"GEEKED", "FRIDGE", "SNACK", "CHEESE", "CHEESE.", "TERRIBLE", "YOGHURT", "FURIOUS", "FIGHTING", "BREAD", "DARK", "COWARD", "STARING"}
SFX = [
    ('open_fridge', 's0.6', 'whoosh_s', .4), ('staring', 's0.2', 'pop', .8), ('cheese_talk', 's0.2', 'pop'),
    ('cheese_insult', 's0.2', 'pop', .7), ('agree', 's0.3', 'pop', .8), ('cheese_point', 0.5, 'boing', .6),
    ('yoghurt_mad', 's0.1', 'pop', .8), ('fight', 's0.1', 'bonk'), ('fight', 's0.45', 'bonk'), ('fight', 's0.8', 'bonk'),
    ('close_door', 0.7, 'thud', .6), ('bread', 's0.3', 'pop', .8), ('coward', 's0.0', 'boing', .5),
]
BPM = 96
CHORDS = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]
POST = {
    "title": "Geeked fridge",
    "caption": "the cheese was right tho 🧀 #fyp #geeked #3am #munchies #animation #relatable #funny #british",
}
