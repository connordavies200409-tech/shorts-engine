# The black-eyed children (urban legend)
ENGINE = "flat"
N = "af_nicole"
LINES = [
    ("knock",    N, "It's late. There's a knock at your door."),
    ("two",      N, "Two children on the step. Hoods up. Heads down."),
    ("please",   N, "They say, please. We need to use your phone."),
    ("cold",     N, "It's cold. Let us in.", 0.3),
    ("lock",     N, "You reach for the lock. And something says, don't.", 0.3),
    ("lookup",   N, "Then they look up.", 0.4),
    ("eyes",     N, "Their eyes are black. All of it."),
    ("cant",     N, "We can't come in. Unless you say so.", 0.3),
    ("letusin",  N, "Let us in.", 0.5),
    ("window",   N, "You don't answer. So they try the window."),
]
SPEED = 1.2
GAP = 0.14
TAIL = 1.9
HIGHLIGHT = {"LATE", "KNOCK", "DOOR", "CHILDREN", "HOODS", "HEADS", "PLEASE", "PHONE", "COLD", "LOCK", "DON'T", "LOOK", "UP", "EYES", "BLACK", "ALL", "CAN'T", "UNLESS", "IN", "WINDOW"}
SFX = [
    ('knock', 0.45, 'knock3', .8), ('two', 's0.2', 'sting', .5), ('please', 's0.0', 'whisper', .6), ('cold', 's0.0', 'whisper', .7),
    ('lock', 0.3, 'creak', .5), ('lock', 0.7, 'heart', .8), ('lookup', 's0.2', 'sting', .8), ('eyes', 's0.2', 'heart', .8),
    ('cant', 's0.0', 'whisper', .8), ('letusin', 's0.0', 'sting', 1.0), ('window', 0.6, 'knock3', .9), ('window', 0.9, 'creak', .6),
]
AMBIENCE = {'drone': 1.0, 'rain': 0.5, 'wind': 0.3, 'root': 38.9}
POST = {
    "title": "The black-eyed children",
    "caption": "whatever you do, don't say yes 🚪 #blackeyedkids #urbanlegend #scarystories #horrortok #creepy #scary #storytime #fyp",
}
