# "Beep" - geeked, the mystery beep
STYLE = "toon"
NARR = "am_michael"
FR = "bm_george"
LINES = [
    ("start",       NARR, "You're F*CK geeked, it's 4am, and something in the flat goes beep."),
    ("wait",        NARR, "You stand very still."),
    ("beep1",       NARR, "Beep."),
    ("alarm",       NARR, "So you take the battery out of the smoke alarm."),
    ("beep2",       NARR, "Beep."),
    ("everything",  NARR, "You take the batteries out of everything you own."),
    ("list",        NARR, "The remote. The doorbell. Your flatmate's toothbrush."),
    ("beep3",       NARR, "Beep."),
    ("fridge_look", NARR, "Then you notice the fridge. Trying not to laugh."),
    ("eye",         NARR, "He looks you dead in the eye, and goes,"),
    ("beep4",       FR,   "Beep."),
    ("week",        NARR, "He's been doing it all F*CK week."),
]
TAIL = 1.6
HIGHLIGHT = {"GEEKED", "4AM", "BEEP", "STILL", "BATTERY", "SMOKE", "ALARM", "BATTERIES", "EVERYTHING", "REMOTE", "DOORBELL", "TOOTHBRUSH", "FRIDGE", "LAUGH", "EYE", "WEEK", "DEAD"}
SFX = [
    ('start', 0.85, 'beep', .9), ('wait', 's0.2', 'heart', .5), ('beep1', 's0.0', 'beep', 1.0), ('alarm', 0.6, 'pop', .8),
    ('beep2', 's0.0', 'beep', 1.0), ('everything', 's0.2', 'scurry', .7), ('everything', 0.7, 'glass', .6), ('list', 's0.1', 'pop', .7), ('list', 0.4, 'pop', .7), ('list', 0.75, 'pop', .7),
    ('beep3', 's0.0', 'beep', 1.0), ('fridge_look', 0.5, 'boing', .5), ('eye', 's0.3', 'dong', .5), ('beep4', 's0.0', 'pop', .6), ('week', 's0.2', 'pop', .9),
]
POST = {
    "title": "Beep",
    "caption": "40 seconds between each one. he timed it 😐 #fyp #geeked #4am #overthinking #animation #relatable #funny #british",
}
