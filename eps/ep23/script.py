# "Takeaway app" - geeked, Sunday munchies
NARR = "am_michael"
LINES = [
    ("open",    NARR, "You're F*CK geeked, so you open the takeaway app."),
    ("scroll",  NARR, "You scroll for twenty minutes."),
    ("hour",    NARR, "Then an hour."),
    ("closed",  NARR, "Every restaurant in the city closes."),
    ("fridge",  NARR, "The fridge offers you a yoghurt."),
    ("animal",  NARR, "You tell him, I'm not a F*CK animal."),
    ("kebab",   NARR, "Then one place opens. Kebab King."),
    ("order",   NARR, "You order the entire menu."),
    ("knock",   NARR, "Forty minutes later, there's a knock at the door."),
    ("gary",    NARR, "It's Gary. He's driving for them now."),
    ("fee",     NARR, "Delivery fee. Twelve fish."),
]
TAIL = 1.8
HIGHLIGHT = {"GEEKED", "TAKEAWAY", "APP", "SCROLL", "TWENTY", "MINUTES", "HOUR", "EVERY", "CLOSES", "FRIDGE", "YOGHURT", "ANIMAL",
             "KEBAB", "KING", "ENTIRE", "MENU", "FORTY", "KNOCK", "DOOR", "GARY", "DRIVING", "DELIVERY", "FEE", "TWELVE", "FISH"}
SFX = [
    ('open', 's0.2', 'pop', .7), ('scroll', 's0.1', 'whoosh', .5), ('hour', 's0.1', 'dong', .6), ('closed', 0.25, 'bonk', .4),
    ('closed', 0.5, 'bonk', .4), ('closed', 0.75, 'bonk', .4), ('fridge', 's0.2', 'pop', .6), ('animal', 0.6, 'boing', .5),
    ('kebab', 0.55, 'ding', .9), ('order', 0.3, 'pop', .5), ('order', 0.5, 'pop', .5), ('order', 0.7, 'notif', .7),
    ('knock', 0.5, 'knock3', .9), ('gary', 's0.1', 'pop', .9), ('fee', 0.6, 'ding', .8),
]
BPM = 108
POST = {
    "title": "Takeaway app",
    "caption": "an hour of scrolling to order the exact same kebab 🥙🐧 #fyp #geeked #munchies #kebab #animation #relatable #funny #british",
}
