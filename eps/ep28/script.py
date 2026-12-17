# "Rent in person" - geeked, Gary story (long)
NARR = "am_michael"
LINES = [
    ("friday",  NARR, "It's Friday, you're F*CK geeked, and you decide to pay Gary's rent in person."),
    ("need",    NARR, "You need twelve fish. You have zero fish."),
    ("shop",    NARR, "So you go to the corner shop. They don't sell fish."),
    ("keeper",  NARR, "The man says, mate. It's a corner shop. It's four A M."),
    ("fingers", NARR, "So you buy twelve fish fingers."),
    ("bus",     NARR, "You get on the night bus and ask for Antarctica."),
    ("driver",  NARR, "The driver just says, again?"),
    ("month",   NARR, "That's the fourth time this month."),
    ("sleep",   NARR, "You fall asleep."),
    ("wake",    NARR, "You wake up at the last stop. Antarctica."),
    ("knock",   NARR, "You knock on Gary's igloo."),
    ("gown",    NARR, "He answers in a dressing gown."),
    ("hand",    NARR, "You hand him the fish fingers."),
    ("stare",   NARR, "He looks at them for a very long time."),
    ("count",   NARR, "Then he counts them."),
    ("eleven",  NARR, "Eleven."),
    ("ate",     NARR, "You ate one on the bus."),
    ("shoes",   NARR, "So he takes your shoes as a deposit."),
    ("wave",    NARR, "Gary waves you off. He's wearing your shoes."),
    ("walk",    NARR, "You walk home in your socks."),
    ("home",    NARR, "By the time you get home, it's F*CK Friday again."),
]
TAIL = 2.0
HIGHLIGHT = {"FRIDAY", "GEEKED", "GARY'S", "RENT", "PERSON", "TWELVE", "FISH", "ZERO", "CORNER", "SHOP", "FOUR", "FINGERS", "NIGHT", "BUS",
             "ANTARCTICA", "AGAIN", "ASLEEP", "LAST", "STOP", "KNOCK", "IGLOO", "DRESSING", "GOWN", "HAND", "LONG", "COUNTS", "ELEVEN",
             "ATE", "ONE", "SHOES", "DEPOSIT", "SOCKS", "HOME", "FOURTH", "MONTH", "WAVES", "WEARING"}
SFX = [
    ('friday', 's0.3', 'pop', .7), ('need', 0.55, 'bonk', .5), ('shop', 's0.1', 'notif', .5), ('shop', 0.75, 'bonk', .5),
    ('keeper', 's0.1', 'pop', .4), ('fingers', 0.5, 'ding', .7), ('bus', 's0.0', 'horn', .35), ('driver', 's0.2', 'boing', .6),
    ('sleep', 's0.0', 'fan', .3), ('month', 0.5, 'ding', .5), ('wave', 0.5, 'pop', .6), ('wake', 's0.1', 'whoosh', .6), (None, ('wake', 'eleven'), 'wind', .3), ('knock', 0.4, 'knock3', .8),
    ('gown', 's0.3', 'creak', .5), ('hand', 0.6, 'pop', .5), ('stare', 0.8, 'dong', .5), ('count', 0.3, 'pop', .3), ('count', 0.5, 'pop', .3),
    ('count', 0.7, 'pop', .3), ('eleven', 's0.1', 'dong', .8), ('ate', 0.5, 'boing', .5), ('shoes', 0.6, 'thud', .6),
    (None, ('walk', 'walk'), 'wind', .4), ('home', 's0.1', 'thud', .6), ('home', 0.7, 'ding', .8),
]
BPM = 104
POST = {
    "title": "Rent in person",
    "caption": "11 fish fingers and my shoes. we're square now gary 🐟🧦 #fyp #geeked #landlord #nightbus #animation #relatable #funny #british",
}
