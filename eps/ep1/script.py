# Script for "Drunk kebab" episode.
# Each line: (shot, voice, text). "F*CK" marks a bleeped word ("f*cking").
# Shots refer to scene builders in web/scene.js.
NARR = "am_michael"
FLAT = "bf_emma"

LINES = [
    ("arrive",    NARR, "You get home at 3am,"),
    ("face_drunk",NARR, "absolutely F*CK hammered."),
    ("phone",     NARR, "You're starving, so you order a kebab."),
    ("phone_eta", NARR, "The app says forty five minutes."),
    ("face_think",NARR, "Forty five minutes? Nah."),
    ("walk",      NARR, "You'll get it yourself."),
    ("door_back", NARR, "So you open the front door."),
    ("door_back2",NARR, "But it's not the front door."),
    ("fridge_eyes",NARR,"It's the F*CK fridge."),
    ("fridge_stare",NARR,"The fridge stares at you like, mate. Not again."),
    ("climb_in",  NARR, "You climb in anyway."),
    ("antarctica",NARR, "And now you're in F*CK Antarctica."),
    ("boxers",    NARR, "In your boxers."),
    ("penguin_arrive",NARR,"A penguin asks if you're alright."),
    ("hug",       NARR, "You tell him he's your best mate."),
    ("fish_give", NARR, "He gives you a frozen fish."),
    ("fish_cry",  NARR, "Best kebab you've ever had."),
    ("flatmate_open",NARR,"Then your flatmate opens the fridge."),
    ("flatmate_face",FLAT,"Why are you in the fridge?"),
    ("doorbell",  NARR, "Ding dong. Your kebab's here."),
    ("asleep",    NARR, "But you're already F*CK asleep."),
    ("follow",    NARR, "Follow for part two."),
]

# Words to highlight yellow in captions (like MICROWAVE / BURRITO in the original)
HIGHLIGHT = {"KEBAB", "FRIDGE", "ANTARCTICA", "PENGUIN", "FISH", "HAMMERED", "BOXERS",
             "FLATMATE", "FOLLOW", "ASLEEP", "3AM", "MATE", "MATE."}

SFX = [
    ('arrive', 's0.1', 'pop', .8), ('face_drunk', 's0.1', 'pop', .8), ('fridge_stare', 's0.2', 'pop', .8), ('antarctica', 's0.35', 'pop', .8),
    ('boxers', 's0.15', 'pop', .8), ('fish_cry', 's0.25', 'pop', .8), ('doorbell', 's0.5', 'pop', .8), ('follow', 's0.2', 'pop', .8),
    ('walk', 's0.1', 'pop', .8), ('fish_give', 's0.2', 'pop', .8),
    ('face_drunk', 0.62, 'hic'), ('face_think', 's0', 'boing', .8), ('fridge_eyes', 's0.05', 'pop'), ('fridge_stare', 0.45, 'boing', .6),
    ('climb_in', 0.35, 'whoosh', .9), ('climb_in', 0.85, 'whoosh_s', .7), (None, ('antarctica', 'fish_cry'), 'wind', .35),
    ('fish_cry', 's0.1', 'sob'), ('fish_cry', 's0.7', 'sob'), ('doorbell', 's0', 'ding'), ('doorbell', 's0.42', 'dong'),
    ('flatmate_open', 's0.3', 'whoosh_s', .4),
]
POST = {
    "title": "Drunk kebab run",
    "caption": "the fridge has seen too much 💀 #fyp #drunk #3am #kebab #animation #relatable #funny #british",
}
