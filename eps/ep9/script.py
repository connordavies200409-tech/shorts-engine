NARR = "am_michael"
FLAT = "bf_emma"
LINES = [
    ("arrive",     NARR, "You get home at 3am, F*CK hammered, and you can't find your keys."),
    ("pockets",    NARR, "You check every pocket. You find one chip."),
    ("chip",       NARR, "So you try to open the door with the chip."),
    ("bell",       NARR, "Then you ring the doorbell and wait for yourself to answer."),
    ("rude",       NARR, "You don't answer. Rude."),
    ("catflap",    NARR, "So you go through the cat flap."),
    ("stuck",      NARR, "You get stuck halfway."),
    ("mate_open",  NARR, "Your flatmate opens the door."),
    ("mate_ask",   FLAT, "Why are you in the cat flap? We haven't got a cat."),
    ("keys",       NARR, "Your keys are in your hand."),
    ("whole_time", NARR, "They've been in your hand the whole F*CK time."),
]
TAIL = 1.6
HIGHLIGHT = {"3AM", "HAMMERED", "KEYS", "POCKET", "CHIP", "DOORBELL", "YOURSELF", "RUDE", "CAT", "FLAP", "STUCK", "HALFWAY", "FLATMATE", "HAND", "WHOLE", "TIME"}
SFX = [
    ('arrive', 's0.2', 'pop', .8), ('pockets', 's0.1', 'scurry', .6), ('pockets', 0.75, 'boing', .6),
    ('chip', 0.55, 'bonk', .7), ('bell', 0.35, 'dong', .8), ('rude', 's0.2', 'pop', .8),
    ('catflap', 0.4, 'whoosh_s', .6), ('stuck', 's0.2', 'thud', .8), ('stuck', 's0.6', 'boing', .5),
    ('mate_open', 's0.3', 'whoosh_s', .5), ('mate_ask', 's0.05', 'pop', .7), ('keys', 's0.2', 'ding', .6), ('whole_time', 's0.3', 'pop', .9),
]
BPM = 104
POST = {
    "title": "Locked out",
    "caption": "in my defence the door was very confusing 🔑 #fyp #drunk #nightout #3am #animation #relatable #funny #british",
}
