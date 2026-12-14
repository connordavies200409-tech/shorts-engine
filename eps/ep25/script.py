# "Face ID" - geeked
NARR = "am_michael"
LINES = [
    ("unlock",   NARR, "You're F*CK geeked, and your phone won't recognise your face."),
    ("normal",   NARR, "You try your normal face."),
    ("passport", NARR, "Your passport face."),
    ("sober",    NARR, "Your, I'm completely sober, officer face."),
    ("fridge",   NARR, "The fridge has a go. It unlocks first try."),
    ("gary",     NARR, "Gary tries it from Antarctica."),
    ("gary_in",  NARR, "Also unlocks."),
    ("messages", NARR, "He's been reading your F*CK messages for weeks."),
    ("mum",      NARR, "Your mum's added him to the family group chat."),
    ("likes",    NARR, "She likes him more."),
]
TAIL = 1.9
HIGHLIGHT = {"GEEKED", "PHONE", "RECOGNISE", "FACE", "NORMAL", "PASSPORT", "SOBER", "OFFICER", "FRIDGE", "UNLOCKS", "FIRST", "TRY",
             "GARY", "ANTARCTICA", "ALSO", "READING", "MESSAGES", "WEEKS", "MUM'S", "FAMILY", "GROUP", "CHAT", "MORE"}
SFX = [
    ('unlock', 0.6, 'bonk', .5), ('normal', 0.7, 'bonk', .6), ('passport', 0.6, 'bonk', .6), ('sober', 0.75, 'bonk', .6),
    ('fridge', 0.65, 'ding', .8), (None, ('gary', 'gary_in'), 'wind', .25), ('gary_in', 0.4, 'ding', .8), ('messages', 's0.2', 'scurry', .4),
    ('mum', 0.5, 'notif', .7), ('likes', 0.55, 'dong', .7),
]
BPM = 110
POST = {
    "title": "Face ID",
    "caption": "face id works for everyone in the flat except me 📱🐧 #fyp #geeked #faceid #3am #animation #relatable #funny #british",
}
