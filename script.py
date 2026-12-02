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
