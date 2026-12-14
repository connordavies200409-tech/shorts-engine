# "Emotional" - drunk, Mad Friday
NARR = "am_michael"
LINES = [
    ("arrive",     NARR, "You get home from the pub F*CK hammered, and you're feeling emotional."),
    ("mate",       NARR, "You tell your flatmate she's your F*CK best friend."),
    ("mate_ask",   NARR, "She asks, are you crying again?"),
    ("kettle",     NARR, "Then you thank the kettle for always being there."),
    ("fridge",     NARR, "You hug the fridge and tell him he's like a brother to you."),
    ("fridge_cry", NARR, "The fridge starts crying. Or defrosting. Hard to tell."),
    ("ring",       NARR, "Then you ring Gary in Antarctica."),
    ("love",       NARR, "You tell him you love him."),
    ("pause",      NARR, "There's a long pause."),
    ("rent",       NARR, "Then he says, love you too. Rent's due today."),
]
TAIL = 1.8
HIGHLIGHT = {"PUB", "HAMMERED", "EMOTIONAL", "BEST", "FRIEND", "CRYING", "AGAIN", "KETTLE", "THERE", "HUG", "FRIDGE", "BROTHER",
             "DEFROSTING", "RING", "GARY", "ANTARCTICA", "LOVE", "LONG", "PAUSE", "RENT'S", "TODAY"}
SFX = [
    ('arrive', 's0.2', 'pop', .7), ('arrive', 0.7, 'sob', .8), ('mate', 's0.3', 'pop', .6), ('mate_ask', 's0.1', 'boing', .5),
    ('kettle', 0.5, 'ding', .6), ('fridge', 's0.3', 'thud', .5), ('fridge', 0.6, 'sob', .7), ('fridge_cry', 's0.2', 'sob', .6),
    ('fridge_cry', 0.6, 'pop', .4), ('ring', 0.3, 'notif', .7), (None, ('love', 'rent'), 'wind', .25), ('love', 0.5, 'sob', .8),
    ('pause', 0.75, 'dong', .5), ('rent', 0.7, 'ding', .8),
]
BPM = 104
POST = {
    "title": "Emotional",
    "caption": "mad friday got me telling the kettle i love it 🥹 #fyp #drunk #madfriday #nightout #animation #relatable #funny #british",
}
