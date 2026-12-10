# "Steve" - hungover, the traffic cone
STYLE = "toon"
NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("wake",    NARR, "You wake up F*CK hungover, and go downstairs."),
    ("cone",    NARR, "There's a traffic cone sat at the kitchen table."),
    ("jumper",  NARR, "It's wearing your jumper."),
    ("mate",    FLAT, "You introduced him as Steve."),
    ("photos",  NARR, "You check your phone. Forty seven photos of you and Steve."),
    ("knee",    NARR, "In the last one, you're down on one knee."),
    ("yes",     NARR, "Steve said yes."),
    ("fridge",  NARR, "The fridge is best man. He's already written a speech."),
    ("council", NARR, "Then the council turn up. They want him back."),
    ("gary",    NARR, "So Steve lives in Antarctica now. Gary charges him twelve fish a week."),
]
TAIL = 1.6
HIGHLIGHT = {"HUNGOVER", "TRAFFIC", "CONE", "TABLE", "JUMPER", "STEVE", "PHOTOS", "SEVEN", "FORTY", "KNEE", "YES", "FRIDGE", "BEST", "MAN", "SPEECH", "COUNCIL", "BACK", "ANTARCTICA", "GARY", "FISH", "TWELVE"}
SFX = [
    ('wake', 's0.2', 'pop', .8), ('cone', 0.5, 'boing', .7), ('jumper', 's0.3', 'pop', .8), ('mate', 's0.05', 'pop', .7),
    ('photos', 's0.1', 'notif', .6), ('photos', 0.6, 'pop', .8), ('knee', 0.5, 'ding', .7), ('yes', 's0.1', 'ding', .9), ('yes', 's0.5', 'pop', .8),
    ('fridge', 's0.3', 'pop', .8), ('fridge', 0.7, 'boing', .5), ('council', 0.25, 'knock3', .8), ('council', 0.7, 'sob', .5),
    (None, ('gary', 'gary'), 'wind', .3), ('gary', 's0.3', 'pop', .9),
]
POST = {
    "title": "Steve",
    "caption": "happy for them honestly 🚧💍 #fyp #hungover #nightout #trafficcone #animation #relatable #funny #british",
}
