# "The oven" - geeked, overthinking
NARR = "am_michael"
LINES = [
    ("bed",       NARR, "You're F*CK geeked, in bed, and you think you've left the oven on."),
    ("check",     NARR, "So you go and check. It's off."),
    ("walk",      NARR, "You walk away."),
    ("is_it",     NARR, "But is it off though?"),
    ("film",      NARR, "So you film yourself checking it."),
    ("watch",     NARR, "Then you watch it back. Eleven F*CK times."),
    ("mate",      NARR, "Your flatmate asks, why are you filming the oven?"),
    ("fridge",    NARR, "The fridge says, mate. You haven't got an oven."),
    ("reveal",    NARR, "That's the washing machine."),
    ("bed2",      NARR, "So you take it to bed. Just in case."),
]
TAIL = 1.9
HIGHLIGHT = {"GEEKED", "BED", "OVEN", "ON", "CHECK", "OFF", "WALK", "AWAY", "THOUGH", "FILM", "CHECKING", "WATCH", "ELEVEN", "TIMES",
             "FLATMATE", "FILMING", "FRIDGE", "HAVEN'T", "WASHING", "MACHINE", "JUST", "CASE"}
SFX = [
    ('bed', 0.75, 'dong', .7), ('check', 0.65, 'ding', .6), ('walk', 's0.1', 'whoosh_s', .4), ('is_it', 's0.1', 'boing', .6),
    ('film', 0.5, 'notif', .6), ('watch', 0.2, 'pop', .4), ('watch', 0.45, 'pop', .4), ('watch', 0.7, 'pop', .4), ('mate', 's0.1', 'pop', .5),
    ('fridge', 0.7, 'dong', .6), ('reveal', 's0.1', 'fan', .6), ('reveal', 0.5, 'boing', .6), ('bed2', 0.6, 'ding', .7),
]
BPM = 100
POST = {
    "title": "The oven",
    "caption": "checked it 11 times and it was never even an oven 🫠 #fyp #geeked #overthinking #3am #animation #relatable #funny #british",
}
